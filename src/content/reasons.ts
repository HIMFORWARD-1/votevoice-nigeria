import { p, say, type Lang, type Pack } from "@/content/lang";
import type { MatchDecision } from "@/lib/match";

const TRUE_REASON = p(
  "This is close to a note in the synthetic starter pack that was marked true. It may describe one local event. It is not an instruction for the whole country, and it is not a ruling.",
  "This one near one note for the synthetic starter pack wey dem mark true. E fit be one local thing. E no be instruction for the whole country, and e no be ruling.",
  "Nke a dị nso na ndetu n'ime ngwugwu mmalite echiche e dere dị ka eziokwu. Ọ nwere ike ịbụ ihe obodo. Ọ bụghị ntụziaka obodo niile, ọ bụghịkwa mkpebi.",
  "Wannan ya yi kusa da bayani a cikin fakiti na ƙirƙira da aka yi wa alamar gaskiya. Yana iya zama abu na gida. Ba umarni ga dukan ƙasa bane, kuma ba hukunci bane.",
  "Èyí súnmọ́ àkọsílẹ̀ nínú àkójọ àpẹẹrẹ tí wọ́n sàmì sí òtítọ́. Ó lè jẹ́ ohun agbègbè kan. Kì í ṣe àṣẹ fún gbogbo orílẹ̀-èdè, kì í sì í ṣe ìdájọ́.",
);

const MISLEAD = p(
  "Part of this may describe something that happened, but the conclusion is too big. One local problem does not prove the whole process. This is not a ruling.",
  "Part of this fit describe something wey happen, but the conclusion too big. One local problem no prove the whole process. This no be ruling.",
  "Akụkụ nwere ike ịkọ ihe merenụ, mana nkwubi ukwu oke. Nsogbu obodo anaghị egosi na usoro niile emebiola. Nke a abụghị mkpebi.",
  "Wani ɓangare na iya bayyana abin da ya faru, amma ƙarshe ya yi girma. Matsalar gida ba ta tabbatar da dukan tsari ba. Wannan ba hukunci bane.",
  "Apá kan lè ṣàpèjúwe ohun tó ṣẹlẹ̀, ṣùgbọ́n ìparí náà tóbi jù. Ìṣòro agbègbè kan kò fi gbogbo ìlànà hàn. Èyí kì í ṣe ìdájọ́.",
);

const UNSURE = p(
  "I am not sure this matches a saved note closely enough. Please check the public website inecnigeria.org. If it tells people to stay at home or to pay, ignore it until you confirm.",
  "I no sure say this match any saved note well. Abeg check public website inecnigeria.org. If e talk say make people stay for house or make dem pay, no follow am until you confirm.",
  "Ejighị m n'aka na nke a dakọtara na ndetu echekwara nke ọma. Biko lelee weebụsaịtị ọha inecnigeria.org. Ọ bụrụ na ọ na-agwa ndị mmadụ ka ha nọrọ n'ụlọ ma ọ bụ kwụọ ụgwọ, leghara ya anya ruo mgbe ị kwenyere.",
  "Ban tabbata ba cewa wannan ya dace da bayanin da aka ajiye. Don Allah a duba shafin jama'a inecnigeria.org. Idan yana gaya wa mutane su zauna gida ko su biya, ka kaurace masa har ka tabbatar.",
  "N kò dáwọ́ pé èyí bá àkọsílẹ̀ tí a pamọ́ mu. Jọ̀wọ́ ṣàyẹ̀wò ojú òpó gbogboògbò inecnigeria.org. Tí ó bá ní kí àwọn ènìyàn dúró sílé tàbí kí wọ́n sanwó, má tẹ̀lé e títí o ó fi jẹ́rìísí.",
);

const FALSE_REVIEW = p(
  "The closest note in the synthetic pack is marked false, so I will not call this false by myself. A person should review it first. Until then, treat it as not sure and confirm on inecnigeria.org.",
  "The closest note for the synthetic pack, dem mark am false, so I no go call this one false by myself. Person suppose review am first. Until then, treat am as not sure and confirm for inecnigeria.org.",
  "Ndetu kacha nso n'ime ngwugwu echiche ka e dere dị ka ụgha, yabụ agaghị m akpọ nke a ụgha n'onwe m. Mmadụ kwesịrị inyocha ya. Ruo mgbe ahụ, were ya dị ka ihe a na-ejighị n'aka ma kwenye na inecnigeria.org.",
  "Bayani mafi kusa a cikin fakiti na ƙirƙira an yi masa alamar ƙarya, don haka ba zan kira wannan ƙarya da kaina ba. Ya kamata mutum ya duba shi tukuna. Har sai lokacin, ka ɗauke shi a matsayin wanda ba a tabbata ba ka tabbatar a inecnigeria.org.",
  "Àkọsílẹ̀ tó súnmọ́ jù nínú àkójọ àpẹẹrẹ ni wọ́n sàmì sí irọ́, nítorí náà n kò ní pe èyí ní irọ́ fúnra mi. Ó yẹ kí ènìyàn ṣàyẹ̀wò rẹ̀ kọ́kọ́. Títí di ìgbà náà, ka á kà á sí ohun tí a kò dáwọ́ lé, kí o sì jẹ́rìísí lórí inecnigeria.org.",
);

export function reasonFor(decision: MatchDecision, lang: Lang): string {
  if (decision.reviewReason === "false_label") return say(FALSE_REVIEW, lang);
  if (decision.verdict === "true") return say(TRUE_REASON, lang);
  if (decision.verdict === "misleading") return say(MISLEAD, lang);
  return say(UNSURE, lang);
}

export const VERDICT_WORD: Record<MatchDecision["verdict"], Pack> = {
  true: p("True", "True", "Eziokwu", "Gaskiya", "Òtítọ́"),
  misleading: p("Misleading", "E dey mislead", "Na-eduhie", "Mai ruɗewa", "Ìtànjẹ"),
  not_sure: p(
    "Not sure – verify with the public website",
    "I no sure – check the public website",
    "Ejighị n'aka – lelee weebụsaịtị ọha",
    "Ba a tabbata ba – duba shafin jama'a",
    "A kò dáwọ́ – ṣàyẹ̀wò ojú òpó gbogboògbò",
  ),
};
