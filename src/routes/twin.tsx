import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Monogram } from "@/components/Monogram";
import {
  BackButton,
  LangToggle,
  Screen,
  Wordmark,
  primaryButton,
  quietButton,
} from "@/components/Screen";
import { getArtist } from "@/lib/artists";
import { submitTwin, useFanly } from "@/lib/fanly-store";
import { useT } from "@/lib/i18n";
import { completeAnswers, TWIN_QUESTION_COUNT } from "@/lib/twin";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/twin")({
  head: () => ({
    meta: [
      { title: "توأمك الفني — Fanly" },
      { name: "description", content: "أجب عن عشرة أسئلة موسيقية واكتشف المعجب الأقرب إلى ذوقك." },
      { property: "og:title", content: "توأمك الفني — Fanly" },
      {
        property: "og:description",
        content: "أجب عن عشرة أسئلة موسيقية واكتشف المعجب الأقرب إلى ذوقك.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TwinQuiz,
});

function TwinQuiz() {
  const { ready, favorite } = useFanly();
  const { t } = useT();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<readonly (number | null)[]>(() =>
    Array.from({ length: TWIN_QUESTION_COUNT }, () => null),
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);
  const artist = getArtist(favorite);
  const question = t.twin.questions[index];
  const selected = answers[index] ?? null;
  const last = index === TWIN_QUESTION_COUNT - 1;

  async function finish() {
    const completed = completeAnswers(answers);
    if (!artist || !completed || submitting) return;
    setSubmitting(true);
    setError(false);
    try {
      await submitTwin(artist.id, completed);
      await navigate({ to: "/twin/result" });
    } catch {
      setError(true);
    } finally {
      setSubmitting(false);
    }
  }

  function advance() {
    if (selected === null || submitting) return;
    if (last) void finish();
    else setIndex((current) => current + 1);
  }

  if (!ready) return <Screen>{null}</Screen>;

  if (!artist) {
    return (
      <Screen className="items-center justify-center gap-5 px-7 text-center">
        <p className="font-display text-lg font-bold">{t.twin.noResult}</p>
        <Link to="/pick" className={primaryButton}>
          {t.twin.changeArtist}
        </Link>
      </Screen>
    );
  }

  if (!question) return null;

  return (
    <Screen className="px-6 pt-safe pb-safe">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton to="/pick" />
          <Wordmark />
        </div>
        <LangToggle />
      </header>

      <main className="flex-1 py-7">
        <div className="flex items-center gap-3">
          <Monogram artist={artist} priority className="size-12 text-xl" />
          <div className="min-w-0">
            <h1 className="font-display text-xl font-extrabold">{t.twin.title}</h1>
            <p className="truncate text-xs text-muted-foreground">{t.twin.intro}</p>
          </div>
        </div>

        <div className="mt-7">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>{t.twin.questionOf(index + 1, TWIN_QUESTION_COUNT)}</span>
            <span dir="ltr" className="tabular-nums">
              {Math.round(((index + 1) / TWIN_QUESTION_COUNT) * 100)}%
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
            <div
              className="h-full rounded-full bg-primary transition-[width]"
              style={{ width: `${((index + 1) / TWIN_QUESTION_COUNT) * 100}%` }}
            />
          </div>
        </div>

        <h2 className="mt-8 font-display text-[1.45rem] font-bold leading-relaxed">
          {question.question}
        </h2>
        <div role="group" aria-label={question.question} className="mt-6 space-y-3">
          {question.answers.map((answer, answerIndex) => (
            <button
              key={answer}
              type="button"
              aria-pressed={selected === answerIndex}
              onClick={() => {
                setAnswers((current) =>
                  current.map((value, answerAt) => (answerAt === index ? answerIndex : value)),
                );
                setError(false);
              }}
              className={cn(
                "flex min-h-14 w-full items-center gap-3 rounded-2xl border bg-card px-4 py-3 text-start text-[0.9375rem] leading-relaxed transition active:scale-[0.99]",
                selected === answerIndex
                  ? "border-primary bg-tint ring-2 ring-primary/20"
                  : "hover:border-primary/40",
              )}
            >
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full border",
                  selected === answerIndex
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border",
                )}
              >
                {selected === answerIndex ? <Check className="size-4" strokeWidth={2.5} /> : null}
              </span>
              <span>{answer}</span>
            </button>
          ))}
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-4 rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {t.twin.quizError}
          </p>
        ) : null}
      </main>

      <div className="pb-4">
        <button
          type="button"
          onClick={advance}
          disabled={selected === null || submitting}
          className={primaryButton}
        >
          {submitting ? t.twin.loading : last ? t.twin.finish : t.twin.next}
        </button>
        <Link to="/pick" className={`${quietButton} mt-3 w-full`}>
          {t.twin.changeArtist}
        </Link>
      </div>
    </Screen>
  );
}
