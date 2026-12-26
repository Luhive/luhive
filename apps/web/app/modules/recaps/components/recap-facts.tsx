import type { ReactNode } from "react";
import { Link } from "react-router";
import { formatRecapDate, RECAP_LABELS } from "~/modules/recaps/model/recap-labels";
import type { RecapArticle } from "~/modules/recaps/model/recap.types";
import { Routes } from "~/shared/lib/routing/routes";

const linkClassName =
  "rounded-sm font-medium underline decoration-border underline-offset-4 outline-none transition-colors hover:decoration-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50";

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-[15px] leading-snug">{children}</dd>
    </div>
  );
}

/** When, where and who. */
export function RecapFacts({ recap }: { recap: RecapArticle }) {
  const labels = RECAP_LABELS[recap.language];

  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-1">
      <Fact label={labels.date}>
        <time dateTime={recap.eventDate}>{formatRecapDate(recap.eventDate, recap.language)}</time>
      </Fact>
      <Fact label={labels.place}>{recap.place}</Fact>
      {recap.speakers.length > 0 && (
        <Fact label={labels.speakers(recap.speakers.length)}>
          <ul className="space-y-2">
            {recap.speakers.map(({ name, role }) => (
              <li key={name}>
                <span className="font-medium">{name}</span>
                {role && <span className="block text-sm text-muted-foreground">{role}</span>}
              </li>
            ))}
          </ul>
        </Fact>
      )}
      <Fact label={labels.community}>
        <Link to={Routes.community.detail(recap.communitySlug)} className={linkClassName}>
          {recap.communityName}
        </Link>
      </Fact>
      {recap.eventSlug && (
        <Fact label={labels.event}>
          <Link
            to={Routes.community.event(recap.communitySlug, recap.eventSlug)}
            className={linkClassName}
          >
            {labels.eventPage}
          </Link>
        </Fact>
      )}
      <Fact label={labels.author}>{recap.author}</Fact>
    </dl>
  );
}
