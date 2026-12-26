import { parseRecapBody } from "~/modules/recaps/model/recap-body";

export function RecapBody({ body }: { body: string | null }) {
  if (!body) return null;

  return (
    <div className="space-y-5 text-[17px] leading-[1.75]">
      {parseRecapBody(body).map(({ kind, text }) =>
        kind === "heading" ? (
          <h2 key={text} className="pt-4 text-2xl font-semibold leading-tight">
            {text}
          </h2>
        ) : (
          <p key={text} className="text-pretty">
            {text}
          </p>
        ),
      )}
    </div>
  );
}
