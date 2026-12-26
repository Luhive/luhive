import type { RecapArticle } from "~/modules/recaps/model/recap.types";

export function RecapSpeakers({ speakers }: Pick<RecapArticle, "speakers">) {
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
