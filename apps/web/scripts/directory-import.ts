// Loads a directory listing from its local CSV into `directory.entries`. Safe to
// re-run: rows are replaced by slug and people no longer in the CSV are removed.
// The CSV is git-ignored on purpose; the people list is not published with the code.
// Spec: docs/inmerge-2026-directory.md
//
//   pnpm directory:import              validation database
//   pnpm directory:import --dry-run    count only, write nothing
//   pnpm directory:import --prod       production (people only, never agents)
//
// Run `pnpm directory:embed` afterwards so the matchmaker sees the same people.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { sql } from "@luhive/db/node";
import { parseDirectoryCsv } from "../app/modules/directory/model/directory-csv";
import { openDb } from "./certificates-lib";
import { fail, readFlags } from "./test-env";

const LISTING = "inmerge-2026";

const { flags } = readFlags(process.argv.slice(2));
const prod = flags.prod === true;
const dryRun = flags["dry-run"] === true;

const appDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const csvPath = resolve(appDir, `app/modules/directory/data/${LISTING}/people.csv`);

let people: ReturnType<typeof parseDirectoryCsv>;
try {
	// Hidden rows never come out of the parser, so they are never imported.
	people = parseDirectoryCsv(readFileSync(csvPath, "utf8"));
} catch {
	fail(`Cannot read ${csvPath}. The CSV is not in git; put it there first.`);
}
if (people.length === 0) fail("The CSV has no visible rows; refusing to empty the listing.");

const db = openDb(prod);
try {
	const { rows: existing } = await sql<{ slug: string }>`
		select slug from directory.entries where listing = ${LISTING}`.execute(db);
	const current = new Set(people.map((person) => person.slug));
	const removed = existing.filter((row) => !current.has(row.slug));
	console.log(`${people.length} people in the CSV, ${existing.length} in the database, ${removed.length} to remove`);
	if (dryRun) process.exit(0);

	// One statement for the whole listing: a round trip per person takes minutes.
	const rows = JSON.stringify(people);
	await db.transaction().execute(async (trx) => {
		await sql`
			insert into directory.entries (listing, slug, position, data)
			select ${LISTING}, item.data->>'slug', (item.position - 1)::int, item.data
			from jsonb_array_elements(${rows}::jsonb) with ordinality as item(data, position)
			on conflict (listing, slug)
			do update set position = excluded.position, data = excluded.data`.execute(trx);
		await sql`
			delete from directory.entries
			where listing = ${LISTING}
			and slug not in (
				select item->>'slug' from jsonb_array_elements(${rows}::jsonb) as item
			)`.execute(trx);
	});
	console.log("done");
} catch (error) {
	fail(error instanceof Error ? error.message : String(error));
} finally {
	await db.destroy();
}
