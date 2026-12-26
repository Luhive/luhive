import { blogLinkClassName } from "~/modules/blog/components/blog-link-class-name";
import type { BlogArticle } from "~/modules/blog/model/blog.types";
import { cn } from "~/shared/lib/utils/cn";

export function BlogSpeakers({ speakers }: Pick<BlogArticle, "speakers">) {
  return (
    <ul className="space-y-1 text-[17px] leading-7">
      {speakers.map(({ name, role, linkedin }) => (
        <li key={name} className="text-pretty">
          {linkedin ? (
            <a
              href={linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label={`${name}, LinkedIn`}
              className={cn(blogLinkClassName, "font-medium")}
            >
              {name}
            </a>
          ) : (
            <span className="font-medium">{name}</span>
          )}
          {role && <span className="text-muted-foreground"> {role}</span>}
        </li>
      ))}
    </ul>
  );
}
