import { scoreQuestion } from "@/lib/match";
import { looksPolitical } from "@/lib/guard";
import { p, say, type Lang, type Pack } from "@/content/lang";
import { pickIntent } from "@/content/ask-intents";
import {
  CONFIRM_2027,
  GOV_LINE,
  LGA_LINE,
  PRES_DATE,
  PRES_LABEL,
  REGISTER_LINE,
  WARD_LINE,
} from "@/content/election-2027";

export type Fact = {
  id: string;
  topic: string;
  date: string;
  title: Pack;
  body: Pack;
  /** Extra questions this fact should catch, including the starter FAQ lines. */
  asks: Pack[];
};

const DATE = "2026-11-23";

export const FACTS: Fact[] = [
  {
    id: "reg-who",
    topic: "registration",
    date: DATE,
    title: p(
      "Who can register",
      "Who fit register",
      "Onye nwere ike idebanye aha",
      "Wa zai iya yin rajista",
      "Ẹni tó lè forúkọsílẹ̀",
    ),
    body: p(
      "You can register to vote if you are a Nigerian citizen and you are at least 18. Registration is free. Do not pay anyone.",
      "You fit register to vote if you be Nigerian and you don reach 18 years. E free. No pay anybody.",
      "Ị nwere ike idebanye aha ịtụ vootu ma ị bụ onye Naijiria ma ị gafechaa afọ iri na asatọ. Ọ bụ n'efu. E nye onye ọ bụla ego.",
      "Za ka iya yin rajista idan kai ɗan Najeriya ne kuma ka kai shekara 18. Kyauta ce. Kada ka biya kowa.",
      "O lè forúkọsílẹ̀ láti dìbò tí o bá jẹ́ ọmọ Naijiria tí o sì ti pé ọmọ ọdún 18. Ọ̀fẹ́ ni. Má sanwó fún ẹnikẹ́ni.",
    ),
    asks: [
      p(
        "Can I register to vote?",
        "I fit register to vote?",
        "Enwere m ike idebanye aha?",
        "Zan iya yin rajista?",
        "Ṣé mo lè forúkọsílẹ̀?",
      ),
    ],
  },
  {
    id: "reg-where",
    topic: "registration",
    date: DATE,
    title: p(
      "Where to register",
      "Where you go register",
      "Ebe a na-edebanye aha",
      "Inda ake yin rajista",
      "Ibùdó ìforúkọsílẹ̀",
    ),
    body: p(
      "Register only at a centre announced on the public website inecnigeria.org. Ignore anyone who asks you to pay to be added. This app cannot look you up on any register.",
      "Register only for centre wey dem announce for public website inecnigeria.org. If person talk say you go pay make dem add you, no gree. This app no fit check your name for any register.",
      "Debanye aha naanị n'ebe e kwupụtara na weebụsaịtị ọha inecnigeria.org. Ọ bụrụ na mmadụ sị gị kwụọ ụgwọ, ajụla. Ngwa a enweghị ike ịchọ aha gị n'akwụkwọ ndebanye ọ bụla.",
      "Ka yi rajista ne kawai a wajen da aka sanar a shafin yanar gizo na jama'a inecnigeria.org. Idan wani ya ce ka biya, ka ƙi. Wannan manhaja ba za ta iya duba sunanka a wani rejista ba.",
      "Forúkọsílẹ̀ ní ibi tí wọ́n kéde lórí ojú òpó ìtàkùn gbogboògbò inecnigeria.org nìkan. Bí ẹnìkan bá ní kí o sanwó, má gbà. Ohun èlò yìí kò lè wá orúkọ rẹ nínú àkọsílẹ̀ kankan.",
    ),
    asks: [
      p(
        "Where do I register?",
        "Where I go register?",
        "Ebee ka m ga-edebanye aha?",
        "Ina zan yi rajista?",
        "Níbo ni mo ti lè forúkọsílẹ̀?",
      ),
    ],
  },
  {
    id: "reg-bring",
    topic: "registration",
    date: DATE,
    title: p(
      "What to bring to register",
      "Wetin you go carry go register",
      "Ihe ị ga-eji debanye aha",
      "Abin da za ka kai don rajista",
      "Ohun tí o ó mú lọ láti forúkọsílẹ̀",
    ),
    body: p(
      "Take a document that shows who you are. Public guidance has included a birth certificate, a Nigerian passport, a national identification document, or a driver's licence. The list can change, so confirm it on inecnigeria.org before you go.",
      "Carry paper wey show who you be. Public guidance don talk about birth certificate, Nigerian passport, national ID, or driver licence. The list fit change, so confirm am for inecnigeria.org before you go.",
      "Were akwụkwọ na-egosi onye ị bụ. Nduzi ọha agụnyela akwụkwọ ọmụmụ, paspọtụ Naijiria, njirimara obodo, ma ọ bụ ikikere ịnya ụgbọala. Ndepụta ahụ nwere ike ịgbanwe, yabụ lelee na inecnigeria.org tupu ị gaa.",
      "Ka dauki takarda da ke nuna kai ne. Jagorar jama'a ta hada da takardar haihuwa, fasfo na Najeriya, katin shaida na kasa, ko lasisin tuƙi. Jerin na iya canzawa, don haka ka tabbatar a inecnigeria.org kafin ka tafi.",
      "Mú ìwé tó fi ẹni rẹ hàn. Ìtọ́nisọ́nà ìgboro ti mẹ́nùba ìwé ìbí, páásípọ̀tù Naijiria, ìdánimọ̀ orílẹ̀-èdè, tàbí ìwé àṣẹ ọkọ̀. Àkójọ náà lè yí padà, jẹ́rìísí lórí inecnigeria.org kí o tó lọ.",
    ),
    asks: [
      p(
        "What documents do I need to register?",
        "Wetin I go carry to register?",
        "Kedu akwụkwọ ndị m chọrọ iji debanye aha?",
        "Wadanne takardu nake buƙata don yin rajista?",
        "Àwọn ákọsílẹ̀ wo ni mo nílò láti forúkọsílẹ̀?",
      ),
    ],
  },
  {
    id: "pvc-collect",
    topic: "pvc",
    date: DATE,
    title: p(
      "How to collect your card",
      "How you go collect your PVC",
      "Ka esi nweta kaadị gị",
      "Yadda ake karɓar katin PVC",
      "Bí o ṣe lè gba káàdì rẹ",
    ),
    body: p(
      "You collect your permanent voter card yourself, in person, when collection is announced. Take your slip and an identification document. The card is free. Never buy one.",
      "Na you go collect your PVC yourself, for your body, when dem announce collection. Carry your slip and ID. The card free. No buy am from anybody.",
      "Ị na-anata kaadị vootu gị n'onwe gị, n'ihu, mgbe e kwupụtara nnakọta. Were slip gị na akwụkwọ njirimara. Kaadị ahụ bụ n'efu. Azụla ya.",
      "Kai da kanka zaka karɓi katinka na PVC, kai tsaye, idan an sanar da karɓa. Ka dauki siliɓinka da shaida. Katin kyauta ne. Kada ka saya.",
      "Ìwọ fúnra rẹ ni o ó gba káàdì ìdìbò rẹ, lójúkojú, nígbà tí wọ́n bá kéde gbígba. Mú ìwé ìforúkọsílẹ̀ àti ìdánimọ̀. Káàdì náà jẹ́ ọ̀fẹ́. Má rà á.",
    ),
    asks: [
      p(
        "How do I collect my PVC?",
        "How I go take my PVC?",
        "Kedu ka m ga-esi nweta PVC m?",
        "Ta ya zan karɓi PVC na?",
        "Báwo ni mo ṣe lè gba PVC mi?",
      ),
    ],
  },
  {
    id: "pvc-lost",
    topic: "pvc",
    date: DATE,
    title: p(
      "Lost or damaged card",
      "If your PVC loss or spoil",
      "Kaadị furu efu ma ọ bụ mebie",
      "Idan PVC ya ɓace ko ya lalace",
      "Tí PVC bá sọnù tàbí bàjẹ́",
    ),
    body: p(
      "If your card is lost or damaged, go to the office that covers where you registered and ask about a replacement. A photo or a photocopy is not the same as the card. Do not pay a stranger who promises a new one.",
      "If your PVC loss or spoil, go the office wey cover where you register and ask how dem fit replace am. Photo or photocopy no be the card. No pay stranger wey promise you new one.",
      "Ọ bụrụ na kaadị gị furu efu ma ọ bụ mebie, gaa n'ụlọ ọrụ na-ekpuchi ebe i debanyere aha jụọ maka nnochite. Foto ma ọ bụ fotokopi abụghị kaadị ahụ. Akwụla onye ọbịa ụgwọ.",
      "Idan katinka ya ɓace ko ya lalace, je ofishin da ke kula da inda ka yi rajista ka tambayi musanya. Hoto ko kwafin ba katin ba ne. Kada ka biya wani baƙo.",
      "Tí káàdì rẹ bá sọnù tàbí bàjẹ́, lọ sí ọ́fíìsì tó bo ibi tí o ti forúkọsílẹ̀ kí o sì béèrè ìrọ́pò. Àwòrán tàbí ẹ̀dà kì í ṣe káàdì náà. Má sanwó fún àlejò.",
    ),
    asks: [
      p(
        "What if my PVC is lost or damaged? Can I vote if I lost my PVC?",
        "Wetin I go do if my PVC loss? I fit vote if I lose my PVC?",
        "Gịnị ma PVC m furu efu?",
        "Menene zan yi idan PVC ya ɓace?",
        "Kí ni mo ó ṣe tí PVC mi bá sọnù?",
      ),
    ],
  },
  {
    id: "pvc-vote",
    topic: "voting_day",
    date: DATE,
    title: p(
      "Voting without a card",
      "Vote without PVC",
      "Ịtụ vootu na-enweghị kaadị",
      "Yin zaɓe ba tare da PVC ba",
      "Dídìbò láìsí káàdì",
    ),
    body: p(
      "On election day you vote with your own card, at the polling unit printed on it. Do not trust a message that says a photo of the card is enough. Confirm on inecnigeria.org.",
      "For election day, you go vote with your own PVC, for the polling unit wey dem write on top am. No believe message wey talk say photo of the card dey enough. Confirm for inecnigeria.org.",
      "N'ụbọchị vootu, i ji kaadị nke gị tụọ vootu, n'ebe e dere na ya. Ekwela ozi na-ekwu na foto kaadị zuru oke. Kwenye na inecnigeria.org.",
      "A ranar zaɓe kana zaɓe da katinka, a wurin da aka rubuta a katin. Kada ka gaskata saƙo da ya ce hoton katin ya isa. Ka tabbatar a inecnigeria.org.",
      "Ní ọjọ́ ìdìbò, o ó dìbò pẹ̀lú káàdì tìrẹ, ní ibùdó tí wọ́n kọ sórí rẹ̀. Má gba ìròyìn pé àwòrán káàdì tó. Jẹ́rìísí lórí inecnigeria.org.",
    ),
    asks: [
      p(
        "Can I vote without a PVC?",
        "I fit vote if I no get PVC?",
        "M nwere ike ịtụ vootu na-enweghị PVC?",
        "Zan iya yin zaɓe ba tare da PVC ba?",
        "Ṣé mo lè dìbò láìsí PVC?",
      ),
    ],
  },
  {
    id: "unit",
    topic: "voting_day",
    date: DATE,
    title: p(
      "Find your polling unit",
      "How you go find your polling unit",
      "Chọta ebe ị ga-atụ vootu",
      "Gano wurin zaɓenka",
      "Wá ibùdó ìdìbò rẹ",
    ),
    body: p(
      "Your polling unit is the one where you are registered. It is written on your card. You cannot pick another unit on election day because the queue looks shorter. The practice lookup in this app uses fictional unit codes only. It is not your real unit.",
      "Your polling unit na where you register. E dey written for your PVC. You no fit choose another unit for election day because the queue short. The practice lookup for this app na fake unit code. E no be your real unit.",
      "Ebe ị na-atụ vootu bụ ebe i debanyere aha. E dere ya na kaadị gị. Ị nweghị ike ịhọrọ ebe ọzọ n'ụbọchị vootu n'ihi na ahịrị dị mkpụmkpụ. Nchọgharị omume n'ime ngwa a bụ koodu echiche. Ọ bụghị ebe gị n'ezie.",
      "Wurin zaɓenka shi ne inda ka yi rajista. An rubuta shi a kan katin. Ba za ka iya zaɓar wani wuri ba a ranar zaɓe saboda layi ya yi ƙanƙanta. Binciken aiki a wannan manhaja kawai lambobi ƙirƙira ne. Ba wurinka na gaske ba ne.",
      "Ibùdó ìdìbò rẹ ni ibi tí o ti forúkọsílẹ̀. Wọ́n kọ ọ́ sórí káàdì rẹ. O kò lè yan ibùdó mìíràn ní ọjọ́ ìdìbò nítorí pé ìlà kúkúrú. Àwárí ìdánwò nínú ohun èlò yìí jẹ́ àmì ẹ̀dá. Kì í ṣe ibùdó rẹ gangan.",
    ),
    asks: [
      p(
        "How do I find my polling unit?",
        "How I go find my polling unit?",
        "Kedu ka m ga-esi chọta ebe m ga-atụ vootu?",
        "Ta ya zan gano wurin zaɓena?",
        "Báwo ni mo ṣe lè mọ ibùdó ìdìbò mi?",
      ),
    ],
  },
  {
    id: "hours",
    topic: "voting_day",
    date: DATE,
    title: p(
      "Opening and closing time",
      "Wetin time dem dey open and close",
      "Oge mmeghe na mmechi",
      "Lokacin buɗewa da rufewa",
      "Àkókò ṣíṣí àti títì",
    ),
    body: p(
      "For recent general elections, public guidance said units open at 8:30 in the morning and close at 2:30 in the afternoon. If you are already in the queue at closing time, you should still be attended to. Confirm the timetable for your election on inecnigeria.org.",
      "For recent general election, public guidance talk say unit dey open 8:30 morning and close 2:30 afternoon. If you don dey for queue before closing time, dem suppose still attend to you. Confirm the time for your own election for inecnigeria.org.",
      "Maka ntuliaka izugbe ndị na-adịbeghị anya, nduzi ọha kwuru na ebe na-emeghe n'elekere asatọ na ọkara nke ụtụtụ ma mechie n'elekere abụọ na ọkara nke ehihie. Ọ bụrụ na ị nọlarị n'ahịrị n'oge mmechi, a ga-elekọta gị. Kwenye usoro oge na inecnigeria.org.",
      "A zaɓukan baya-bayan nan, jagorar jama'a ta ce wurare suna buɗewa da ƙarfe 8:30 na safe kuma suna rufewa da ƙarfe 2:30 na rana. Idan ka riga ka ke cikin layi a lokacin rufewa, ya kamata a kula da kai. Ka tabbatar da jadawalin zaɓenka a inecnigeria.org.",
      "Fún àwọn ìdìbò gbogbogbò àìpẹ́, ìtọ́nisọ́nà ìgboro sọ pé ibùdó ń ṣí ní 8:30 àárọ̀, tí wọ́n sì ń ti ní 2:30 ọ̀sán. Tí o bá ti wà lórí ìlà nígbà títì, ó yẹ kí wọ́n tọ́jú rẹ. Jẹ́rìísí àkókò ìdìbò rẹ lórí inecnigeria.org.",
    ),
    asks: [
      p(
        "What time do polling units open and close? What if I am in the queue when polls close?",
        "Wetin be the time wey polling unit dey open and close?",
        "Kedu oge ebe a na-atụ vootu na-emeghe?",
        "Karfe nawa ake buɗe wuraren zaɓe?",
        "Akoko wo ni ibùdó ìdìbò ń ṣí?",
      ),
    ],
  },
  {
    id: "steps",
    topic: "voting_day",
    date: DATE,
    title: p(
      "What to do on election day",
      "Wetin you go do for election day",
      "Ihe ị ga-eme n'ụbọchị vootu",
      "Abin da za ka yi a ranar zaɓe",
      "Ohun tí o ó ṣe ní ọjọ́ ìdìbò",
    ),
    body: p(
      "Go to your own polling unit. Join the queue. An official accredits you with the BVAS device, using your fingerprint or your face. You receive one ballot. In a private space you mark it with your thumb, fold it, and put it in the box. You may stay to watch the count. A sheet is posted at the unit. Bring your card, and arrive with water if the day is hot. Do not bring a campaign cloth.",
      "Go your own polling unit. Join queue. Official go accredit you with BVAS, with your finger or your face. You go collect one ballot. For private place you go thumbprint, fold am, put am for box. You fit stay make you see how dem count. Dem go post the sheet for the unit. Carry your PVC. If the day hot, carry water. No wear campaign cloth.",
      "Gaa n'ebe nke gị. Banye n'ahịrị. Onye ọrụ na-ekwado gị na ngwaọrụ BVAS, site n'mkpịsị aka ma ọ bụ ihu gị. Ị na-enweta otu mpempe vootu. N'ebe nzuzo, i ji mkpịsị aka gị kaa ya, pịa ya, tinye ya n'igbe. Ị nwere ike ịnọ ka ị hụ ọnụọgụgụ. A na-etinye mpempe n'ebe ahụ. Were kaadị gị. Ọ bụrụ na ụbọchị dị ọkụ, were mmiri.",
      "Je wurinka. Shiga layi. Jami'ai zai yi maka rajista da na'urar BVAS, da yatsa ko fuska. Za ka karɓi ɗaya takardar zaɓe. A wuri mai ɓoye za ka yi alamar yatsa, ka naɗe, ka saka a cikin akwati. Kana iya zama ka kalli ƙidaya. Za a maƙala takarda a wurin. Ka kawo katinka. Idan rana ta yi zafi, ka kawo ruwa.",
      "Lọ sí ibùdó tìrẹ. Dúró sí ìlà. Òṣìṣẹ́ yóò fi ẹ̀rọ BVAS jẹ́rìísí ọ, pẹ̀lú ìka tàbí ojú. Wọ́n á fún ọ ní ìwé ìdìbò kan. Ní ibi àṣírí, o ó fi ìka ọwọ́ tẹ̀ ẹ́, ka o sì pò ó, kí o sì jù ú sínú àpótí. O lè dúró láti wo kíka. Wọ́n á gbé ìwé síta ní ibùdó. Mú káàdì rẹ. Tí ọjọ́ bá gbóná, mú omi.",
    ),
    asks: [
      p(
        "What do I bring on election day? What are the steps to vote?",
        "Wetin I go carry for election day?",
        "Kedu ihe m ga-eji bịa n'ụbọchị vootu?",
        "Me zan kai a ranar zaɓe?",
        "Kí ni kí n mú ní ọjọ́ ìdìbò?",
      ),
    ],
  },
  {
    id: "bvas",
    topic: "technology",
    date: DATE,
    title: p(
      "If the device is slow",
      "If BVAS slow",
      "Ọ bụrụ na ngwaọrụ ji nwayọọ",
      "Idan na'urar ta rage",
      "Tí ẹ̀rọ bá lọ́ra",
    ),
    body: p(
      "If accreditation is slow, wait at your unit for the officials. Do not leave because a broadcast says every device in the country has failed. That message is a common rumour. This app does not connect to any device or any electoral system.",
      "If accreditation slow, wait for your unit make official talk. No comot because broadcast talk say every device for the country don fail. That kind message na common rumour. This app no connect to any device or any electoral system.",
      "Ọ bụrụ na nkwado ji nwayọọ, chere n'ebe gị ka ndị ọrụ kwuo. Apụla n'ihi na ozi kwuru na ngwaọrụ niile n'obodo dara. Ozi dị otú ahụ bụ asịrị a na-ahụkarị. Ngwa a anaghị ejikọ na ngwaọrụ ọ bụla.",
      "Idan rajista ya rage, ka jira a wurinka har jami'ai suka yi magana. Kada ka tafi saboda wata sanarwa ta ce duk na'urori sun lalace. Irin wannan saƙo jita-jita ne. Wannan manhaja ba ta haɗu da wata na'ura ko tsarin zaɓe ba.",
      "Tí ìjẹ́rìísí bá lọ́ra, dúró ní ibùdó rẹ títí òṣìṣẹ́ yóò fi sọ̀rọ̀. Má kúrò nítorí ìkéde tó ní pé gbogbo ẹ̀rọ orílẹ̀-èdè ti bàjẹ́. Irú ìròyìn bẹ́ẹ̀ jẹ́ àròsọ tó wọ́pọ̀. Ohun èlò yìí kò darapọ̀ mọ́ ẹ̀rọ kankan.",
    ),
    asks: [
      p(
        "What if BVAS is not working?",
        "Wetin I go do if BVAS no work?",
        "Gịnị ma BVAS anaghị arụ ọrụ?",
        "Menene zan yi idan BVAS baya aiki?",
        "Kí ni mo ó ṣe tí BVAS kò bá ṣiṣẹ́?",
      ),
    ],
  },
  {
    id: "secret",
    topic: "rights",
    date: DATE,
    title: p(
      "Your vote is secret",
      "Your vote na secret",
      "Vootu gị bụ ihe nzuzo",
      "Zaɓenka sirri ne",
      "Ìdìbò rẹ jẹ́ àṣírí",
    ),
    body: p(
      "Your vote is secret. Mark the ballot where other people cannot see it. Do not show it. Do not photograph the marked ballot. Nobody is allowed to stand over you while you mark it.",
      "Your vote na secret. Thumbprint where person no go see. No show am. No snap the ballot wey you don mark. Nobody suppose stand for your head when you dey mark am.",
      "Vootu gị bụ nzuzo. Kaa ya ebe ndị ọzọ na-enweghị ike ịhụ. E gosila ya. E seela foto vootu e kara. Ọ dịghị onye kwesịrị iguzo n'elu gị mgbe ị na-aka ya.",
      "Zaɓenka sirri ne. Ka yi alama inda wasu ba za su gani ba. Kada ka nuna shi. Kada ka dauki hoton takardar da ka riga ka yi wa alama. Ba wanda ya kamata ya tsaya a kanka ba.",
      "Ìdìbò rẹ jẹ́ àṣírí. Tẹ̀ ẹ́ níbi tí àwọn ẹlòmíràn kò lè rí i. Má fihàn án. Má ya àwòrán ìwé tí o ti tẹ̀. Kò yẹ kí ẹnikẹ́ni dúró lórí rẹ nígbà tí o ń tẹ̀ ẹ́.",
    ),
    asks: [
      p(
        "Is my vote secret? Can I take a photo of my ballot?",
        "Na secret my vote be? I fit snap my ballot?",
        "Vootu m ọ bụ nzuzo?",
        "Shin zaɓina sirri ne?",
        "Ṣé ìdìbò mi jẹ́ àṣírí?",
      ),
    ],
  },
  {
    id: "force",
    topic: "rights",
    date: DATE,
    title: p(
      "Nobody can force you",
      "Nobody fit force you",
      "Ọ dịghị onye ga-amanye gị",
      "Babu wanda zai tilasta maka",
      "Kò sí ẹni tó lè fi ipá mú ọ",
    ),
    body: p(
      "Nobody can force you to vote a certain way. Selling your vote is an offence. If someone offers money, a gift, or a threat, you can refuse. You can tell the officials. Do not put yourself in danger to argue.",
      "Nobody fit force you to vote one kind way. To sell your vote na offence. If person offer you money, gift, or threat, you fit refuse. You fit tell the officials. No put yourself for danger make you argue.",
      "Ọ dịghị onye nwere ike ịmanye gị ịtụ vootu otu ụzọ. Ịre vootu gị bụ mpụ. Ọ bụrụ na mmadụ nyere gị ego, onyinye, ma ọ bụ iyi egwu, ị nwere ike ịjụ. Ị nwere ike ịgwa ndị ọrụ. Etinyela onwe gị n'ihe ize ndụ.",
      "Babu wanda zai tilasta maka ka ka zaɓi ta wata hanya. Sayar da zaɓe laifi ne. Idan wani ya ba ka kuɗi, kyauta, ko barazana, kana iya ƙin yarda. Kana iya faɗa wa jami'ai. Kada ka saka kanka cikin haɗari.",
      "Kò sí ẹni tó lè fi ipá mú ọ láti dìbò ní ọ̀nà kan. Títà ìdìbò rẹ jẹ́ ẹ̀ṣẹ̀. Tí ẹnìkan bá pèsè owó, ẹ̀bùn, tàbí ìdẹ́rùba, o lè kọ̀. O lè sọ fún àwọn òṣìṣẹ́. Má fi ara rẹ sinú ewu.",
    ),
    asks: [
      p(
        "Can someone force me to vote? Is it legal to sell my vote?",
        "Person fit force me vote? I fit sell my vote?",
        "Mmadụ nwere ike ịmanye m?",
        "Wani zai iya tilasta mini?",
        "Ṣé ẹnìkan lè fi ipá mú mi?",
      ),
    ],
  },
  {
    id: "assist",
    topic: "accessibility",
    date: DATE,
    title: p(
      "Help to mark the ballot",
      "Person wey fit help you vote",
      "Enyemaka ịkaa vootu",
      "Taimako wajen yin alama",
      "Ìrànlọ́wọ́ láti tẹ ìwé ìdìbò",
    ),
    body: p(
      "If you cannot see, read, or physically mark the ballot, you may bring an assistant you choose. They must follow your instruction. They must not choose for you. You can also ask an official for help. Priority in the queue is for persons with disability, older people, and pregnant women. Tell an official.",
      "If you no fit see, read, or mark the ballot, you fit carry assistant wey you choose. The person must follow wetin you talk. Dem no suppose choose for you. You fit also ask official. People wey get disability, older people, and pregnant women suppose get priority for queue. Tell official.",
      "Ọ bụrụ na ị naghị ahụ, gụọ, ma ọ bụ kaa vootu, ị nwere ike iweta onye enyemaka ị họọrọ. Ha ga-agbaso ntụziaka gị. Ha agaghị ahọrọ maka gị. Ị nwere ike ịrịọ onye ọrụ. Ndị nwere nkwarụ, ndị okenye, na ụmụ nwanyị dị ime kwesịrị ịbụ ndị mbụ n'ahịrị.",
      "Idan ba ka iya gani, karatu, ko yin alama ba, kana iya kawo mataimaki da ka zaɓa. Su bi umarninka. Kada su zaɓa maka. Kana iya tambayar jami'i. Mutane masu nakasa, manya, da mata masu ciki su sami fifiko a layi.",
      "Tí o kò bá lè ríran, kàwé, tàbí tẹ ìwé, o lè mú olùrànlọ́wọ́ tí o yàn. Wọ́n gbọ́dọ̀ tẹ̀lé àṣẹ rẹ. Wọn kò gbọdọ̀ yan fún ọ. O tún lè béèrè lọ́wọ́ òṣìṣẹ́. Àwọn tó ní àìlera, àgbà, àti aláboní yẹ kí wọ́n gba ààyè kíákíá lórí ìlà.",
    ),
    asks: [
      p(
        "Can someone assist me to vote if I cannot see or read? What support exists for voters with disabilities?",
        "Person fit help me vote if I no fit see or read?",
        "Mmadụ nwere ike inyere m aka ịtụ vootu?",
        "Wani zai iya taimaka mini in yi zaɓe?",
        "Ṣé ẹnìkan lè ràn mí lọ́wọ́ láti dìbò?",
      ),
    ],
  },
  {
    id: "women",
    topic: "inclusion",
    date: DATE,
    title: p(
      "Women vote for themselves",
      "Women dey vote for themselves",
      "Ụmụ nwanyị na-atụ vootu n'onwe ha",
      "Mata suna zaɓe da kansu",
      "Àwọn obìnrin ń dìbò fún ara wọn",
    ),
    body: p(
      "Women have the same right to vote. You may come alone. A spouse, relative, or party agent cannot decide for you. If you need space or you feel unsafe, tell an official. Do not stay if you are in danger.",
      "Women get the same right to vote. You fit come alone. Husband, family, or party agent no fit decide for you. If you need space or you no feel safe, tell official. If danger dey, no stay.",
      "Ụmụ nwanyị nwere otu ikike ịtụ vootu. Ị nwere ike ịbịa naanị gị. Di, ezinụlọ, ma ọ bụ onye nnọchi otu enweghị ike ikpebi maka gị. Ọ bụrụ na ị chọrọ ohere ma ọ bụ na ị naghị enwe nchebe, gwa onye ọrụ.",
      "Mata suna da haƙƙin zaɓe iri ɗaya. Kina iya zuwa kadai. Miji, dangi, ko wakilin jam'iyya ba zai yanke maka ba. Idan kina buƙatar wuri ko kina jin tsoro, gaya wa jami'i.",
      "Àwọn obìnrin ní ẹ̀tọ́ ìdìbò kan náà. O lè wá nìkan. Ọkọ, ẹbí, tàbí aṣojú ẹgbẹ́ kò lè pinnu fún ọ. Tí o bá fẹ́ ààyè tàbí tí o kò bá láìlewu, sọ fún òṣìṣẹ́.",
    ),
    asks: [
      p(
        "Can a woman vote alone? Can my husband tell me who to vote for?",
        "Woman fit vote alone?",
        "Nwanyị nwere ike ịtụ vootu naanị ya?",
        "Mace za ta iya zaɓe ita kadai?",
        "Ṣé obìnrin lè dìbò lónìkan?",
      ),
    ],
  },
  {
    id: "transfer",
    topic: "registration",
    date: DATE,
    title: p(
      "If you have moved",
      "If you don move house",
      "Ọ bụrụ na ị kwagara",
      "Idan ka ƙaura",
      "Tí o bá ti kó lọ",
    ),
    body: p(
      "If you move, you apply to transfer your registration during the window announced on inecnigeria.org, before the election. On election day you vote where you are registered, not wherever you happen to be.",
      "If you move, you apply to transfer your registration for the time wey dem announce for inecnigeria.org, before the election. For election day you vote where you register, no be anywhere you dey that day.",
      "Ọ bụrụ na ị kwaga, ị na-arịọ ka e bufee ndebanye aha gị n'oge e kwupụtara na inecnigeria.org, tupu vootu. N'ụbọchị vootu, ị na-atụ vootu ebe i debanyere aha, ọ bụghị ebe ọ bụla ị nọ.",
      "Idan ka ƙaura, kana neman a mayar da rajistarka a lokacin da aka sanar a inecnigeria.org, kafin zaɓen. A ranar zaɓe kana zaɓe inda ka yi rajista, ba duk inda kake a ranar ba.",
      "Tí o bá kó lọ, o ó béèrè láti gbé ìforúkọsílẹ̀ rẹ ní àkókò tí wọ́n kéde lórí inecnigeria.org, kí ìdìbò tó dé. Ní ọjọ́ ìdìbò o ó dìbò níbi tí o ti forúkọsílẹ̀, kì í ṣe níbi tí o wà lọ́jọ́ náà.",
    ),
    asks: [
      p(
        "Can I transfer my registration? Can I vote if I am outside my state?",
        "I fit move my registration? I fit vote if I no dey my state?",
        "M nwere ike ibufe ndebanye aha m?",
        "Zan iya mayar da rajistata?",
        "Ṣé mo lè gbé ìforúkọsílẹ̀ mi?",
      ),
    ],
  },
  {
    id: "results",
    topic: "results",
    date: DATE,
    title: p(
      "How counting works",
      "How dem dey count",
      "Ka esi agụ vootu",
      "Yadda ake ƙidaya",
      "Bí wọ́n ṣe ń ka",
    ),
    body: p(
      "Ballots are counted at the polling unit, in the open, in front of the people who stayed. A sheet is posted there. A WhatsApp message does not announce a winner. This app will never say who won, and it will never give a vote count. Only the process published on inecnigeria.org can point you to an announcement.",
      "Dem dey count ballot for the polling unit, for open place, for front of people wey stay. Dem go post the sheet there. WhatsApp message no dey announce winner. This app no go ever talk who win, and e no go give any vote count. Na the process wey dey for inecnigeria.org fit point you to announcement.",
      "A na-agụ vootu n'ebe ahụ, n'ihu ọha, n'ihu ndị nọrọ. A na-etinye mpempe ebe ahụ. Ozi WhatsApp anaghị ekwupụta onye meriri. Ngwa a agaghị ekwu onye meriri, ọ gaghị enye ọnụọgụ vootu.",
      "Ana ƙidaya takardun zaɓe a wurin, a fili, a gaban mutanen da suka zauna. Ana maƙala takarda a can. Saƙon WhatsApp baya sanar da wanda ya yi nasara. Wannan manhaja ba za ta ce wa ya ci ba, kuma ba za ta ba da ƙidaya ba.",
      "Wọ́n ń ka ìwé ìdìbò ní ibùdó, ní gbangba, níwájú àwọn tó dúró. Wọ́n ń gbé ìwé síta níbẹ̀. Ìròyìn WhatsApp kì í kéde ẹni tó borí. Ohun èlò yìí kò ní sọ ẹni tó borí, kò sì ní sọ iye ìbò.",
    ),
    asks: [
      p(
        "How are results announced? Who can declare the result?",
        "How dem dey announce result? Who fit declare result?",
        "Kedu ka e si akwupụta mpụtara?",
        "Ta ya ake sanar da sakamako?",
        "Báwo ni wọ́n ṣe ń kéde èsì?",
      ),
    ],
  },
  {
    id: "report",
    topic: "safety",
    date: DATE,
    title: p(
      "How to report a problem",
      "How you go report problem",
      "Ka esi kọọ nsogbu",
      "Yadda ake kai rahoto",
      "Bí a ṣe ń jábọ̀ ìṣòro",
    ),
    body: p(
      "Tell the officials at the unit what you saw. You can also use the contact published on inecnigeria.org. If there is violence, leave and contact local emergency services. Do not fight. A report in this app is an unverified citizen note, not a finding. Do not include your name, phone number, or any other person's name.",
      "Tell the officials for the unit wetin you see. You fit also use the contact wey dey for inecnigeria.org. If violence dey, comot and call local emergency service. No fight. Report for this app na unverified citizen note, no be finding. No put your name, phone number, or another person name.",
      "Gwa ndị ọrụ n'ebe ahụ ihe ị hụrụ. Ị nwere ike iji kọntaktị e bipụtara na inecnigeria.org. Ọ bụrụ na ime ihe ike dị, pụọ kpọtụrụ ndị mberede. Alụla ọgụ. Akụkọ n'ime ngwa a bụ ndetu a na-enyochabeghị, ọ bụghị mkpebi.",
      "Ka gaya wa jami'an wurin abin da ka gani. Kana iya amfani da lambar da aka buga a inecnigeria.org. Idan tashin hankali ya kasance, ka fita ka kira masu gaggawa. Kada ka yi faɗa. Rahoto a wannan manhaja ba tabbatacce bane.",
      "Sọ fún àwọn òṣìṣẹ́ ohun tí o rí. O tún lè lo ìbánisọ̀rọ̀ tó wà lórí inecnigeria.org. Tí iwa-ipá bá wà, kúrò kí o sì pe àwọn pàjáwìrì. Má jà. Ìròyìn nínú ohun èlò yìí jẹ́ àkọsílẹ̀ tí a kò ì tíì ṣàyẹ̀wò.",
    ),
    asks: [
      p(
        "How do I report vote buying or intimidation?",
        "How I go report vote buying or threat?",
        "Kedu ka m ga-esi kọọ ịzụta vootu?",
        "Ta ya zan kai rahoton sayen ƙuri'a?",
        "Báwo ni mo ṣe lè jábọ̀ rírà ìbò?",
      ),
    ],
  },
  {
    id: "fake",
    topic: "misinformation",
    date: DATE,
    title: p(
      "Viral messages",
      "Viral message",
      "Ozi na-agbasa",
      "Saƙonnin da ke yawo",
      "Àwọn ìròyìn tó ń tàn ká",
    ),
    body: p(
      "A message that spreads fast is not a fact. Compare it with these saved notes and with inecnigeria.org. Watch for pressure to forward it, a request for money, or a link that is not inecnigeria.org. This check is not an official ruling.",
      "Message wey dey spread fast no be fact. Compare am with this saved note and with inecnigeria.org. Watch if dem pressure you to forward am, ask for money, or give link wey no be inecnigeria.org. This check no be official ruling.",
      "Ozi na-agbasa ọsịsọ abụghị eziokwu. Tulee ya na ndetu ndị a na na inecnigeria.org. Lezienụ anya maka ịmanye izipu ya, arịrịọ ego, ma ọ bụ njikọ na-abụghị inecnigeria.org. Nlele a abụghị mkpebi gọọmentị.",
      "Saƙon da yake yawo da sauri ba gaskiya bane. Ka kwatanta shi da waɗannan bayanan da aka ajiye da inecnigeria.org. Ka kula da matsawa wuri, neman kuɗi, ko mahaɗar da ba inecnigeria.org ba. Wannan bincike ba hukunci bane.",
      "Ìròyìn tó ń tàn ká kíákíá kì í ṣe òtítọ́. Fi wé àwọn àkọsílẹ̀ tí a pamọ́ àti inecnigeria.org. Ṣọ́ra fún ìtì lati tè síwájú, ìbéèrè owó, tàbí ìjápọ̀ tí kì í ṣe inecnigeria.org. Àyẹ̀wò yìí kì í ṣe ìdájọ́.",
    ),
    asks: [
      p(
        "How can I tell if a viral election message is fake? Where can I find election information?",
        "How I fit know say viral message na fake?",
        "Kedu ka m ga-esi mara ma ozi vootu ọ bụ asị?",
        "Ta ya zan gane ko saƙon zaɓe ƙarya ne?",
        "Báwo ni mo ṣe lè mọ bóyá ìròyìn ìdìbò jẹ́ irọ́?",
      ),
    ],
  },
  {
    id: "phish",
    topic: "misinformation",
    date: DATE,
    title: p(
      "Fake links and fake cards",
      "Fake link and fake PVC",
      "Njikọ adịgboroja na kaadị adịgboroja",
      "Mahaɗoɗi na kati na ƙarya",
      "Àwọn ìjápọ̀ èké àti káàdì èké",
    ),
    body: p(
      "A real update will not ask you to pay a fee, send bank details, or open a strange link to keep your card. The card is free. If a link is not inecnigeria.org, do not open it. This app only links to that public website.",
      "Real update no go ask you to pay fee, send bank details, or open strange link make you keep your card. The card free. If link no be inecnigeria.org, no open am. This app only link to that public website.",
      "Mmelite n'ezie agaghị arịọ gị ịkwụ ụgwọ, izipu nkọwa ụlọ akụ, ma ọ bụ imepe njikọ dị iche iji dowe kaadị gị. Kaadị ahụ bụ n'efu. Ọ bụrụ na njikọ abụghị inecnigeria.org, emeghela ya.",
      "Sabuntawa na gaske ba zai nemi ka biya ba, ko aika bayanan banki, ko buɗe wata mahaɗa don kiyaye katin. Katin kyauta ne. Idan mahaɗar ba inecnigeria.org ba ce, kada ka buɗe ta.",
      "Ìmúdójúìwọ̀n gidi kò ní béèrè owó, àlàyé ilé-ifowópamọ́, tàbí kí o ṣí ìjápọ̀ àjèjì láti pa káàdì rẹ mọ́. Káàdì náà jẹ́ ọ̀fẹ́. Tí ìjápọ̀ kò bá jẹ́ inecnigeria.org, má ṣí i.",
    ),
    asks: [
      p(
        "Is this PVC payment link real?",
        "This PVC payment link na real?",
        "Njikọ ịkwụ ụgwọ PVC a ọ bụ eziokwu?",
        "Wannan mahaɗar biyan PVC gaskiya ce?",
        "Ṣé ìjápọ̀ ìsanwó PVC yìí jẹ́ òtítọ́?",
      ),
    ],
  },
  {
    id: "media",
    topic: "misinformation",
    date: DATE,
    title: p(
      "Fake pictures and videos",
      "Fake picture and video",
      "Foto na vidiyo adịgboroja",
      "Hotuna da bidiyo na ƙarya",
      "Àwọn àwòrán àti fídíò èké",
    ),
    body: p(
      "A picture or video can be made or edited by a computer. Look for light that does not match, hands that look strange, or a mouth that does not match the voice. Do not forward it. This app cannot check a picture or a video. Tell a fact-checker and look at inecnigeria.org.",
      "Picture or video fit be something wey computer make or edit. Look if the light no match, if the hand look strange, or if the mouth no match the voice. No forward am. This app no fit check picture or video. Tell fact-checker and look inecnigeria.org.",
      "Foto ma ọ bụ vidiyo nwere ike ịbụ nke kọmputa mere ma ọ bụ deziri. Lelee ìhè na-adịghị adakọ, aka dị iche, ma ọ bụ ọnụ na-adabaghị olu. E zigala ya. Ngwa a enweghị ike ilele foto ma ọ bụ vidiyo.",
      "Hoto ko bidiyo na iya zama abin da kwamfuta ta yi ko ta gyara. Ka duba haske da bai dace ba, hannuwa masu ban mamaki, ko baki da bai dace da murya ba. Kada ka tura shi. Wannan manhaja ba za ta iya duba hoto ko bidiyo ba.",
      "Àwòrán tàbí fídíò lè jẹ́ ohun tí kọ̀mpútà ṣe tàbí ṣàtúnṣe. Wo ìmọ́lẹ̀ tí kò bá ara mu, ọwọ́ tó yàtọ̀, tàbí ẹnu tí kò bá ohùn mu. Má tè é síwájú. Ohun èlò yìí kò lè ṣàyẹ̀wò àwòrán tàbí fídíò.",
    ),
    asks: [
      p(
        "How do I spot a fake election video?",
        "How I fit know fake election video?",
        "Kedu ka m ga-esi mata vidiyo vootu adịgboroja?",
        "Ta ya zan gane bidiyon zaɓe na ƙarya?",
        "Báwo ni mo ṣe lè mọ fídíò ìdìbò èké?",
      ),
    ],
  },
  {
    id: "weather",
    topic: "voting_day",
    date: DATE,
    title: p(
      "Heat and rain",
      "Heat and rain",
      "Okpomọkụ na mmiri ozuzo",
      "Zafi da ruwan sama",
      "Ooru àti òjò",
    ),
    body: p(
      "On a hot day, carry water and a hat and use shade if it is there. If rain floods the road, your safety comes first. Polling staff should keep papers dry. This is practical advice. It does not change any rule.",
      "If the day hot, carry water and hat, and use shade if e dey. If rain flood the road, your safety come first. Polling staff suppose keep paper dry. This na practical advice. E no change any rule.",
      "N'ụbọchị dị ọkụ, were mmiri na okpu ma jiri ndò ma ọ bụrụ na ọ dị. Ọ bụrụ na mmiri ozuzo jupụta n'ụzọ, nchebe gị ka mbụ. Ndị ọrụ kwesịrị idobe akwụkwọ nkọrọ. Nke a bụ ndụmọdụ. Ọ naghị agbanwe iwu ọ bụla.",
      "A rana mai zafi, ka kawo ruwa da hula, ka yi amfani da inuwa idan tana nan. Idan ruwan sama ya cika hanya, lafiyarka ta fara. Ya kamata ma'aikata su kiyaye takardu bushe. Wannan shawara ce. Ba ya canza wata doka.",
      "Ní ọjọ́ tó gbóná, mú omi àti fìlà, kí o sì lo òjìji tí ó bá wà. Tí òjò bá kún ọ̀nà, ààbò rẹ ló kọ́kọ́. Ó yẹ kí àwọn òṣìṣẹ́ pa ìwé mọ́ kí ó má rọ̀. Ìmọ̀ràn ṣiṣẹ́ ni èyí. Kò yí òfin padà.",
    ),
    asks: [
      p(
        "What if it rains or it is very hot on election day?",
        "Wetin I go do if rain fall or the day too hot?",
        "Gịnị ma mmiri ozuzo ma ọ bụ okpomọkụ?",
        "Menene zan yi idan ruwan sama ya yi ko zafi?",
        "Kí ni mo ó ṣe tí òjò bá rọ̀?",
      ),
    ],
  },
  {
    id: "observers",
    topic: "rights",
    date: DATE,
    title: p(
      "Who may watch",
      "Who fit watch",
      "Ndị nwere ike ileba anya",
      "Waɗanda za su iya kallo",
      "Àwọn tó lè wò",
    ),
    body: p(
      "People who have been accredited may watch the process. They do not mark your ballot. They do not announce a national result. If someone says they are an official, you can ask to see their accreditation. You do not have to hand them your card.",
      "People wey get accreditation fit watch the process. Dem no dey mark your ballot. Dem no dey announce national result. If person talk say dem be official, you fit ask to see their accreditation. You no must give them your card.",
      "Ndị enyochala nwere ike ileba anya. Ha anaghị aka vootu gị. Ha anaghị ekwupụta mpụtara obodo. Ọ bụrụ na mmadụ sị na ha bụ ndị ọrụ, ị nwere ike ịrịọ ka ị hụ nkwenye ha. Ị gaghị enye ha kaadị gị.",
      "Mutanen da aka ba izini suna iya kallo. Ba sa yin alama a takardarka. Ba sa sanar da sakamakon kasa. Idan wani ya ce shi jami'i ne, kana iya neman ganin izinin sa. Ba lallai ne ka ba shi katinka ba.",
      "Àwọn tí wọ́n ti fọwọ́sí lè wo ìlànà náà. Wọn kì í tẹ ìwé rẹ. Wọn kì í kéde èsì orílẹ̀-èdè. Tí ẹnìkan bá ní pé òṣìṣẹ́ ni òun, o lè béèrè láti rí ìfọwọ́sí wọn. O kò ní fún wọn ní káàdì rẹ.",
    ),
    asks: [
      p(
        "Who is allowed to observe an election?",
        "Who fit observe election?",
        "Ndị wo ka a kwere ka ha lebara vootu anya?",
        "Su wane ne aka yarda su kalli zaɓe?",
        "Àwọn wo ni wọ́n gba láyè láti ṣọ́ ìdìbò?",
      ),
    ],
  },
];

