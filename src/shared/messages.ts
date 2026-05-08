import type { LikertOption } from "./likert";

export type FillRequest = {
  type: "FILL";
  option: LikertOption;
  fillText: boolean;
};

export type FillResponse =
  | {
      ok: true;
      radiosFilled: number;
      radiosSkipped: number;
      textAreasFilled: number;
    }
  | {
      ok: false;
      reason: "no-radios-found" | "unknown";
      message?: string;
    };

export function isFillRequest(value: unknown): value is FillRequest {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    v.type === "FILL" &&
    typeof v.option === "string" &&
    typeof v.fillText === "boolean"
  );
}
