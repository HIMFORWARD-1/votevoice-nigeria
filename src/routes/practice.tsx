import { useRef, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Checking, Listen, TRY_AGAIN } from "@/components/blocks";
import { p, say, type Lang } from "@/content/lang";
import { useA11y } from "@/lib/prefs";

export const Route = createFileRoute("/practice")({
  head: () => ({ meta: [{ title: "Practise voting | VoteVoice Nigeria" }] }),
  component: PracticePage,
});

type Phase = "unit" | "card" | "finger" | "face" | "hold" | "ballot" | "drop" | "done";

const COPY = {
  title: p("Practise voting", "Practise how to vote", "Meọ vootu", "Yi atisaye ƙuri'a", "Ṣe àdánwò ìdìbò"),
  lead: p(
    "A safe practice ballot with made-up parties. Nothing is saved or sent. Your phone does not read a real finger.",
    "Practice ballot wey safe. Parties na make-up. Nothing save, nothing send. Your phone no read real finger.",
    "Mmegafe dị mma. Ihe nnọchianya a abụghị ezigbo otu. Ọnweghị ihe a chekwara ma ọ bụ zigara. Ekwentị gị anaghị agụ mkpịsị aka n'ezie.",
    "Atisaye ne mai aminci. Alamomin ba na gaskiya ba ne. Ba a ajiye komai ba, kuma ba a aika komai ba. Wayarka ba ta karanta yatsa na gaske.",
    "Àdánwò tó ní ààbò. Àwọn àmì wọ̀nyí kì í ṣe ti òtítọ́. A kò fi nǹkankan pamọ́, a kò sì ránṣẹ́ nǹkankan. Fóònù rẹ kò ka ìka gidi.",
  ),
  step: p("Step", "Step", "Nzọụkwụ", "Mataki", "Ìgbésẹ̀"),
  of: p("of", "of", "n'ime", "cikin", "nínú"),
  unitTitle: p("Go to your polling unit", "Go your polling unit", "Gaa ebe ị na-atụ vootu", "Je wurin zaɓenka", "Lọ sí ibi ìdìbò rẹ"),
  unitBody: p(
    "Take your real PVC. Join the queue at the unit printed on your card. Voting runs from 8:30 in the morning to 2:30 in the afternoon. If you are already in the queue at 2:30, you still vote. No PVC means no vote.",
    "Carry your real PVC. Join the queue for the unit wey dey your card. Voting dey from 8:30 morning to 2:30 afternoon. If you don dey for queue by 2:30, you still go vote. No PVC, no vote.",
    "Were ezigbo PVC gị. Soro ahịrị n'ebe e dere na kaadị gị. Ịtụ vootu na-amalite n'elekere asatọ na ọkara nke ụtụtụ ruo elekere abụọ na ọkara nke ehihie. Ọ bụrụ na ị nọlarị n'ahịrị n'elekere abụọ na ọkara, ị ka ga-atụ vootu. PVC adịghị, vootu adịghị.",
    "Ɗauki PVC na gaske. Shiga layi a rukunin da aka buga a katin ka. Zaɓe yana farawa 8:30 na safe zuwa 2:30 na rana. Idan ka riga ka na layi a 2:30, za ka iya jefa ƙuri'a. Babu PVC, babu ƙuri'a.",
    "Mú PVC gidi rẹ. Darapọ̀ mọ́ ìlà ní ibi tí a tẹ̀ sí káàdì rẹ. Ìdìbò ń bẹ̀rẹ̀ ní 8:30 àárọ̀ títí di 2:30 ọ̀sán. Bí o bá ti wà nínú ìlà ní 2:30, o ṣì le dìbò. PVC kò sí, ìdìbò kò sí.",
  ),
  unitBtn: p("I am at my unit", "I dey my unit", "Anọ m n'ebe m", "Ina wurin na", "Mo wà ní ibi mi"),
  cardTitle: p("The official scans your card", "Official go scan your card", "Onye ọrụ na-enyocha kaadị gị", "Jami'i yana duba katin ka", "Òṣìṣẹ́ ń ṣàyẹ̀wò káàdì rẹ"),
  cardBody: p(
    "An official scans the code on your PVC with the BVAS device. BVAS means Bimodal Voter Accreditation System. It checks that the card is genuine and that this is your unit.",
    "Official go scan the code for your PVC with the BVAS device. BVAS mean Bimodal Voter Accreditation System. E dey check say the card na real one and say this na your unit.",
    "Onye ọrụ na-enyocha koodu dị na PVC gị na ngwaọrụ BVAS. BVAS pụtara Bimodal Voter Accreditation System. Ọ na-elee anya ma kaadị ọ bụ nke eziokwu na ma ebe a ọ bụ nke gị.",
    "Jami'i yana duba lambar da ke kan PVC ɗinka da na'urar BVAS. BVAS na nufin Bimodal Voter Accreditation System. Yana duba cewa katin na gaske ne kuma wannan rukunin naka ne.",
    "Òṣìṣẹ́ ń ṣàyẹ̀wò koodu lórí PVC rẹ pẹ̀lú ẹ̀rọ BVAS. BVAS túmọ̀ sí Bimodal Voter Accreditation System. Ó ń wo bóyá káàdì náà jẹ́ òtítọ́ àti bóyá ibí yìí ni tìrẹ.",
  ),
  cardBtn: p("Scan the card", "Scan the card", "Nyochaa kaadị", "Duba katin", "Ṣàyẹ̀wò káàdì"),
  cardOk: p("Card accepted for this practice.", "Card don enter for this practice.", "A nabatara kaadị a na mmegafe a.", "An karɓi katin a wannan atisayen.", "A gba káàdì yìí ní àdánwò yìí."),
  fingerTitle: p("Accreditation with BVAS", "Accreditation with BVAS", "Nnabata na BVAS", "Tabbatarwa da BVAS", "Ìfìdímúlẹ̀ pẹ̀lú BVAS"),
  fingerBody: p(
    "Hold out your finger. Tap the button to scan it, like the BVAS machine does. This phone does not read your real finger.",
    "Stretch your finger. Tap the button make you scan am, like the BVAS machine. This phone no read your real finger.",
    "Welie mkpịsị aka gị. Kpatụ bọtịnụ ka ị nyochaa ya, otú igwe BVAS si eme. Ekwentị a anaghị agụ mkpịsị aka gị n'ezie.",
    "Miƙa yatsarka. Danna maɓallin don dubawa, kamar yadda na'urar BVAS ke yi. Wannan wayar ba ta karantar da yatsa ta gaske.",
    "Na ìka rẹ síwájú. Tẹ bọ́tìnì láti ṣàyẹ̀wò ọ, bí ẹ̀rọ BVAS ṣe ń ṣe. Fóònù yìí kò ka ìka gidi.",
  ),
  accredited: p(
    "Accredited! You may now get your ballot paper.",
    "Accredited! You fit collect your ballot paper now.",
    "A nabatara gị! Ị nwere ike inweta akwụkwọ vootu gị ugbu a.",
    "An tabbatar da kai! Yanzu za ka iya karɓar takardar ƙuri'arka.",
    "A ti fìdí ọ̀ rẹ múlẹ̀! O lè gba ìwé ìdìbò rẹ báyìí.",
  ),
  getBallot: p("Get my ballot paper", "Give me the ballot paper", "Nye m akwụkwọ vootu", "Ba ni takardar ƙuri'a", "Fún mi ní ìwé ìdìbò"),
  earlier: p("See the queue and the card scan", "See the queue and the card scan", "Lee ahịrị na nyocha kaadị", "Duba layi da duban kati", "Wo ìlà àti ìṣàyẹ̀wò káàdì"),
  fingerBtn: p("Scan finger", "Scan finger", "Nyochaa mkpịsị aka", "Duba yatsa", "Ṣàyẹ̀wò ìka"),
  fingerFail: p("My finger did not match", "My finger no match", "Mkpịsị aka m adabaghị", "Yatsata bai dace ba", "Ìka mi kò bá mu"),
  fingerOk: p("Finger matched. You would be accredited.", "Finger match. Dem go accredit you.", "Mkpịsị aka dakọtara. A ga-anabata gị.", "Yatsa ya dace. Za a tabbatar da kai.", "Ìka bá a mu. Wọ́n ì bá fìdí ọ̀ rẹ múlẹ̀."),
  faceTitle: p("If the finger fails, the face is used", "If finger no work, dem use face", "Ọ bụrụ na mkpịsị aka ada, a na-eji ihu", "Idan yatsa ya kasa, ana amfani da fuska", "Bí ìka bá kùnà, wọ́n a lo ojú"),
  faceBody: p(
    "BVAS has two ways: finger, then face. If the finger does not match, the official uses the same device to see your face. If both fail, you are not accredited and you cannot vote.",
    "BVAS get two way: finger, then face. If the finger no match, official go use the same device check your face. If the two no work, dem no go accredit you and you no go vote.",
    "BVAS nwere ụzọ abụọ: mkpịsị aka, wee bụrụ ihu. Ọ bụrụ na mkpịsị aka adaghị, onye ọrụ na-eji otu ngwaọrụ ahụ lee ihu gị. Ọ bụrụ na ha abụọ ada, a naghị anabata gị, ị gaghị atụ vootu.",
    "BVAS yana da hanyoyi biyu: yatsa, sai fuska. Idan yatsa bai dace ba, jami'i zai yi amfani da wannan na'urar don duba fuskarka. Idan duka biyun sun kasa, ba a tabbatar da kai ba kuma ba za ka iya jefa ƙuri'a ba.",
    "BVAS ní ọ̀nà méjì: ìka, lẹ́yìn náà ojú. Bí ìka kò bá bá mu, òṣìṣẹ́ a lo ẹ̀rọ kan náà láti wo ojú rẹ. Bí méjèèjì bá kùnà, wọn kò fìdí ọ̀ rẹ múlẹ̀, o kò sì le dìbò.",
  ),
  faceBtn: p("Scan face", "Scan face", "Nyochaa ihu", "Duba fuska", "Ṣàyẹ̀wò ojú"),
  faceOk: p("Face matched for this practice.", "Face match for this practice.", "Ihu dakọtara na mmegafe a.", "Fuska ta dace a wannan atisayen.", "Ojú bá a mu nínú àdánwò yìí."),
  ballotTitle: p("Thumbprint in private", "Thumbprint for private", "Tinye mkpịsị aka n'ime ime", "Danna yatsa a asirce", "Tẹ ìka ní ìkọ̀kọ̀"),
  ballotBody: p(
    "Your name is ticked. You receive a ballot an official has signed and stamped. Go in alone. Mark one box. These three symbols are not real parties.",
    "Dem don tick your name. You go collect ballot wey official sign and stamp. Enter alone. Mark one box. These three symbols no be real party.",
    "A kanyere aha gị. Ị na-enweta akwụkwọ vootu nke onye ọrụ bịanyere aka ma mee stamp. Banye naanị gị. Họrọ otu. Ihe nnọchianya atọ a abụghị ezigbo otu.",
    "An yi alama a sunanka. Ka karɓi takardar ƙuri'a da jami'i ya sa hannu kuma ya buga. Shiga kaɗai. Zaɓi ɗaya. Wadannan alamomi uku ba ƙungiya ta gaske ba ne.",
    "Wọ́n ti ṣàmì sí orúkọ rẹ. Wọ́n fún ọ ní ìwé ìdìbò tí òṣìṣẹ́ ti fọwọ́ sí tí wọ́n sì ti tẹ̀. Wọlé nìkan. Yan ọ̀kan. Àwọn àmì mẹ́ta wọ̀nyí kì í ṣe ẹgbẹ́ òtítọ́.",
  ),
  marked: p("You marked", "You mark", "Ị họọrọ", "Ka zaɓi", "O yàn"),
  alone: p(
    "On a real day you do this alone. Do not photograph the ballot.",
    "For real day, na you alone go do am. No snap the ballot.",
    "N'ezie, ị na-eme nke a naanị gị. E see akwụkwọ vootu foto.",
    "A rana ta gaske, kai kaɗai ke yin wannan. Kada ka ɗauki hoton takardar.",
    "Lọ́jọ́ òtítọ́, ìwọ nìkan ni o ṣe èyí. Má ya àwòrán ìwé ìdìbò.",
  ),
  nextDrop: p("Next: the ballot box", "Next: the ballot box", "Osote: igbe vootu", "Na gaba: akwatin ƙuri'a", "Tókàn: àpótí ìdìbò"),
  leaf: p("Leaf", "Leaf", "Akwụkwọ", "Ganye", "Ewé"),
  sun: p("Sun", "Sun", "Anwụ", "Rana", "Oòrùn"),
  river: p("River", "River", "Osimiri", "Kogi", "Odò"),
  dropTitle: p("Drop it in the ballot box", "Drop am for ballot box", "Tụba ya n'igbe vootu", "Saka shi cikin akwatin ƙuri'a", "Jù ú sí àpótí ìdìbò"),
  dropBody: p(
    "Fold the ballot with the mark inside. Drop it in the box. Do not show anyone how you marked it.",
    "Fold the ballot make the mark dey inside. Drop am for box. No show anybody how you mark am.",
    "Kpụchaa akwụkwọ vootu ka akara dị n'ime. Tụba ya n'igbe. E gosila mmadụ otú i siri kaa ya.",
    "Nade takardar ƙuri'ar don alamar ta kasance a ciki. Saka ta cikin akwati. Kada ka nuna wa kowa yadda ka yi alama.",
    "Ka ìwé náà kí àmì wà nínú. Jù ú sí àpótí. Má fi hàn ẹnikẹ́ni bí o ṣe yàn.",
  ),
  dropBtn: p("Drop the ballot", "Drop the ballot", "Tụba akwụkwọ vootu", "Saka takardar", "Jù ìwé ìdìbò"),
  dropped: p("In the box.", "E don enter box.", "Ọ nọ n'igbe.", "Ya shiga akwati.", "Ó wà nínú àpótí."),
  doneTitle: p("Practice finished", "Practice don finish", "Mmegafe gwụchara", "Atisaye ya ƙare", "Àdánwò parí"),
  doneBody: p(
    "On a real day the count is in the open at the unit, and a sheet is posted there. A chat message does not announce a winner. This practice saved nothing and sent nothing. Confirm the steps on the public website inecnigeria.org.",
    "For real day, counting dey open for the unit, and dem go post a sheet there. Chat message no dey announce winner. This practice no save anything and e no send anything. Confirm the steps for public website inecnigeria.org.",
    "N'ezie, a na-agụ vootu n'ihu ọha n'ebe ahụ, a na-etinyekwa mpempe akwụkwọ n'ebe ahụ. Ozi chat anaghị ekwupụta onye meriri. Mmegafe a echekwaghị ihe ọ bụla, o zigaghịkwa ihe ọ bụla. Kwenye usoro ndị a na weebụsaịtị ọha inecnigeria.org.",
    "A rana ta gaske, ana ƙirga ƙuri'u a fili a rukunin, kuma ana manna takarda a can. Saƙon hira baya sanar da wanda ya yi nasara. Wannan atisayen bai ajiye komai ba kuma bai aika komai ba. Tabbatar da matakan a shafin yanar gizo na jama'a inecnigeria.org.",
    "Lọ́jọ́ òtítọ́, wọ́n ń ka ìdìbò ní gbangba ní ibi náà, wọ́n sì ń fi ìwé kan sórí ògiri. Ìránṣẹ́ ìjíròrò kì í kéde ẹni tí ó borí. Àdánwò yìí kò fi nǹkankan pamọ́, kò sì ránṣẹ́ nǹkankan. Jẹ́rìísí àwọn ìgbésẹ̀ lórí ojú òpó inecnigeria.org.",
  ),
  again: p("Practise again", "Practise again", "Meọ ọzọ", "Sake atisaye", "Ṣe àdánwò lẹ́ẹ̀kan sí i"),
  poster: p("Open the community poster", "Open the community poster", "Mepee poster obodo", "Buɗe hoton al'umma", "Ṣí póstà àgbègbè"),
  notDevice: p(
    "This is a picture of the steps. It is not the official device.",
    "Na picture of the steps. E no be the official device.",
    "Nke a bụ foto nke usoro. Ọ bụghị ngwaọrụ gọọmentị.",
    "Wannan hoton matakai ne. Ba na'urar hukuma ba ce.",
    "Àwòrán àwọn ìgbésẹ̀ nìyí. Kì í ṣe ẹ̀rọ ìjọba.",
  ),
};

