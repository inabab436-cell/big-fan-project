import { useEffect, useRef, useState } from "react";
import { Share2 } from "lucide-react";
import { toast } from "sonner";
import type { Artist } from "@/lib/artists";
import { strongestTraits, type TwinResult } from "@/lib/twin";
import { artistName, useT } from "@/lib/i18n";
import { primaryButton } from "@/components/Screen";

const WIDTH = 1080;
const HEIGHT = 1350;

type CanvasText = {
  context: CanvasRenderingContext2D;
  text: string;
  x: number;
  y: number;
  maxWidth: number;
  lineHeight: number;
  maxLines?: number;
};

function wrapLines(context: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawWrapped({ context, text, x, y, maxWidth, lineHeight, maxLines }: CanvasText): number {
  const lines = wrapLines(context, text, maxWidth).slice(0, maxLines ?? 4);
  lines.forEach((line, index) => context.fillText(line, x, y + index * lineHeight));
  return y + lines.length * lineHeight;
}

function cssColor(name: string, fallback: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function drawCard(
  canvas: HTMLCanvasElement,
  artist: Artist,
  result: TwinResult,
  lang: "ar" | "en",
  t: ReturnType<typeof useT>["t"],
) {
  const context = canvas.getContext("2d");
  if (!context || result.compatibility === null) return;
  const traits = strongestTraits(result.scores);
  const firstTrait = traits[0] ?? "heart";
  const secondTrait = traits[1] ?? firstTrait;
  const name = artistName(artist, lang);
  const analysis = t.twin.analysis[firstTrait];

  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  context.direction = lang === "ar" ? "rtl" : "ltr";
  context.textAlign = "center";
  context.fillStyle = cssColor("--background", "#f8faff");
  context.fillRect(0, 0, WIDTH, HEIGHT);

  const wash = context.createRadialGradient(WIDTH / 2, 260, 20, WIDTH / 2, 260, 620);
  wash.addColorStop(0, cssColor("--tint", "#eef2ff"));
  wash.addColorStop(1, cssColor("--background", "#f8faff"));
  context.fillStyle = wash;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = cssColor("--primary", "#4f46b8");
  context.font = '800 42px "Google Sans", sans-serif';
  context.fillText(t.twin.shareSite, WIDTH / 2, 100);

  context.fillStyle = cssColor("--foreground", "#293052");
  context.font = '800 60px "Almarai", sans-serif';
  const afterTitle = drawWrapped({
    context,
    text: t.twin.shareTop(result.compatibility),
    x: WIDTH / 2,
    y: 245,
    maxWidth: 900,
    lineHeight: 86,
    maxLines: 2,
  });

  context.fillStyle = cssColor("--primary", "#4f46b8");
  context.font = '700 46px "Almarai", sans-serif';
  context.fillText(name, WIDTH / 2, afterTitle + 105);

  context.fillStyle = cssColor("--secondary-foreground", "#30365c");
  context.font = '500 38px "Almarai", sans-serif';
  context.fillText(
    `${t.twin.traits[firstTrait]} · ${t.twin.traits[secondTrait]}`,
    WIDTH / 2,
    afterTitle + 180,
  );

  context.fillStyle = cssColor("--foreground", "#293052");
  context.font = '400 34px "Almarai", sans-serif';
  drawWrapped({
    context,
    text: analysis,
    x: WIDTH / 2,
    y: afterTitle + 295,
    maxWidth: 850,
    lineHeight: 58,
    maxLines: 4,
  });

  context.fillStyle = cssColor("--primary", "#4f46b8");
  context.font = '700 42px "Almarai", sans-serif';
  context.fillText(t.twin.shareTry, WIDTH / 2, HEIGHT - 180);
  context.fillStyle = cssColor("--muted-foreground", "#68708e");
  context.font = '400 30px "Almarai", sans-serif';
  context.fillText(t.twin.shareInvite, WIDTH / 2, HEIGHT - 105);
}

export function TwinShareCard({ artist, result }: { artist: Artist; result: TwinResult }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [busy, setBusy] = useState(false);
  const [image, setImage] = useState<Blob | null>(null);
  const { lang, t } = useT();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let active = true;
    setImage(null);
    drawCard(canvas, artist, result, lang, t);
    canvas.toBlob((value) => {
      if (active) setImage(value);
    }, "image/png");
    return () => {
      active = false;
    };
  }, [artist, result, lang, t]);

  function share() {
    if (!image || busy) return;
    const file = new File([image], "fanly-twin.png", { type: "image/png" });
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      setBusy(true);
      navigator
        .share({ files: [file], text: t.twin.shareInvite })
        .then(() => toast(t.twin.shareDone))
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          toast(t.twin.shareError);
        })
        .finally(() => setBusy(false));
      return;
    }

    const url = URL.createObjectURL(image);
    const link = document.createElement("a");
    link.href = url;
    link.download = "fanly-twin.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
    toast(t.twin.downloadDone);
  }

  return (
    <section className="mt-8">
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        role="img"
        aria-label={t.twin.shareImage}
        className="h-auto w-full rounded-3xl border bg-card shadow-soft"
      />
      <button
        type="button"
        onClick={share}
        disabled={!image || busy}
        className={`${primaryButton} mt-4`}
      >
        <Share2 aria-hidden="true" className="size-5" strokeWidth={1.75} />
        {busy ? t.twin.loading : t.twin.share}
      </button>
    </section>
  );
}
