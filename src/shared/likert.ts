export const LIKERT_OPTIONS = [
  "Strongly Agree",
  "Agree",
  "Uncertain",
  "Dissatisfied",
  "Strongly Disagree",
] as const;

export type LikertOption = (typeof LIKERT_OPTIONS)[number];

export function isLikertOption(value: string): value is LikertOption {
  return (LIKERT_OPTIONS as readonly string[]).includes(value);
}