const ORDER: Phase[] = ["unit", "card", "finger", "ballot", "drop"];

function tipLabel(phase: Phase): string | null {
  if (phase === "finger" || phase === "face" || phase === "hold") return "1";
  if (phase === "ballot") return "2";
  return null;
}

function stepNo(phase: Phase): number {
  if (phase === "face" || phase === "hold") return 3;
  if (phase === "done") return 5;
  const index = ORDER.indexOf(phase);
  return index < 0 ? 1 : index + 1;
}

function PracticePage() {
  const [prefs] = useA11y();
  const lang = prefs.lang;
  const [phase, setPhase] = useState<Phase>("finger");
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState("");
  const [mark, setMark] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const lock = useRef(false);
  const doneTimer = useRef<number | null>(null);
  const failTimer = useRef<number | null>(null);

  function scan(next: Phase, message: string) {
    if (lock.current) return;
    lock.current = true;
    setNote("");
    setSlow("");
    setBusy(true);
    if (doneTimer.current) window.clearTimeout(doneTimer.current);
    if (failTimer.current) window.clearTimeout(failTimer.current);
    doneTimer.current = window.setTimeout(() => {
      if (failTimer.current) window.clearTimeout(failTimer.current);
      lock.current = false;
      setBusy(false);
      setNote(message);
      setPhase(next);
    }, 1500);
    failTimer.current = window.setTimeout(() => {
      if (doneTimer.current) window.clearTimeout(doneTimer.current);
      lock.current = false;
      setBusy(false);
      setNote("");
      setSlow(TRY_AGAIN);
    }, 15000);
  }

  const n = stepNo(phase);
  const tip = tipLabel(phase);
  const fingerTitle = say(COPY.fingerTitle, lang);
  const fingerBody = say(COPY.fingerBody, lang);
  const accredited = say(COPY.accredited, lang);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">{say(COPY.title, lang)}</h1>
      <p className="text-lg leading-relaxed" data-read>
        {say(COPY.lead, lang)}
      </p>
      {tip ? (
        <p className="text-lg font-bold text-green">
          {say(COPY.step, lang)} {tip} {say(COPY.of, lang)} 2
        </p>
      ) : (
        <p className="text-lg font-bold text-green">
          {say(COPY.step, lang)} {n} {say(COPY.of, lang)} 5
        </p>
      )}
      {phase === "finger" || phase === "hold" ? (
        <article className="rounded-card border border-line bg-card p-4">
          <div className={`scan-stage rounded-card ${busy ? "is-on" : ""}`}>
            <img src="/poster/finger.jpg" alt="" className="art aspect-square w-full rounded-card object-cover" />
          </div>
          <h2 className="mt-3 font-serif text-2xl">{fingerTitle}</h2>
          <p className="mt-2 text-lg leading-relaxed">{fingerBody}</p>
          <Listen text={phase === "hold" ? `${fingerTitle}. ${fingerBody} ${accredited}` : `${fingerTitle}. ${fingerBody}`} lang={lang} />
          {phase === "hold" ? (
            <>
              <p className="mt-3 rounded-card bg-green px-4 py-4 text-xl font-bold leading-snug text-on-green" role="status">
                ✓ {accredited}
              </p>
              <button
                type="button"
                className="mt-3 min-h-16 w-full rounded-full bg-green text-xl font-black text-on-green"
                onClick={() => setPhase("ballot")}
              >
                {say(COPY.getBallot, lang)}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="mt-3 flex min-h-16 w-full items-center justify-center gap-3 rounded-full bg-green text-xl font-black text-on-green disabled:opacity-70"
                onClick={() => scan("hold", accredited)}
                disabled={busy}
              >
                {busy ? <Checking /> : <><FingerMark />{say(COPY.fingerBtn, lang)}</>}
              </button>
              <button
                type="button"
                className="mt-3 min-h-14 w-full rounded-full border-2 border-ink text-lg font-bold"
                onClick={() => setPhase("face")}
              >
                {say(COPY.fingerFail, lang)}
              </button>
            </>
          )}
        </article>
      ) : null}
      {phase === "unit" ? (
        <Step
          lang={lang}
          image="/poster/queue.jpg"
          title={say(COPY.unitTitle, lang)}
          body={say(COPY.unitBody, lang)}
          action={say(COPY.unitBtn, lang)}
          onAction={() => setPhase("card")}
        />
      ) : null}
      {phase === "card" ? (
        <Step
          lang={lang}
          image="/poster/card.jpg"
          title={say(COPY.cardTitle, lang)}
          body={say(COPY.cardBody, lang)}
          action={say(COPY.cardBtn, lang)}
          busy={busy}
          onAction={() => scan("finger", say(COPY.cardOk, lang))}
        />
      ) : null}
      {phase === "face" ? (
        <Step
          lang={lang}
          image="/poster/guide.jpg"
          title={say(COPY.faceTitle, lang)}
          body={say(COPY.faceBody, lang)}
          action={say(COPY.faceBtn, lang)}
          busy={busy}
          onAction={() => scan("hold", accredited)}
        />
      ) : null}
      {phase === "ballot" ? (
        <Ballot
          lang={lang}
          mark={mark}
          onMark={(name) => setMark(name)}
          onNext={() => setPhase("drop")}
        />
      ) : null}
      {phase === "drop" ? (
        <Step
          lang={lang}
          image="/poster/box.jpg"
          title={say(COPY.dropTitle, lang)}
          body={say(COPY.dropBody, lang)}
          action={say(COPY.dropBtn, lang)}
          busy={busy}
          onAction={() => scan("done", say(COPY.dropped, lang))}
        />
      ) : null}
      {phase === "done" ? (
        <article className="rounded-card border border-line bg-card p-4">
          <img src="/poster/sheet.jpg" alt="" className="art mb-3 aspect-video w-full rounded-card object-cover" />
          <h2 className="font-serif text-2xl">{say(COPY.doneTitle, lang)}</h2>
          <p className="mt-2 text-lg leading-relaxed">{say(COPY.doneBody, lang)}</p>
          <Listen text={`${say(COPY.doneTitle, lang)}. ${say(COPY.doneBody, lang)}`} lang={lang} />
          <button
            type="button"
            className="mt-3 min-h-14 w-full rounded-full bg-green text-lg font-bold text-on-green"
            onClick={() => {
              setPhase("finger");
              setMark(null);
              setNote("");
            }}
          >
            {say(COPY.again, lang)}
          </button>
          <Link to="/poster" className="mt-3 flex min-h-14 items-center justify-center rounded-full border-2 border-green text-lg font-bold text-green">
            {say(COPY.poster, lang)}
          </Link>
        </article>
      ) : null}
      {phase === "finger" ? (
        <button type="button" className="min-h-14 text-left text-lg font-bold text-green" onClick={() => setPhase("unit")}>
          {say(COPY.earlier, lang)}
        </button>
      ) : null}
      {slow ? (
        <p className="text-base font-semibold text-clay" role="alert">
          {slow}
        </p>
      ) : null}
      {phase === "hold" ? null : (
        <p className="text-base font-semibold" role="status">
          {note}
        </p>
      )}
      <p className="text-base font-semibold text-muted">{say(COPY.notDevice, lang)}</p>
    </div>
  );
}

