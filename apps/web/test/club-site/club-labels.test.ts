import { describe, expect, it } from "vitest";
import { CLUB_LABELS } from "~/modules/club-site/model/club-labels";

const { ru } = CLUB_LABELS;

describe("Russian counts", () => {
  it.each([
    [1, "one"],
    [2, "few"],
    [4, "few"],
    [5, "many"],
    [11, "many"],
    [14, "many"],
    [21, "one"],
    [53, "few"],
    [100, "many"],
    [111, "many"],
    [142, "few"],
  ] as const)("picks the form for %i", (count, form) => {
    const members = {
      one: "участник уже с нами",
      few: "участника уже с нами",
      many: "участников уже с нами",
    };
    expect(ru.membersJoined(count)).toBe(members[form]);
  });

  it("uses the same rule for every number", () => {
    const labels = (count: number) => [
      ru.seatsLeft(count),
      ru.eventsHeld(count),
      ru.eventViews(count),
      ru.certificateViews(count),
      ru.certificatesIssued(count),
    ];
    expect(labels(21)).toEqual([
      "Осталось 21 место",
      "событие проведено",
      "просмотр страниц событий",
      "просмотр сертификатов",
      "сертификат выдан",
    ]);
    expect(labels(3)).toEqual([
      "Осталось 3 места",
      "события проведено",
      "просмотра страниц событий",
      "просмотра сертификатов",
      "сертификата выдано",
    ]);
    expect(labels(12)).toEqual([
      "Осталось 12 мест",
      "событий проведено",
      "просмотров страниц событий",
      "просмотров сертификатов",
      "сертификатов выдано",
    ]);
  });
});
