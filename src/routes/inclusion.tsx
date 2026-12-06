import { createFileRoute } from "@tanstack/react-router";
import { Listen } from "@/components/blocks";
import { p, say } from "@/content/lang";
import { loadPack } from "@/lib/datasets";
import { t } from "@/content/ui";
import { useA11y } from "@/lib/prefs";

const BOARD = [
  {
    src: "/intro/elder.jpg",
    id: "older",
    title: p("Older people may vote first", "Older people fit vote first", "Ndị okenye nwere ike ịbụ ndị mbụ", "Tsofaffi na iya jefa ƙuri'a da farko", "Àwọn àgbà lè dìbò ní àkọ́kọ́"),
    body: p(
      "An older woman is at the front. Tell an official. Older people, pregnant women, and persons with disability may vote before the rest of the queue. You still need your own card. Your vote stays secret.",
      "Older woman dey front. Tell official. Older people, pregnant woman, and person wey get disability fit vote before the rest of the queue. You still need your own card. Your vote na secret.",
      "Nwanyị okenye nọ n'ihu. Gwa onye ọrụ. Ndị okenye, ụmụ nwanyị dị ime, na ndị nwere nkwarụ nwere ike ịtụ vootu tupu ndị ọzọ n'ahịrị. Ị ka chọrọ kaadị nke gị. Vootu gị bụ nzuzo.",
      "Tsohuwa tana gaba. Gaya wa jami'i. Tsofaffi, mata masu ciki, da mutane masu nakasa na iya jefa ƙuri'a kafin sauran layi. Har yanzu kana buƙatar katinka. Ƙuri'arka sirri ce.",
      "Àgbà obìnrin wà níwájú. Sọ fún òṣìṣẹ́. Àwọn àgbà, aláboyún, àti àwọn tó ní àìlera lè dìbò ṣáájú àwọn tó kù. O ṣì nílò káàdì tìrẹ. Ìbò rẹ jẹ́ àṣírí.",
    ),
  },
  {
    src: "/intro/see.jpg",
    id: "see",
    title: p("If you cannot see well", "If you no see well", "Ọ bụrụ na ị naghị ahụ nke ọma", "Idan ba ka gani sosai ba", "Bí o kò bá ríran dáadáa"),
    body: p(
      "You still vote. A cane or dark glasses does not stop you. Tell an official, and you may go to the front of the queue. You may bring an assistant you choose, someone you trust. The assistant must do only what you say. They must not pick a party for you. They must not tell anyone how you marked the paper. You can also ask a polling official for help. Your vote stays secret. This page is a guide. Confirm on inecnigeria.org.",
      "You still dey vote. Stick or dark glasses no go stop you. Tell official, you fit go front of the queue. You fit carry assistant wey you choose, person wey you trust. The assistant must do only wetin you talk. Dem no suppose pick party for you. Dem no suppose tell anybody how you mark the paper. You fit also ask polling official for help. Your vote na secret. This page na guide. Confirm for inecnigeria.org.",
      "Ị ka na-atụ vootu. Mkpanaka ma ọ bụ ugegbe anya ojii anaghị egbochi gị. Gwa onye ọrụ, ị nwere ike ịbụ onye mbụ n'ahịrị. Ị nwere ike iweta onye enyemaka ị họọrọ, onye ị tụkwasịrị obi. Onye enyemaka ga-eme naanị ihe i kwuru. Ha agaghị ahọrọ otu maka gị. Ha agaghị agwa mmadụ otú i siri kaa akwụkwọ. Ị nwere ike ịrịọ onye ọrụaka. Vootu gị bụ nzuzo. Ibe a bụ nduzi. Kwenye na inecnigeria.org.",
      "Har yanzu kana jefa ƙuri'a. Sanda ko gilashin ido ba zai hana ka ba. Gaya wa jami'i, za ka iya zuwa gaban layi. Kana iya kawo mataimaki da ka zaɓa, wanda ka amince. Mataimakin zai yi ne kawai abin da ka faɗa. Kada ya zaɓi ƙungiya maka. Kada ya gaya wa kowa yadda ka yi alama. Kana iya tambayar jami'in zaɓe. Ƙuri'arka sirri ce. Wannan shafi jagora ce. Tabbatar a inecnigeria.org.",
      "O ṣì ń dìbò. Ọ̀pá tàbí gílásì dúdú kò dí ọ lọ́nà. Sọ fún òṣìṣẹ́, o sì lè lọ sí iwájú ìlà. O lè mú olùrànlọ́wọ́ tí o yàn, ẹni tí o gbẹ́kẹ̀lé. Olùrànlọ́wọ́ gbọ́dọ̀ ṣe ohun tí o sọ nìkan. Wọn kò gbọdọ̀ yan ẹgbẹ́ fún ọ. Wọn kò gbọdọ̀ sọ fún ẹnikẹ́ni bí o ṣe ṣàmì. O tún lè béèrè ìrànlọ́wọ́ lọ́wọ́ òṣìṣẹ́. Ìbò rẹ jẹ́ àṣírí. Ojú ìwé yìí jẹ́ ìtọ́sọ́nà. Jẹ́rìísí lórí inecnigeria.org.",
    ),
  },
  {
    src: "/intro/noread.jpg",
    id: "read",
    title: p("If you cannot read or write", "If you no fit read or write", "Ọ bụrụ na ị naghị agụ ma ọ bụ dee", "Idan ba ka iya karatu ko rubutu ba", "Bí o kò bá lè kàwé tàbí kọ̀wé"),
    body: p(
      "You still vote. You do not have to read the words on this page. Look at the pictures and press Listen. On election day the ballot uses party symbols. You mark the symbol you choose, in private. If you want help, bring an assistant you choose. They must follow your words. They must not choose for you, and they must not tell anyone your mark. Tell an official if you want to go first. Confirm on inecnigeria.org.",
      "You still dey vote. You no must read the words for this page. Look the pictures and press Listen. For election day the ballot dey use party symbols. You go mark the symbol wey you choose, for private. If you want help, carry assistant wey you choose. Dem must follow your words. Dem no suppose choose for you, and dem no suppose tell anybody your mark. Tell official if you want go first. Confirm for inecnigeria.org.",
      "Ị ka na-atụ vootu. Ị gaghị agụ okwu ndị dị na ibe a. Lee foto ma pịa Gee nti. N'ụbọchị ntuliaka, akwụkwọ vootu na-eji ihe nnọchianya otu. Ị na-aka ihe nnọchianya ị họọrọ, n'ime ime. Ọ bụrụ na ị chọrọ enyemaka, weta onye ị họọrọ. Ha ga-agbaso okwu gị. Ha agaghị ahọrọ maka gị, ha agaghịkwa agwa mmadụ akara gị. Gwa onye ọrụ ma ị chọrọ ịbụ onye mbụ. Kwenye na inecnigeria.org.",
      "Har yanzu kana jefa ƙuri'a. Ba dole ba ne ka karanta kalmomin wannan shafi. Duba hotuna ka danna Saurara. A ranar zaɓe takardar tana amfani da alamomin ƙungiya. Ka yi alama a alamar da ka zaɓa, a asirce. Idan kana son taimako, kawo mataimaki da ka zaɓa. Su bi maganarka. Kada su zaɓa maka, kuma kada su gaya wa kowa alamar ka. Gaya wa jami'i idan kana son zuwa gaba. Tabbatar a inecnigeria.org.",
      "O ṣì ń dìbò. Kò pọn dandan kí o ka àwọn ọ̀rọ̀ lórí ojú ìwé yìí. Wo àwọn àwòrán, tẹ Gbọ́. Lọ́jọ́ ìdìbò, ìwé ń lo àwọn àmì ẹgbẹ́. O ṣàmì sí àmì tí o yàn, ní ìkọ̀kọ̀. Bí o bá fẹ́ ìrànlọ́wọ́, mú olùrànlọ́wọ́ tí o yàn. Wọ́n gbọ́dọ̀ tẹ̀lé ọ̀rọ̀ rẹ. Wọn kò gbọdọ̀ yan fún ọ, wọn kò sì gbọdọ̀ sọ àmì rẹ fún ẹnikẹ́ni. Sọ fún òṣìṣẹ́ bí o bá fẹ́ lọ sí iwájú. Jẹ́rìísí lórí inecnigeria.org.",
    ),
  },
  {
    src: "/intro/wheel.jpg",
    id: "walk",
    title: p("If walking or marking is hard", "If walk or mark dey hard", "Ọ bụrụ na ije ije ma ọ bụ ịkaa siri ike", "Idan tafiya ko yin alama ya yi wuya", "Bí rírìn tàbí títẹ̀ bá ṣòro"),
    body: p(
      "A wheelchair, a missing limb, or another disability does not stop your vote. Tell an official. You may go first. Ask for a clear path to the table and the box, with no step in the way. If you cannot hold the paper or press your thumb yourself, bring an assistant you choose. They mark only the symbol you name. They do not choose for you. They do not stand over you to watch, and they do not tell anyone. Your vote stays secret. Confirm on inecnigeria.org.",
      "Wheelchair, missing hand or leg, or another disability no go stop your vote. Tell official. You fit go first. Ask for clear path to the table and the box, no step for road. If you no fit hold the paper or press your thumb yourself, carry assistant wey you choose. Dem go mark only the symbol wey you call. Dem no go choose for you. Dem no go stand over you to watch, and dem no go tell anybody. Your vote na secret. Confirm for inecnigeria.org.",
      "Oche njem, aka ma ọ bụ ụkwụ na-efu, ma ọ bụ nkwarụ ọzọ anaghị egbochi vootu gị. Gwa onye ọrụ. Ị nwere ike ịbụ onye mbụ. Rịọ ụzọ doro anya ruo tebụl na igbe, na-enweghị nzọụkwụ na-egbochi. Ọ bụrụ na ị nweghị ike ijide akwụkwọ ma ọ bụ pịa mkpịsị aka gị n'onwe gị, weta onye enyemaka ị họọrọ. Ha na-aka naanị ihe nnọchianya i kpọrọ. Ha anaghị ahọrọ maka gị. Ha anaghị eguzo n'elu gị ile, ha anaghịkwa agwa mmadụ. Vootu gị bụ nzuzo. Kwenye na inecnigeria.org.",
      "Keken guragu, rashin hannu ko ƙafa, ko wata nakasa ba zai hana ƙuri'arka ba. Gaya wa jami'i. Za ka iya zuwa gaba. Nemi hanyar da ta bayyana zuwa tebur da akwati, babu mataki a hanya. Idan ba za ka iya riƙe takarda ko danna yatsarka da kanka ba, kawo mataimaki da ka zaɓa. Su yi alama ne kawai a alamar da ka faɗa. Kada su zaɓa maka. Kada su tsaya a kanka su kalla, kuma kada su gaya wa kowa. Ƙuri'arka sirri ce. Tabbatar a inecnigeria.org.",
      "Kẹ̀kẹ́ ìrìnà, ọwọ́ tàbí ẹsẹ̀ tí kò sí, tàbí àìlera mìíràn kò dí ìbò rẹ lọ́nà. Sọ fún òṣìṣẹ́. O lè lọ sí iwájú. Béèrè ọ̀nà tó ṣí sílẹ̀ sí tábìlì àti àpótí, láìsí ìgbésẹ̀ ní ọ̀nà. Bí o kò bá lè di ìwé mú tàbí tẹ ìka rẹ fúnra rẹ, mú olùrànlọ́wọ́ tí o yàn. Wọ́n ṣàmì sí àmì tí o sọ nìkan. Wọn kò yan fún ọ. Wọn kò dúró lórí rẹ láti wò ó, wọn kò sì sọ fún ẹnikẹ́ni. Ìbò rẹ jẹ́ àṣírí. Jẹ́rìísí lórí inecnigeria.org.",
    ),
  },
] as const;

