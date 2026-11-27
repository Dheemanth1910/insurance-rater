import { z } from "zod";

const PdfCitationSchema = z.object({
  kind: z.literal("pdf"),
  file: z.string(),
  page: z.number().int().positive(),
});

const ExcelCitationSchema = z.object({
  kind: z.literal("excel"),
  file: z.string(),
  sheet: z.string(),
  cell: z.string(),
});

export const CitationSchema = z.discriminatedUnion("kind", [
  PdfCitationSchema,
  ExcelCitationSchema,
]);
export type Citation = z.infer<typeof CitationSchema>;

export const FactSchema = z.object({
  value: z.union([z.string(), z.number(), z.null()]),
  state: z.enum(["found", "missing", "invalid", "conflicting"]),
  citations: z.array(CitationSchema),
  note: z.string().optional(),
});
export type Fact = z.infer<typeof FactSchema>;

export const RateSchema = z.discriminatedUnion("applicable", [
  z.object({
    applicable: z.literal(true),
    ratePercent: z.number().nullable(),
  }),
  z.object({
    applicable: z.literal(false),
  }),
]);
export type Rate = z.infer<typeof RateSchema>;

export const TraceStepSchema = z.object({
  decision: z.string(),
  citations: z.array(CitationSchema),
});
export type TraceStep = z.infer<typeof TraceStepSchema>;

export const RateResultSchema = z
  .object({
    status: z.string(),
    facts: z.record(z.string(), FactSchema),
    rates: z.object({
      od: RateSchema,
      tp: RateSchema,
    }),
    trace: z.array(TraceStepSchema),
    confidence: z.object({
      level: z.string(),
      reason: z.string(),
    }),
  })
  .refine(
    (result) =>
      result.status !== "resolved" ||
      [result.rates.od, result.rates.tp].every(
        (rate) => !rate.applicable || rate.ratePercent !== null,
      ),
    {
      message: "Resolved results cannot have a null applicable rate",
    },
  );
export type RateResult = z.infer<typeof RateResultSchema>;