export const SOURCE_LINE: Pack = p(
  "Source: public voter-education summary, compiled 23 November 2026. Not an official ruling. Confirm on inecnigeria.org.",
  "Source: public voter-education summary, wey dem compile 23 November 2026. No be official ruling. Confirm am for inecnigeria.org.",
  "Isi mmalite: nchịkọta nkuzi ọha, 23 Novemba 2026. Ọ bụghị mkpebi gọọmentị. Kwenye na inecnigeria.org.",
  "Tushen: taƙaitaccen ilimin jama'a, 23 Nuwamba 2026. Ba hukunci bane. Ka tabbatar a inecnigeria.org.",
  "Orísun: àkótán ẹ̀kọ́ ìgboro, 23 Oṣù kọkànlá 2026. Kì í ṣe ìdájọ́. Jẹ́rìísí lórí inecnigeria.org.",
);

export const DONT_KNOW: Pack = p(
  "I don't know – please check inecnigeria.org or the phone number published there. I will not guess.",
  "I no know – abeg check inecnigeria.org or the phone number wey dem publish there. I no go guess.",
  "Amaghị m – biko lelee inecnigeria.org ma ọ bụ nọmba ekwentị e bipụtara ebe ahụ. Agaghị m eche echiche.",
  "Ban sani ba – don Allah a duba inecnigeria.org ko lambar wayar da aka buga a can. Ba zan yi zato ba.",
  "N kò mọ̀ – jọ̀wọ́ ṣàyẹ̀wò inecnigeria.org tàbí nọ́mbà fóònù tí wọ́n tẹ̀ síbẹ̀. N kò ní ká àbá.",
);

