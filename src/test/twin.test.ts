import { describe, expect, it } from "vitest";
import {
  analysisTraits,
  completeAnswers,
  scoreAnswers,
  sharedTraits,
  strongestTraits,
  twinCompatibility,
} from "@/lib/twin";

describe("artistic twin scoring", () => {
  it("counts each answer's hidden traits and normalizes each scale to 0–100", () => {
    expect(scoreAnswers(Array.from({ length: 10 }, () => 0))).toEqual({
      heart: 100,
      word: 100,
      nostalgia: 33,
      alone: 50,
    });
  });

  it("counts answers that contribute to two traits", () => {
    const answers = [0, 0, 0, 1, 0, 0, 0, 0, 0, 0];
    const scores = scoreAnswers(answers);
    expect(scores.heart).toBe(75);
    expect(scores.alone).toBe(0);
  });

  it("calculates compatibility as 100 minus the mean absolute difference", () => {
    const a = { heart: 100, word: 80, nostalgia: 60, alone: 40 };
    const b = { heart: 60, word: 100, nostalgia: 20, alone: 40 };
    expect(twinCompatibility(a, b)).toBe(75);
    expect(twinCompatibility(a, a)).toBe(100);
  });

  it("finds dominant, strongest and shared traits from the scores", () => {
    const a = { heart: 100, word: 100, nostalgia: 0, alone: 0 };
    const b = { heart: 100, word: 0, nostalgia: 0, alone: 100 };
    expect(analysisTraits(a)).toEqual(["heart", "word", "new", "together"]);
    expect(strongestTraits(a)).toEqual(["heart", "word"]);
    expect(sharedTraits(a, b)).toEqual(["heart", "new"]);
  });

  it("accepts only ten complete answers", () => {
    expect(completeAnswers(Array.from({ length: 10 }, () => 0))).toEqual(
      Array.from({ length: 10 }, () => 0),
    );
    expect(completeAnswers(Array.from({ length: 9 }, () => 0))).toBeNull();
    expect(completeAnswers([0, null, 0, 0, 0, 0, 0, 0, 0, 0])).toBeNull();
  });
});
