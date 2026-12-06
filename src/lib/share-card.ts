const SANS = "Figtree, ui-sans-serif, system-ui, sans-serif";
const SERIF = "Fraunces, ui-serif, Georgia, serif";

export type NoticeCard = {
  kicker: string;
  hero: string;
  heroLabel: string;
  title: string;
  rows: string[];
  footer: string;
};

type Ink = {
  paper: string;
  ink: string;
  green: string;
  onGreen: string;
  sage: string;
  sun: string;
  sky: string;
  skyBg: string;
  amberBg: string;
};

function colors(): Ink {
  const styles = getComputedStyle(document.documentElement);
  const pick = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;
  return {
    paper: pick("--color-paper", "#f4f7f4"),
    ink: pick("--color-ink", "#16352a"),
    green: pick("--color-green", "#1f6b45"),
    onGreen: pick("--color-on-green", "#f4faf6"),
    sage: pick("--color-sage", "#e7efe9"),
    sun: pick("--color-sun", "#c98412"),
    sky: pick("--color-sky", "#1f5f86"),
    skyBg: pick("--color-sky-bg", "#e5f2f8"),
    amberBg: pick("--color-amber-bg", "#f8f1e3"),
  };
}

function splitLong(ctx: CanvasRenderingContext2D, word: string, max: number): string[] {
  if (ctx.measureText(word).width <= max) return [word];
  const parts: string[] = [];
  let chunk = "";
  for (const char of word) {
    if (chunk && ctx.measureText(chunk + char).width > max) {
      parts.push(chunk);
      chunk = char;
    } else chunk += char;
  }
  if (chunk) parts.push(chunk);
  return parts;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number, font: string): string[] {
  ctx.font = font;
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    for (const chunk of splitLong(ctx, word, max)) {
      const trial = line ? `${line} ${chunk}` : chunk;
      if (line && ctx.measureText(trial).width > max) {
        lines.push(line);
        line = chunk;
      } else line = trial;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function round(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export async function drawNoticeCard(input: NoticeCard): Promise<HTMLCanvasElement> {
  await document.fonts?.ready;
  const ink = colors();
  const width = 1080;
  const pad = 64;
  const inner = width - pad * 2;
  const scratch = document.createElement("canvas").getContext("2d");
  if (!scratch) throw new Error("canvas");
  const titleFont = `700 54px ${SERIF}`;
  const rowFont = `600 36px ${SANS}`;
  const footerFont = `700 32px ${SANS}`;
  const titleLines = wrap(scratch, input.title, inner, titleFont);
  const rowLines = input.rows.map((row) => wrap(scratch, row, inner - 48, rowFont));
  const footerLines = wrap(scratch, input.footer, inner, footerFont);
  const headerH = 470 + titleLines.length * 68;
  const rowsH = rowLines.reduce((sum, lines) => sum + 48 + lines.length * 48 + 20, 0);
  const height = headerH + 36 + rowsH + 36 + footerLines.length * 44 + 140;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.textBaseline = "top";
  ctx.fillStyle = ink.paper;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = ink.sun;
  ctx.fillRect(0, 0, width, 22);
  ctx.fillStyle = ink.sky;
  ctx.fillRect(0, 22, width, 14);
  ctx.fillStyle = ink.green;
  ctx.fillRect(0, 36, width, headerH - 36);

  ctx.fillStyle = ink.onGreen;
  ctx.font = `700 34px ${SANS}`;
  ctx.fillText("VoteVoice Nigeria", pad, 72);
  ctx.font = `700 28px ${SANS}`;
  ctx.fillText(input.kicker, pad, 124);
  ctx.font = `700 132px ${SERIF}`;
  ctx.fillText(input.hero, pad, 180);
  ctx.font = `600 40px ${SANS}`;
  ctx.fillText(input.heroLabel, pad, 330);
  ctx.font = titleFont;
  let titleY = 400;
  for (const line of titleLines) {
    ctx.fillText(line, pad, titleY);
    titleY += 68;
  }

  const tones = [ink.sage, ink.amberBg, ink.skyBg, ink.sage, ink.amberBg];
  let y = headerH + 32;
  rowLines.forEach((lines, index) => {
    const blockH = 32 + lines.length * 48 + 16;
    ctx.fillStyle = tones[index % tones.length];
    round(ctx, pad, y, inner, blockH, 28);
    ctx.fill();
    ctx.fillStyle = ink.ink;
    ctx.font = rowFont;
    let lineY = y + 24;
    for (const line of lines) {
      ctx.fillText(line, pad + 24, lineY);
      lineY += 48;
    }
    y += blockH + 20;
  });

  ctx.fillStyle = ink.ink;
  ctx.font = footerFont;
  y += 8;
  for (const line of footerLines) {
    ctx.fillText(line, pad, y);
    y += 44;
  }
  ctx.fillStyle = ink.green;
  ctx.fillRect(0, height - 108, width, 108);
  ctx.fillStyle = ink.onGreen;
  ctx.font = `700 30px ${SANS}`;
  ctx.fillText("HIMFORWARD SYNAPTIX LIMITED", pad, height - 64);
  return canvas;
}

export async function shareImage(
  canvas: HTMLCanvasElement,
  text: string,
  filename: string,
): Promise<"shared" | "saved" | "saved-only"> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob((value) => resolve(value), "image/png"));
  if (!blob) throw new Error("png");
  const file = new File([blob], filename, { type: "image/png" });
  const data = { files: [file], text, title: "VoteVoice Nigeria" };
  if (typeof navigator.share === "function" && navigator.canShare?.(data)) {
    try {
      await navigator.share(data);
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") throw error;
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  const opened = window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  return opened ? "saved" : "saved-only";
}
