import { parseBlogBody } from "~/modules/blog/model/blog-body";

export function BlogBody({ body }: { body: string }) {
  return (
    <div className="max-w-[600px] space-y-5 text-[17px] leading-[1.75]">
      {parseBlogBody(body).map(({ kind, text }) =>
        kind === "heading" ? (
          <h2 key={text} className="pt-3 font-semibold">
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