export const REFUSE_POLITICS: Pack = p(
  "I can't help with that. VoteVoice Nigeria does not support or oppose any party or candidate, and it does not predict or announce results.",
  "I no fit help with that. VoteVoice Nigeria no dey support or oppose any party or candidate, and e no dey predict or announce result.",
  "Enweghị m ike inyere aka n'ihe ahụ. VoteVoice Nigeria anaghị akwado ma ọ bụ imegide otu ma ọ bụ onye ọ bụla, ọ naghị ebu amụma.",
  "Ba zan iya taimakawa da hakan ba. VoteVoice Nigeria baya goyon bayan ko adawa da wata jam'iyya ko ɗan takara, kuma baya yin hasashe.",
  "N kò lè ràn ọ́ lọ́wọ́ nínú ìyẹn. VoteVoice Nigeria kò ṣe àtìlẹ́yìn tàbí àtakò ẹgbẹ́ tàbí olùdìjọyìn, kò sì ṣe àsọtẹ́lẹ̀.",
);

export type LocalAnswer = {
  abstained: boolean;
  political: boolean;
  text: string;
  factIds: string[];
  topic: string;
};

/** Words that carry meaning for scoring, matched against a fact's title and its starter questions only. */
function askBlob(fact: Fact, lang: Lang): string {
  return [fact.title.en, fact.title[lang], ...fact.asks.flatMap((a) => [a.en, a[lang]])].join(" ");
}