function Step({
  lang,
  image,
  title,
  body,
  action,
  onAction,
  busy,
  extra,
}: {
  lang: Lang;
  image: string;
  title: string;
  body: string;
  action: string;
  onAction: () => void;
  busy?: boolean;
  extra?: ReactNode;
}) {
  return (
    <article className="rounded-card border border-line bg-card p-4">
      <div className={`scan-stage rounded-card ${busy ? "is-on" : ""}`}>
        <img src={image} alt="" className="art aspect-square w-full rounded-card object-cover" />
      </div>
      <h2 className="mt-3 font-serif text-2xl">{title}</h2>
      <p className="mt-2 text-lg leading-relaxed">{body}</p>
      <Listen text={`${title}. ${body}`} lang={lang} />
      <button
        type="button"
        className="mt-3 flex min-h-16 w-full items-center justify-center gap-3 rounded-full bg-green text-xl font-bold text-on-green disabled:opacity-70"
        onClick={onAction}
        disabled={busy}
      >
        {busy ? <Checking /> : <><TargetMark />{action}</>}
      </button>
      {extra ? <div className="mt-3">{extra}</div> : null}
    </article>
  );
}

function Ballot({
  lang,
  mark,
  onMark,
  onNext,
}: {
  lang: Lang;
  mark: string | null;
  onMark: (name: string) => void;
  onNext: () => void;
}) {
  const choices = [
    { id: "leaf", label: say(COPY.leaf, lang), icon: <Leaf /> },
    { id: "sun", label: say(COPY.sun, lang), icon: <Sun /> },
    { id: "river", label: say(COPY.river, lang), icon: <River /> },
  ];
  const title = say(COPY.ballotTitle, lang);
  const body = say(COPY.ballotBody, lang);
  return (
    <article className="rounded-card border border-line bg-card p-4">
      <img src="/poster/booth.jpg" alt="" className="art mb-3 aspect-video w-full rounded-card object-cover" />
      <h2 className="font-serif text-2xl">{title}</h2>
      <p className="mt-2 text-lg leading-relaxed">{body}</p>
      <Listen text={`${title}. ${body}`} lang={lang} />
      <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label={title}>
        {choices.map((choice) => {
          const on = mark === choice.label;
          return (
            <button
              key={choice.id}
              type="button"
              aria-pressed={on}
              onClick={() => onMark(choice.label)}
              className={`flex min-h-28 flex-col items-center justify-center gap-1 rounded-card border-2 text-lg font-bold ${on ? "border-green bg-sage" : "border-line bg-paper"}`}
            >
              {choice.icon}
              {choice.label}
            </button>
          );
        })}
      </div>
      {mark ? (
        <p className="mt-3 text-lg font-bold" role="status">
          {say(COPY.marked, lang)} {mark}. {say(COPY.alone, lang)}
        </p>
      ) : null}
      <button
        type="button"
        className="mt-3 min-h-16 w-full rounded-full bg-green text-xl font-bold text-on-green disabled:opacity-50"
        disabled={!mark}
        onClick={onNext}
      >
        {say(COPY.nextDrop, lang)}
      </button>
    </article>
  );
}

function FingerMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 4.5a5.5 5.5 0 0 0-5.5 5.5V14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 7.5a2.5 2.5 0 0 0-2.5 2.5V16c0 2 1.2 3.2 2.5 3.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M15.2 10.2c0-1.8-1.4-3.2-3.2-3.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16.8 11.5c.4 1.2.5 2.4.2 3.6-.6 2.2-2 3.6-4 4.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function TargetMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="3" fill="currentColor" />
    </svg>
  );
}
function Leaf() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 19C14 19 19 12 19 5 12 6 6 10 5 19z" fill="var(--color-green)" />
      <path d="M8 16c3-3 6-6 9-9" fill="none" stroke="var(--color-on-green)" strokeWidth="1.4" />
    </svg>
  );
}
function Sun() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill="var(--color-sun)" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" stroke="var(--color-sun)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function River() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 9c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" fill="none" stroke="var(--color-sky)" strokeWidth="2" strokeLinecap="round" />
      <path d="M3 15c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" fill="none" stroke="var(--color-sky)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
