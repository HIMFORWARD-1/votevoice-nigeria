export type Lang = "en" | "pcm" | "ig" | "ha" | "yo";

export const LANGS: { id: Lang; label: string }[] = [
  { id: "en", label: "English" },
  { id: "pcm", label: "Pidgin" },
  { id: "ig", label: "Igbo" },
  { id: "ha", label: "Hausa" },
  { id: "yo", label: "Yoruba" },
];

export type Pack = Record<Lang, string>;

export function p(en: string, pcm: string, ig: string, ha: string, yo: string): Pack {
  return { en, pcm, ig, ha, yo };
}

export function say(pack: Pack, lang: Lang): string {
  return pack[lang] || pack.en;
}
