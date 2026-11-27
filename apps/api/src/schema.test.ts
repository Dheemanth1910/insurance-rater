import { describe, it, expect } from "vitest";
import { RateResultSchema } from "@rater/shared";

const citation = {
  kind: "excel",
  file: "go-digit-grid.xlsx", // use your actual filename
  sheet: "4W SATP",
  cell: "E293",
};

const goDigit = {
  status: "resolved",
  facts: {},
  rates: {
    od: { applicable: false },
    tp: { applicable: true, ratePercent: 29.5 },
  },
  trace: [{ decision: "UP_Bad, Petrol>1000 gives TP 29.5%", citations: [citation] }],
  confidence: { level: "high", reason: "Matching rate row found" },
};

describe("RateResult", () => {
  it("accepts a resolved Go Digit result", () => {
    expect(RateResultSchema.safeParse(goDigit).success).toBe(true);
  });

  it("rejects a resolved result with a null applicable TP rate", () => {
    const result = {
      ...goDigit,
      rates: {
        ...goDigit.rates,
        tp: { applicable: true, ratePercent: null },
      },
    };

    expect(RateResultSchema.safeParse(result).success).toBe(false);
  });
});