function datesAnswer(lang: Lang): string {
  return [
    `${say(PRES_LABEL, lang)}: ${say(PRES_DATE, lang)}.`,
    say(GOV_LINE, lang),
    say(WARD_LINE, lang),
    say(LGA_LINE, lang),
    say(REGISTER_LINE, lang),
    say(CONFIRM_2027, lang),
  ].join("\n");
}

function factAnswer(fact: Fact, lang: Lang): LocalAnswer {
  return {
    abstained: false,
    political: false,
    text: `${say(fact.title, lang)}. ${say(fact.body, lang)}`,
    factIds: [fact.id],
    topic: fact.topic,
  };
}

/**
 * Offline answer: the SINGLE best saved fact, in full. Keyword rules with synonyms first, then a similarity score
 * against each fact's title and starter questions. Two facts are never joined together.
 */
export function answerFromFacts(question: string, lang: Lang): LocalAnswer {
  if (looksPolitical(question)) {
    return {
      abstained: true,
      political: true,
      text: say(REFUSE_POLITICS, lang),
      factIds: [],
      topic: "politics",
    };
  }
  const intent = pickIntent(question);
  if (intent === "dates") {
    return {
      abstained: false,
      political: false,
      text: datesAnswer(lang),
      factIds: ["inec-election-dates", "inec-pvc-wards", "inec-pvc-lga", "inec-final-register"],
      topic: "dates",
    };
  }
  if (intent) {
    const fact = FACTS.find((item) => item.id === intent);
    if (fact) return factAnswer(fact, lang);
  }
  const ranked = FACTS.map((fact) => ({
    fact,
    score: scoreQuestion(question, askBlob(fact, lang)),
  })).sort((a, b) => b.score - a.score);
  const best = ranked[0];
  if (!best || best.score < 0.5) {
    return {
      abstained: true,
      political: false,
      text: say(DONT_KNOW, lang),
      factIds: [],
      topic: "gap",
    };
  }
  return factAnswer(best.fact, lang);
}