export const Route = createFileRoute("/inclusion")({
  head: () => ({ meta: [{ title: "Extra support | VoteVoice Nigeria" }] }),
  component: InclusionPage,
});

function InclusionPage() {
  const [prefs] = useA11y();
  const lang = prefs.lang;
  const access = loadPack().access;
  const barriers = new Map<string, number>();
  for (const row of access) barriers.set(row.main_barrier, (barriers.get(row.main_barrier) ?? 0) + 1);
  const top = [...barriers.entries()].filter(([, count]) => count >= 5).sort((a, b) => b[1] - a[1]);
  const first = say(
    p(
      "They may vote first. Older people, pregnant women, and persons with disability. Tell an official. Confirm on inecnigeria.org.",
      "Dem fit vote first. Older people, pregnant woman, and person wey get disability. Tell official. Confirm for inecnigeria.org.",
      "Ha nwere ike ịtụ vootu nke mbụ. Ndị okenye, ụmụ nwanyị dị ime, na ndị nwere nkwarụ. Gwa onye ọrụ. Kwenye na inecnigeria.org.",
      "Za su iya jefa ƙuri'a da farko. Tsofaffi, mata masu juna biyu, da mutane masu nakasa. Gaya wa jami'i. Tabbatar a inecnigeria.org.",
      "Wọ́n lè dìbò ní àkọ́kọ́. Àwọn àgbà, aláboyún, àti àwọn tó ní àìlera. Sọ fún òṣìṣẹ́. Jẹ́rìísí lórí inecnigeria.org.",
    ),
    lang,
  );
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">{say(p("Extra support", "Extra support", "Nkwado ọzọ", "Ƙarin taimako", "Ìrànlọ́wọ́ síwájú"), lang)}</h1>
      <p className="text-lg font-bold leading-snug" data-read>
        {first}
      </p>
      <Listen text={first} lang={lang} clip="older" />
      <div className="card-grid">
      {BOARD.map((item) => {
        const title = say(item.title, lang);
        const body = say(item.body, lang);
        return (
          <article id={item.id} key={item.src} className="scroll-mt-4 rounded-card border border-line bg-card p-4">
            <img src={item.src} alt="" className="art h-52 w-full rounded-card object-cover" />
            <h2 className="mt-3 font-serif text-2xl">{title}</h2>
            <p className="mt-2 text-lg leading-relaxed">{body}</p>
            <Listen text={`${title}. ${body}`} lang={lang} clip={item.id} />
          </article>
        );
      })}
      </div>
      <article className="rounded-card border border-line bg-card p-4">
        <h2 className="font-serif text-xl">What the starter survey says</h2>
        <p className="mt-2 text-sm text-muted">{t(lang, "demoData")}. {t(lang, "gapNote")}</p>
        <ul className="mt-3 flex flex-col gap-2">
          {top.map(([name, count]) => (
            <li key={name} className="flex items-center justify-between gap-3 text-sm">
              <span>{name.replaceAll("_", " ")}</span>
              <span className="font-semibold">{count}</span>
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}