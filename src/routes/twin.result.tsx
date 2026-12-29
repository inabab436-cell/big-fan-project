import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { FanAvatar } from "@/components/FanAvatar";
import { Monogram } from "@/components/Monogram";
import {
  BackButton,
  LangToggle,
  Screen,
  Wordmark,
  primaryButton,
  quietButton,
} from "@/components/Screen";
import { TwinShareCard } from "@/components/TwinShareCard";
import { getArtist } from "@/lib/artists";
import { loadTwinResult, useFanly } from "@/lib/fanly-store";
import { analysisTraits, sharedTraits, type TwinResult } from "@/lib/twin";
import { artistName, fanAlias, useT } from "@/lib/i18n";

export const Route = createFileRoute("/twin/result")({
  head: () => ({
    meta: [
      { title: "نتيجة توأمك الفني — Fanly" },
      { name: "description", content: "تحليل ذوقك الموسيقى ونسبة توافقك مع توأمك الفني." },
      { property: "og:title", content: "نتيجة توأمك الفني — Fanly" },
      { property: "og:description", content: "تحليل ذوقك الموسيقى ونسبة توافقك مع توأمك الفني." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TwinResultScreen,
});

function TwinResultScreen() {
  const { favorite } = useFanly();
  const { lang, t } = useT();
  const [result, setResult] = useState<TwinResult | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    loadTwinResult()
      .then((value) => {
        if (!active) return;
        setResult(value);
        setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const artist = getArtist(result?.artistId ?? favorite);

  if (status === "loading") {
    return (
      <Screen className="items-center justify-center px-7 text-center">
        <p className="font-display text-lg font-bold">{t.twin.loading}</p>
      </Screen>
    );
  }

  if (status === "error") {
    return (
      <Screen className="items-center justify-center gap-5 px-7 text-center">
        <p role="alert" className="font-display text-lg font-bold">
          {t.twin.loadError}
        </p>
        <button
          type="button"
          className={primaryButton}
          onClick={() => {
            setStatus("loading");
            setAttempt((current) => current + 1);
          }}
        >
          {t.retry}
        </button>
      </Screen>
    );
  }

  if (!result || !artist) {
    return (
      <Screen className="items-center justify-center gap-5 px-7 text-center">
        <p className="font-display text-lg font-bold">{t.twin.noResult}</p>
        <Link to="/twin" className={primaryButton}>
          {t.twin.start}
        </Link>
      </Screen>
    );
  }

  const traits = analysisTraits(result.scores);
  const shared = result.peerScores ? sharedTraits(result.scores, result.peerScores) : [];
  const sharedText = t.twin.joinShared(shared.map((trait) => t.twin.shared[trait]));
  const match =
    result.chatId !== null && result.compatibility !== null
      ? { chatId: result.chatId, compatibility: result.compatibility }
      : null;
  const alias =
    result.peerAlias === null ? t.twin.matchedFan : fanAlias(String(result.peerAlias), t);

  return (
    <Screen className="px-6 pt-safe pb-safe">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton to="/" fixed />
          <Wordmark />
        </div>
        <LangToggle />
      </header>

      <main className="flex-1 py-7">
        <div className="flex items-center gap-3">
          <Monogram artist={artist} priority className="size-14 text-2xl" />
          <div className="min-w-0">
            <h1 className="font-display text-xl font-extrabold leading-snug">
              {t.twin.resultTitle}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{artistName(artist, lang)}</p>
          </div>
        </div>

        {match ? (
          <section className="mt-7 rounded-3xl border bg-card p-5 text-center shadow-soft">
            <FanAvatar alias={String(result.peerAlias ?? "0")} className="mx-auto size-20" />
            <p className="mt-3 font-display text-lg font-bold">{alias}</p>
            <p className="mt-1 font-display text-3xl font-extrabold text-primary">
              {t.twin.compatibility(match.compatibility)}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-secondary-foreground">
              {sharedText
                ? t.twin.twinLine(match.compatibility, sharedText)
                : t.twin.twinLineNoShared(match.compatibility)}
            </p>
            <Link
              to="/chat/$chatId"
              params={{ chatId: match.chatId }}
              className={`${primaryButton} mt-5`}
            >
              <MessageCircle aria-hidden="true" className="size-5" strokeWidth={1.75} />
              {t.twin.openChat}
            </Link>
          </section>
        ) : (
          <section className="mt-7 rounded-3xl border border-dashed bg-card p-5 text-center">
            <h2 className="font-display text-lg font-bold">{t.twin.noTwinTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {t.twin.noTwinBody}
            </p>
          </section>
        )}

        <section className="mt-8">
          <h2 className="font-display text-lg font-extrabold">{t.twin.analysisTitle}</h2>
          <div className="mt-4 space-y-3">
            {traits.map((trait) => (
              <article key={trait} className="rounded-2xl border bg-card p-4">
                <h3 className="text-sm font-bold text-primary">{t.twin.traits[trait]}</h3>
                <p className="mt-2 text-sm leading-loose text-secondary-foreground">
                  {t.twin.analysis[trait]}
                </p>
              </article>
            ))}
          </div>
        </section>

        {match ? <TwinShareCard artist={artist} result={result} /> : null}

        <Link to="/pick" className={`${quietButton} mt-6 w-full`}>
          {t.twin.changeArtist}
        </Link>
      </main>
    </Screen>
  );
}
