import type { BlogArticle } from "~/modules/blog/model/blog.types";

export function BlogSpeakers({ speakers }: Pick<BlogArticle, "speakers">) {
  return (
    <ul className="space-y-1 text-[17px] leading-7">
      {speakers.map(({ name, role }) => (
        <li key={name} className="text-pretty">
          <span className="font-medium">{name}</span>
          {role && <span className="text-muted-foreground"> {role}</span>}
        </li>
      ))}
    </ul>
  );
}
