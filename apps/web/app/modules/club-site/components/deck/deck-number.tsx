import type { CSSProperties } from "react";
import type { ClubLanguage } from "~/modules/club-site/model/club-content";
import { formatCount } from "~/modules/club-site/model/deck-stats";

/** A number whose digits roll into place. The strips are drawn by CSS, so the text stays clean. */
export function DeckNumber({ count, language }: { count: number; language: ClubLanguage }) {
  const text = formatCount(count, language);
  return (
    <span>
      <span className="sr-only">{text} </span>
      <span aria-hidden className="inline-flex">
        {[...text].map((character, index) =>
          /\d/.test(character) ? (
            <span
              key={index}
              className="deck-digit"
              data-digit={character}
              style={{ "--digit": character, "--order": index } as CSSProperties}
            />
          ) : (
            <span key={index} className="leading-[1.12] whitespace-pre">
              {character}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
