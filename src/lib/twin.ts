import { z } from "zod";

/** The four scales. Each score is the percentage of the first pole. */
export type TwinAxis = "heart" | "word" | "nostalgia" | "alone";
export type TwinTrait =
  "heart" | "energy" | "word" | "melody" | "nostalgia" | "new" | "alone" | "together";

export type TwinScores = Record<TwinAxis, number>;

export const TWIN_QUESTION_COUNT = 10;
export const TWIN_AXES: readonly TwinAxis[] = ["heart", "word", "nostalgia", "alone"];

const AXIS_TRAITS: Record<TwinAxis, { first: TwinTrait; second: TwinTrait }> = {
  heart: { first: "heart", second: "energy" },
  word: { first: "word", second: "melody" },
  nostalgia: { first: "nostalgia", second: "new" },
  alone: { first: "alone", second: "together" },
};

const TRAIT_AXIS: Record<TwinTrait, { axis: TwinAxis; first: boolean }> = {
  heart: { axis: "heart", first: true },
  energy: { axis: "heart", first: false },
  word: { axis: "word", first: true },
  melody: { axis: "word", first: false },
  nostalgia: { axis: "nostalgia", first: true },
  new: { axis: "nostalgia", first: false },
  alone: { axis: "alone", first: true },
  together: { axis: "alone", first: false },
};

/**
 * Hidden scoring key, in the same order as the translated questions.
 * An answer may add a point to two traits; the parentheses are never rendered.
 */
export const TWIN_ANSWER_TRAITS: readonly (readonly (readonly TwinTrait[])[])[] = [
  [["word"], ["melody"], ["heart"], ["energy"]],
  [["heart"], ["energy"], ["word"], ["melody"]],
  [["new"], ["energy"], ["heart"], ["nostalgia"]],
  [["alone"], ["together", "energy"], ["together"], ["alone"]],
  [["nostalgia"], ["new"], ["word"], ["energy"]],
  [["word"], ["melody"], ["nostalgia"], ["heart"]],
  [["together", "heart"], ["together"], ["alone"], ["alone"]],
  [["heart"], ["energy"], ["nostalgia"], ["word"]],
  [["new"], ["nostalgia"], ["heart"], ["melody"]],
  [["word"], ["melody"], ["alone"], ["together"]],
];

export const twinInput = z.object({
  artistId: z.string().regex(/^[a-z]{2,24}$/),
  answers: z.array(z.number().int().min(0).max(3)).length(TWIN_QUESTION_COUNT),
});

export const twinScoresSchema = z.object({
  heart: z.number().int().min(0).max(100),
  word: z.number().int().min(0).max(100),
  nostalgia: z.number().int().min(0).max(100),
  alone: z.number().int().min(0).max(100),
});

export const twinResultSchema = z.object({
  artistId: z.string(),
  scores: twinScoresSchema,
  compatibility: z.number().int().min(0).max(100).nullable(),
  chatId: z.string().nullable(),
  peerAlias: z.union([z.number(), z.string()]).nullable(),
  peerScores: twinScoresSchema.nullable(),
});

export type TwinResult = z.infer<typeof twinResultSchema>;

/** Turns the ten selected option indexes into four real 0–100 scores. */
export function scoreAnswers(answers: readonly number[]): TwinScores {
  if (answers.length !== TWIN_QUESTION_COUNT) throw new Error("invalid_answers");
  const points: Record<TwinAxis, { first: number; second: number }> = {
    heart: { first: 0, second: 0 },
    word: { first: 0, second: 0 },
    nostalgia: { first: 0, second: 0 },
    alone: { first: 0, second: 0 },
  };

  answers.forEach((option, question) => {
    const traits = TWIN_ANSWER_TRAITS[question]?.[option];
    if (!traits || !Number.isInteger(option)) throw new Error("invalid_answers");
    traits.forEach((trait) => {
      const target = TRAIT_AXIS[trait];
      if (target.first) points[target.axis].first += 1;
      else points[target.axis].second += 1;
    });
  });

  return TWIN_AXES.reduce<TwinScores>(
    (scores, axis) => {
      const { first, second } = points[axis];
      scores[axis] = first + second === 0 ? 50 : Math.round((first / (first + second)) * 100);
      return scores;
    },
    { heart: 50, word: 50, nostalgia: 50, alone: 50 },
  );
}

/** Compatibility is 100 minus the mean absolute difference on the four scales. */
export function twinCompatibility(a: TwinScores, b: TwinScores): number {
  const difference = TWIN_AXES.reduce((sum, axis) => sum + Math.abs(a[axis] - b[axis]), 0);
  return Math.max(0, Math.min(100, Math.round(100 - difference / TWIN_AXES.length)));
}

export function dominantTrait(scores: TwinScores, axis: TwinAxis): TwinTrait {
  const pair = AXIS_TRAITS[axis];
  return scores[axis] >= 50 ? pair.first : pair.second;
}

export function analysisTraits(scores: TwinScores): TwinTrait[] {
  return TWIN_AXES.map((axis) => dominantTrait(scores, axis));
}

/** The two most pronounced poles, used on the share image. */
export function strongestTraits(scores: TwinScores, limit = 2): TwinTrait[] {
  return TWIN_AXES.toSorted((a, b) => Math.abs(scores[b] - 50) - Math.abs(scores[a] - 50))
    .slice(0, limit)
    .map((axis) => dominantTrait(scores, axis));
}

/** Shared dominant poles, used in the final line of the analysis. */
export function sharedTraits(a: TwinScores, b: TwinScores): TwinTrait[] {
  return TWIN_AXES.flatMap((axis) => {
    const trait = dominantTrait(a, axis);
    return trait === dominantTrait(b, axis) ? [trait] : [];
  });
}

/** A complete answer set without a sparse-array or null-value cast. */
export function completeAnswers(values: readonly (number | null)[]): number[] | null {
  if (
    values.length !== TWIN_QUESTION_COUNT ||
    values.some((value) => value === null || !Number.isInteger(value) || value < 0 || value > 3)
  ) {
    return null;
  }
  return values.filter((value): value is number => value !== null);
}
