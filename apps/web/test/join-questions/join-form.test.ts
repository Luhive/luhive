import { describe, expect, it } from "vitest";
import { EMPTY_QUESTIONS, parseJoinForm } from "~/modules/join-questions/model/join-form";

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const text = (n: number, patch: object = {}) => ({
  id: uuid(n),
  label: "Your goals",
  required: false,
  order: 0,
  type: "text",
  ...patch,
});
const options = (n: number, labels: string[], patch: object = {}) => ({
  ...text(n, { type: "dropdown", allowMultiple: false, ...patch }),
  options: labels.map((label, index) => ({ id: uuid(n * 100 + index), label })),
});
const parse = (custom: object[], patch: object = {}) =>
  parseJoinForm({ isEnabled: true, questions: { ...EMPTY_QUESTIONS, custom }, ...patch });

describe("parseJoinForm", () => {
  it("accepts every question type and renumbers them", () => {
    const { form } = parse([
      text(1, { order: 7 }),
      options(2, ["A1", "B1"]),
      text(3, { type: "social", network: "instagram" }),
    ]);
    expect(form?.questions.custom.map(({ order }) => order)).toEqual([0, 1, 2]);
  });

  it("trims labels, drops empty options and unknown keys", () => {
    const { form } = parse([options(1, [" B1 ", "  "], { label: "  Your level ", extra: 1 })]);
    expect(form?.questions.custom[0]).toEqual({
      id: uuid(1),
      label: "Your level",
      required: false,
      order: 0,
      type: "dropdown",
      allowMultiple: false,
      options: [{ id: uuid(100), label: "B1" }],
    });
  });

  it.each([
    ["a short label", text(1, { label: "Age" }), "Use at least 5 characters"],
    ["a long label", text(1, { label: "a".repeat(201) }), "Use at most 200 characters"],
    ["no options", options(1, []), "Add at least one option"],
    ["only empty options", options(1, [" "]), "Add at least one option"],
    ["too many options", options(1, Array(21).fill("A")), "Use at most 20 options"],
    ["a long option", options(1, ["a".repeat(101)]), "Keep options to 100 characters"],
  ])("reports %s on its question", (_name, question, message) => {
    expect(parse([text(9), question]).errors).toEqual([{ questionId: uuid(1), message }]);
  });

  it("refuses unknown types, repeated ids and more than ten questions", () => {
    expect(parse([text(1, { type: "file" })]).form).toBeNull();
    expect(parse([text(1, { id: "phone" })]).form).toBeNull();
    expect(parse([text(1), text(1)]).form).toBeNull();
    expect(parse(Array.from({ length: 11 }, (_, n) => text(n))).form).toBeNull();
  });

  it("can be turned on only with a question, and phone counts as one", () => {
    expect(parse([]).errors).toEqual([
      { questionId: null, message: "Add a question before turning this on" },
    ]);
    expect(parse([], { isEnabled: false }).form).not.toBeNull();
    const phone = { phone: { enabled: true, required: true }, custom: [] };
    expect(parse([], { questions: phone }).form).not.toBeNull();
  });

  it.each([null, "x", {}, { isEnabled: true }, { isEnabled: true, questions: { custom: 1 } }])(
    "refuses %j without throwing",
    (input) => expect(parseJoinForm(input).form).toBeNull(),
  );
});
