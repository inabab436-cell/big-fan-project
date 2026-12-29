// Server-only persistence and matching for the artistic-twin quiz.
import { getSupabaseAdmin } from "@/integrations/supabase/client.server";
import { scoreAnswers, twinResultSchema, type TwinResult } from "./twin";

async function call(fn: string, args: Record<string, unknown>): Promise<unknown> {
  const { data, error } = await getSupabaseAdmin().rpc(fn, args);
  if (error) {
    console.error(`[fanly] ${fn} failed: ${error.code} ${error.message}`);
    throw new Error("twin_failed");
  }
  return data;
}

export async function submitTwin(
  userId: string,
  artistId: string,
  answers: readonly number[],
): Promise<TwinResult> {
  const scores = scoreAnswers(answers);
  const data = await call("fanly_twin_submit", {
    p_uid: userId,
    p_artist_id: artistId,
    p_answers: [...answers],
    p_heart: scores.heart,
    p_word: scores.word,
    p_nostalgia: scores.nostalgia,
    p_alone: scores.alone,
  });
  return twinResultSchema.parse(data);
}

export async function getTwinResult(userId: string): Promise<TwinResult | null> {
  const data = await call("fanly_twin_result", { p_uid: userId });
  return data === null ? null : twinResultSchema.parse(data);
}
