// Builds the embeddings the directory matchmaker searches. Safe to re-run: a
// person is embedded again only when their text changed, and people who left
// the CSV (or became hidden) are removed.
// Spec: docs/inmerge-2026-directory.md ("Level 2: semantic")
//
//   pnpm directory:embed              validation database
//   pnpm directory:embed --dry-run    count what would change, call nothing
//   pnpm directory:embed --prod       production (people only, never agents)
//
// Needs the AZURE_OPENAI_* (or OPENAI_*) keys in the app env files; see
// app/modules/directory/server/directory-ai.server.ts.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { sql } from "@luhive/db/node";
import { parseDirectoryCsv } from "../app/modules/directory/model/directory-csv";
import { embeddingText } from "../app/modules/directory/model/directory-embedding-text";
import { embed } from "../app/modules/directory/server/directory-ai.server";
import { loadAppEnv, openDb } from "./certificates-lib";
import { fail, readFlags } from "./test-env";

const LISTING = "inmerge-2026";
const BATCH = 100;

const { flags } = readFlags(process.argv.slice(2));
const prod = flags.prod === true;
const dryRun = flags["dry-run"] === true;

const appDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const csv = readFileSync(
	resolve(appDir, `app/modules/directory/data/${LISTING}/people.csv`),
	"utf8",
);

// Hidden rows never come out of the parser, so they are never embedded.
const people = parseDirectoryCsv(csv).map((person) => {
	const text = embeddingText(person);
	return {
		slug: person.slug,
		text,
		hash: createHash("sha256").update(text).digest("hex"),
	};
});

loadAppEnv(prod);
const db = openDb(prod);

try {
	const { rows: existing } = await sql<{ entry_slug: string; content_hash: string }>`
		select entry_slug, content_hash from directory.embeddings where listing = ${LISTING}`.execute(db);
	const known = new Map(existing.map((row) => [row.entry_slug, row.content_hash]));
	const current = new Set(people.map((person) => person.slug));

	const changed = people.filter((person) => known.get(person.slug) !== person.hash);
	const removed = existing.filter((row) => !current.has(row.entry_slug));
	console.log(
		`${people.length} people, ${changed.length} to embed, ${removed.length} to remove, ${people.length - changed.length} unchanged`,
	);
	if (dryRun) process.exit(0);

	for (let start = 0; start < changed.length; start += BATCH) {
		const batch = changed.slice(start, start + BATCH);
		const vectors = await embed(batch.map((person) => person.text));
		for (const [index, person] of batch.entries()) {
			await sql`
				insert into directory.embeddings (listing, entry_slug, content_hash, embedding)
				values (${LISTING}, ${person.slug}, ${person.hash}, ${JSON.stringify(vectors[index])}::extensions.vector)
				on conflict (listing, entry_slug)
				do update set content_hash = excluded.content_hash, embedding = excluded.embedding`.execute(db);
		}
		console.log(`embedded ${Math.min(start + BATCH, changed.length)}/${changed.length}`);
	}

	for (const row of removed) {
		await sql`delete from directory.embeddings where listing = ${LISTING} and entry_slug = ${row.entry_slug}`.execute(db);
	}
	console.log("done");
} catch (error) {
	fail(error instanceof Error ? error.message : String(error));
} finally {
	await db.destroy();
}
