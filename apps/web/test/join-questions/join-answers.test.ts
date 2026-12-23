import { describe, expect, it } from "vitest";
import type { CustomQuestionJson } from "~/modules/events/model/event.types";
import {
  buildAnswersSearchText,
  rebuildJoinAnswers,
  submittedAnswersSchema,
  summarizeJoinAnswers,
} from "~/modules/join-questions/model/join-answers";

const questions: CustomQuestionJson = {
  phone: { enabled: true, required: false },
  custom: [
    {
      id: "goals",
      label: "Your goals",
      required: false,
      order: 1,
      type: "dropdown",
      allowMultiple: true,
      options: [
        { id: "travel", label: "Travel" },
        { id: "work", label: "Work" },
      ],
    },
    {
      id: "level",
      label: "Your level",
      required: true,
      order: 0,
      type: "dropdown",
      options: [
        { id: "b1", label: "Intermediate (B1)" },
        { id: "b2", label: "Upper (B2)" },
      ],
    },
    { id: "about", label: "About you", required: false, order: 2, type: "text" },
    { id: "link", label: "Your page", required: false, order: 3, type: "social", network: "instagram" },
  ],
};
const level = { id: "b1" };

describe("rebuildJoinAnswers", () => {
  it("takes option labels from the form, not the request", () => {
    const submitted = submittedAnswersSchema.parse({
      level: { id: "b1", label: "Forged" },
      goals: [{ id: "work", label: "Forged" }, { id: "travel" }],
    });
    expect(rebuildJoinAnswers(questions, submitted)).toEqual({
      answers: {
        level: { id: "b1", label: "Intermediate (B1)" },
        goals: [
          { id: "travel", label: "Travel" },
          { id: "work", label: "Work" },
        ],
      },
      errors: {},
    });
  });

  it("drops keys that are not questions", () => {
    const submitted = JSON.parse('{"level":{"id":"b1"},"role":"owner","__proto__":"x"}');
    const { answers } = rebuildJoinAnswers(questions, submitted);
    expect(Object.keys(answers)).toEqual(["level"]);
  });

  it("does not keep a phone the form does not ask for", () => {
    const withoutPhone = { ...questions, phone: { enabled: false, required: false } };
    const { answers } = rebuildJoinAnswers(withoutPhone, { level, phone: "0501234567" });
    expect(answers.phone).toBeUndefined();
  });

  it("stores the phone in one form", () => {
    expect(rebuildJoinAnswers(questions, { level, phone: "050 123 45 67" }).answers.phone).toBe(
      "+994501234567",
    );
  });

  it.each([
    ["a missing required answer", {}, "level"],
    ["a forged option", { level: { id: "c2" } }, "level"],
    ["two options for a single choice", { level: [{ id: "b1" }, { id: "b2" }] }, "level"],
    ["text for an options question", { level: "b1" }, "level"],
    ["one forged option among real ones", { level, goals: [{ id: "work" }, { id: "x" }] }, "goals"],
    ["text that is too long", { level, about: "a".repeat(501) }, "about"],
    ["an invalid phone", { level, phone: "123" }, "phone"],
    ["a link that is not a profile", { level, link: "https://instagram.com/" }, "link"],
  ])("refuses %s", (_name, submitted, key) => {
    expect(Object.keys(rebuildJoinAnswers(questions, submitted).errors)).toEqual([key]);
  });

  it("requires the phone only when the form does", () => {
    const required = { ...questions, phone: { enabled: true, required: true } };
    expect(rebuildJoinAnswers(required, { level }).errors).toHaveProperty("phone");
    expect(rebuildJoinAnswers(questions, { level }).errors).toEqual({});
  });
});

describe("member table text", () => {
  const { answers } = rebuildJoinAnswers(questions, {
    level,
    goals: [{ id: "travel" }],
    phone: "0501234567",
  });

  it("sums up answers in question order, without the phone", () => {
    expect(summarizeJoinAnswers(questions, answers)).toBe("Intermediate (B1), Travel");
  });

  it("shows the phone when nothing else was answered", () => {
    expect(summarizeJoinAnswers(questions, { phone: "+994501234567" })).toBe("+994 50 123 45 67");
    expect(summarizeJoinAnswers(questions, {})).toBe("");
  });

  it("leaves out deleted questions and keeps the label the member picked", () => {
    const old = { level: { id: "b1", label: "Old name" }, deleted: "gone" };
    expect(summarizeJoinAnswers(questions, old)).toBe("Old name");
    expect(buildAnswersSearchText(questions, old)).toBe("old name");
  });

  it("finds a member by answer or phone, with or without spaces", () => {
    const text = buildAnswersSearchText(questions, answers);
    for (const search of ["b1", "travel", "+994501234567", "50 123"]) expect(text).toContain(search);
  });
});
