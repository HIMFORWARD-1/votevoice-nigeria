import { p, say, type Lang, type Pack } from "@/content/lang";
import { PVC_TITLE } from "@/content/inec-notes";

export const COUNTDOWN_TITLE: Pack = p(
  "Election countdown",
  "Election countdown",
  "Ngụkọta oge ntuliaka",
  "Ƙirga zuwa zaɓe",
  "Kíkà sí ìdìbò",
);

export const PRES_LABEL: Pack = p(
  "Presidential and National Assembly election",
  "Presidential and National Assembly election",
  "Ntuliaka onye isi ala na National Assembly",
  "Zaɓen shugaban ƙasa da Majalisar Dokoki ta ƙasa",
  "Ìdìbò Ààrẹ àti Ilé Ìgbìmọ̀ Aṣòfin Orílẹ̀-èdè",
);

export const PRES_DATE: Pack = p(
  "Saturday 16 January 2027",
  "Saturday 16 January 2027",
  "Satọdee 16 January 2027",
  "Asabar 16 January 2027",
  "Ọjọ́ Àbámẹ́ta 16 January 2027",
);

export const DAYS: Pack = p("Days", "Days", "Ụbọchị", "Ranaku", "Ọjọ́");
export const HOURS: Pack = p("Hours", "Hours", "Awa", "Awowi", "Wákàtí");
export const MINUTES: Pack = p("Minutes", "Minutes", "Nkeji", "Mintuna", "Ìṣẹ́jú");
export const SECONDS: Pack = p("Seconds", "Seconds", "Sekọnd", "Dakiku", "Ìṣẹ́jú-àáyá");

export const DATE_PASSED: Pack = p(
  "This date has passed.",
  "This date don pass.",
  "Ụbọchị a agafeela.",
  "Wannan ranar ta wuce.",
  "Ọjọ́ yìí ti kọjá.",
);

export const WARD_LINE: Pack = p(
  "PVC at wards: 7 to 13 December 2026, 9am to 3pm.",
  "PVC for ward: 7 to 13 December 2026, 9am to 3pm.",
  "PVC na ward: 7 ruo 13 December 2026, elekere 9 nke ụtụtụ ruo elekere 3 nke ehihie.",
  "PVC a wad: 7 zuwa 13 December 2026, daga ƙarfe 9 na safe zuwa ƙarfe 3 na rana.",
  "PVC ní àwọn wọ́dù: 7 sí 13 December 2026, agogo mẹ́sànán òwúrọ̀ sí agogo mẹ́ta ọ̀sán.",
);

export const LGA_LINE: Pack = p(
  "PVC at LGA offices: 14 to 31 December 2026.",
  "PVC for LGA office: 14 to 31 December 2026.",
  "PVC na ụlọ ọrụ LGA: 14 ruo 31 December 2026.",
  "PVC a ofisoshin LGA: 14 zuwa 31 December 2026.",
  "PVC ní àwọn ọ́fíìsì LGA: 14 sí 31 December 2026.",
);

export const REGISTER_LINE: Pack = p(
  "Final register: 15 December 2026.",
  "Final register: 15 December 2026.",
  "Rejista ikpeazụ: 15 December 2026.",
  "Rajista ta ƙarshe: 15 December 2026.",
  "Àkọsílẹ̀ tó ṣẹ̀ṣẹ̀: 15 December 2026.",
);

export const GOV_LINE: Pack = p(
  "Governorship and State Assembly: Saturday 6 February 2027.",
  "Governorship and State Assembly: Saturday 6 February 2027.",
  "Ntuliaka gọvanọ na State Assembly: Satọdee 6 February 2027.",
  "Zaɓen gwamna da Majalisar Dokoki ta jiha: Asabar 6 February 2027.",
  "Ìdìbò Gómìnà àti Ilé Ìgbìmọ̀ Aṣòfin Ìpínlẹ̀: Ọjọ́ Àbámẹ́ta 6 February 2027.",
);

export const CONFIRM_2027: Pack = p(
  "Confirm dates on inecnigeria.org.",
  "Confirm dates on inecnigeria.org.",
  "Kwenye ụbọchị na inecnigeria.org.",
  "Tabbatar da kwanakin a inecnigeria.org.",
  "Jẹ́rìísí àwọn ọjọ́ lórí inecnigeria.org.",
);

export const PVC_SELF: Pack = p(
  "Collect your PVC yourself. No one can collect a card for another person.",
  "Collect your PVC yourself. Nobody fit collect card for another person.",
  "Nata PVC gị n’onwe gị. O nweghị onye nwere ike ịnata kaadị maka onye ọzọ.",
  "Karɓi PVC ɗinka da kanka. Babu wanda zai iya karɓar kati don wani mutum.",
  "Gba PVC rẹ fúnra rẹ. Kò sí ẹni tó lè gba káàdì fún ẹlòmíràn.",
);

export const HOW_TITLE: Pack = p(
  "How a President wins",
  "How President dey win",
  "Otu onye isi ala si emeri",
  "Yadda shugaban ƙasa yake cin nasara",
  "Bí Ààrẹ ṣe ń borí",
);

export const HOW_RULE: Pack = p(
  "A person wins the first round if they have the most votes, and at least 25% of the votes in at least 25 of the 37 states, including the FCT.",
  "Person go win the first round if dem get the most votes, and at least 25% of the votes for at least 25 of the 37 states, including the FCT.",
  "Onye ga-emeri njem mbụ ma ọ bụrụ na o nwere votu kachasị, na opekata mpe 25% nke votu na opekata mpe steeti 25 n’ime steeti 37, gụnyere FCT.",
  "Mutum zai ci zagaye na farko idan ya sami kuri'u mafi yawa, da kuma aƙalla 25% na kuri'u a aƙalla jihohi 25 cikin 37, tare da FCT.",
  "Ènìyàn á borí ìpele kìn-ín-ní tí ó bá ní ìbò tó pọ̀ jù, àti ó kéré tán 25% ìbò ní ó kéré tán ìpínlẹ̀ 25 nínú 37, pẹ̀lú FCT.",
);

export const DEMO_NUMBERS: Pack = p(
  "Demo numbers only. Only INEC declares results.",
  "Na demo numbers only. Only INEC fit declare result.",
  "Naanị ọnụọgụ ngosi. Naanị INEC na-ekwupụta mpụtara.",
  "Lambobi na gwaji ne kawai. INEC kawai ke sanar da sakamako.",
  "Àwọn nọ́ńbà ìdánwò nìkan. INEC nìkan ló lè kéde àbájáde.",
);

export const WINS_ROUND: Pack = p(
  "Wins first round",
  "E win first round",
  "O meriri njem mbụ",
  "Ya ci zagaye na farko",
  "Ó borí ìpele kìn-ín-ní",
);

export const RULE_NOT_MET: Pack = p(
  "Rule not met",
  "Rule no complete",
  "Iwu ahụ ezughị",
  "Ba a cika dokar ba",
  "Òfin náà kò pé",
);

export const WIN_REASON: Pack = p(
  "{party} has the most votes, and at least 25% in {n} states.",
  "{party} get the most votes, and at least 25% for {n} states.",
  "{party} nwere votu kachasị, na opekata mpe 25% na steeti {n}.",
  "{party} yana da kuri'u mafi yawa, da kuma aƙalla 25% a jihohi {n}.",
  "{party} ní ìbò tó pọ̀ jù, àti ó kéré tán 25% ní ìpínlẹ̀ {n}.",
);

export const SPREAD_REASON: Pack = p(
  "{party} has the most votes, but at least 25% in only {n} states. The rule needs 25 states.",
  "{party} get the most votes, but at least 25% for only {n} states. The rule need 25 states.",
  "{party} nwere votu kachasị, mana opekata mpe 25% naanị na steeti {n}. Iwu ahụ chọrọ steeti 25.",
  "{party} yana da kuri'u mafi yawa, amma aƙalla 25% a jihohi {n} kawai. Dokar tana buƙatar jihohi 25.",
  "{party} ní ìbò tó pọ̀ jù, ṣùgbọ́n ó kéré tán 25% ní ìpínlẹ̀ {n} nìkan. Òfin náà nílò ìpínlẹ̀ 25.",
);

export const TIE_REASON: Pack = p(
  "Two parties have the same number of votes. The rule is not met.",
  "Two parties get the same number of votes. The rule no complete.",
  "Òtù abụọ nwere otu ọnụọgụ votu. Iwu ahụ ezughị.",
  "Jam'iyyu biyu suna da adadin kuri'u ɗaya. Ba a cika dokar ba.",
  "Ẹgbẹ́ méjì ní iye ìbò kan náà. Òfin náà kò pé.",
);

export const CANDIDATE_LINK: Pack = p(
  "See the official candidate list on inecnigeria.org.",
  "See the official candidate list for inecnigeria.org.",
  "Lee ndepụta ndị na-azọ ọkwa nke gọọmentị na inecnigeria.org.",
  "Duba jerin 'yan takara na hukuma a inecnigeria.org.",
  "Wo àkójọ olùdíje òṣìṣẹ́ lórí inecnigeria.org.",
);

export const PARTY_WORD: Pack = p("Party", "Party", "Òtù", "Jam'iyya", "Ẹgbẹ́");
export const VOTES_WORD: Pack = p("Votes", "Votes", "Votu", "Kuri'u", "Ìbò");
export const STATES_WORD: Pack = p(
  "States with at least 25%",
  "States wey get at least 25%",
  "Steeti nwere opekata mpe 25%",
  "Jihohin da ke da aƙalla 25%",
  "Àwọn ìpínlẹ̀ tí ó ní ó kéré tán 25%",
);
export const OF_37: Pack = p("of 37", "of 37", "n'ime 37", "cikin 37", "nínú 37");
export const SAME_STATE: Pack = p(
  "More than one party can reach 25% in the same state. These numbers do not have to add up to 37.",
  "More than one party fit reach 25% for the same state. These numbers no need to add up to 37.",
  "Otu karịrị otu nwere ike iru 25% n’otu steeti. Ọnụọgụ ndị a adịghị mkpa ịgbakọ ruo 37.",
  "Jam'iyya fiye da ɗaya na iya kaiwa 25% a jiha ɗaya. Waɗannan lambobi ba dole ba ne su kai 37.",
  "Ẹgbẹ́ ju ọ̀kan lọ lè dé 25% ní ìpínlẹ̀ kan náà. Kò pọndandan kí àwọn nọ́ńbà wọ̀nyí ká 37.",
);
export const RESET_DEMO: Pack = p(
  "Reset demo numbers",
  "Reset demo numbers",
  "Tọgharịa ọnụọgụ ngosi",
  "Mayar da lambobin gwaji",
  "Da àwọn nọ́ńbà ìdánwò padà",
);

export const DETAILS_TITLE: Pack = p(
  "Check your voter details",
  "Check your voter details",
  "Lelee nkọwa ntuliaka gị",
  "Duba bayanan zaɓenka",
  "Ṣàyẹ̀wò àlàyé ìdìbò rẹ",
);

export const DETAILS_SHOW: Pack = p(
  "The public register shows your name, your photo, and a voter number that is masked.",
  "The public register dey show your name, your photo, and voter number wey dem mask.",
  "Rejista ọha na-egosi aha gị, foto gị, na nọmba onye ntuliaka e zoro ezo.",
  "Rajistar jama'a tana nuna sunanka, hotonka, da lambar mai zaɓe da aka rufe.",
  "Àkọsílẹ̀ ìgboro ń fi orúkọ rẹ, fọ́tò rẹ, àti nọ́ńbà olùdìbò tí a bò mọ́lẹ̀ hàn.",
);

export const DETAILS_MASK: Pack = p(
  "The number is masked so people cannot copy it. Never share your VIN or your PVC number.",
  "Dem mask the number so people no go copy am. Never share your VIN or your PVC number.",
  "E zoro nọmba ahụ ka ndị mmadụ ghara idetu ya. Ekesala VIN gị ma ọ bụ nọmba PVC gị.",
  "An rufe lambar don mutane kada su iya kwafe ta. Kada ka taɓa raba VIN ɗinka ko lambar PVC ɗinka.",
  "A bò nọ́ńbà náà mọ́lẹ̀ kí àwọn ènìyàn má baà lè dà á kọ. Má ṣe pín VIN rẹ tàbí nọ́ńbà PVC rẹ.",
);

export const DETAILS_FIX: Pack = p(
  "If your photo is missing, or a detail is wrong, go to your ward office from 7 to 13 December 2026, or your LGA office from 14 to 31 December 2026, before the final register on 15 December 2026.",
  "If your photo no dey, or something no correct, go your ward office from 7 to 13 December 2026, or your LGA office from 14 to 31 December 2026, before the final register for 15 December 2026.",
  "Ọ bụrụ na foto gị adịghị, ma ọ bụ ihe ederede adịghị mma, gaa ụlọ ọrụ ward gị site na 7 ruo 13 December 2026, ma ọ bụ ụlọ ọrụ LGA gị site na 14 ruo 31 December 2026, tupu rejista ikpeazụ na 15 December 2026.",
  "Idan hotonka bai cika ba, ko wani bayani ya yi kuskure, je ofishin ward ɗinka daga 7 zuwa 13 December 2026, ko ofishin LGA ɗinka daga 14 zuwa 31 December 2026, kafin rajistar ƙarshe a 15 December 2026.",
  "Tí fọ́tò rẹ bá sọnù, tàbí àlàyé kan kò bá tọ́, lọ sí ọ́fíìsì wọ́dù rẹ láti 7 sí 13 December 2026, tàbí ọ́fíìsì LGA rẹ láti 14 sí 31 December 2026, kí àkọsílẹ̀ tó ṣẹ̀ṣẹ̀ tó dé 15 December 2026.",
);

export const GUIDE_TITLE: Pack = p(
  "See your polling unit result",
  "See your polling unit result",
  "Lee mpụtara ebe ntuliaka gị",
  "Duba sakamakon wurin zaɓenka",
  "Wo àbájáde ibi ìdìbò rẹ",
);

export const GUIDE_INTRO: Pack = p(
  "This is a guide to the public result sheet. It is not a result, and it does not name a winner.",
  "This na guide for the public result sheet. E no be result, and e no go call who win.",
  "Nke a bụ nduzi maka akwụkwọ mpụtara ọha. Ọ bụghị mpụtara, ọ naghịkwa akpọ onye meriri.",
  "Wannan jagora ce ga takardar sakamako ta jama'a. Ba sakamako ba ne, kuma ba ya faɗin wanda ya yi nasara.",
  "Èyí jẹ́ ìtọ́nisọ́nà sí ìwé àbájáde ìgboro. Kì í ṣe àbájáde, kò sì sọ ẹni tó borí.",
);

export const STEPS_TITLE: Pack = p(
  "How to open the sheet",
  "How to open the sheet",
  "Otu e si emepe akwụkwọ ahụ",
  "Yadda ake buɗe takardar",
  "Bí a ṣe ń ṣí ìwé náà",
);

export const IREV_STEPS: Pack[] = [
  p(
    "Open irev.inecnigeria.org.",
    "Open irev.inecnigeria.org.",
    "Mepee irev.inecnigeria.org.",
    "Buɗe irev.inecnigeria.org.",
    "Ṣí irev.inecnigeria.org.",
  ),
  p(
    "Sign in if the page asks you to.",
    "Sign in if the page ask you.",
    "Banye ma ọ bụrụ na ibe ahụ rịọ gị.",
    "Shiga idan shafin ya tambaye ka.",
    "Wọlé tí ojú ìwé bá bi ọ́ ẹ́.",
  ),
  p(
    "Choose the election.",
    "Choose the election.",
    "Họrọ ntuliaka ahụ.",
    "Zaɓi zaɓen.",
    "Yan ìdìbò náà.",
  ),
  p(
    "Choose your state, your LGA, your ward, then your polling unit.",
    "Choose your state, your LGA, your ward, then your polling unit.",
    "Họrọ steeti gị, LGA gị, ward gị, wee họrọ ebe ntuliaka gị.",
    "Zaɓi jiharka, LGA ɗinka, ward ɗinka, sai wurin zaɓenka.",
    "Yan ìpínlẹ̀ rẹ, LGA rẹ, wọ́dù rẹ, lẹ́yìn náà ibi ìdìbò rẹ.",
  ),
  p(
    "Open the picture of the result sheet.",
    "Open the picture of the result sheet.",
    "Mepee foto akwụkwọ mpụtara.",
    "Buɗe hoton takardar sakamako.",
    "Ṣí àwòrán ìwé àbájáde.",
  ),
  p(
    "Compare it with the sheet posted at your unit. A picture in a chat is not the official sheet.",
    "Compare am with the sheet wey dem post for your unit. Picture for chat no be the official sheet.",
    "Tulee ya na akwụkwọ e debere n’ebe ntuliaka gị. Foto n’ime nkata abụghị akwụkwọ gọọmentị.",
    "Kwatanta shi da takardar da aka mahada a wurin zaɓenka. Hoto a cikin hira ba takardar hukuma ba ce.",
    "Fi í ṣe àfiwé pẹ̀lú ìwé tí a tè sí ibi ìdìbò rẹ. Àwòrán inú ìjíròrò kì í ṣe ìwé òṣìṣẹ́.",
  ),
];

export const BOX_TITLE: Pack = p(
  "What each box means",
  "Wetin each box mean",
  "Ihe igbe ọ bụla pụtara",
  "Abin da kowane akwati ke nufi",
  "Ohun tí àpótí kọ̀ọ̀kan túmọ̀ sí",
);

export const BOXES: { title: Pack; body: Pack }[] = [
  {
    title: p("Registered voters", "Registered voters", "Ndị debanyere aha", "Masu rajista", "Àwọn tí wọ́n forúkọsílẹ̀"),
    body: p(
      "The names on the register at that unit.",
      "The names wey dey for the register for that unit.",
      "Aha ndị dị na rejista n’ebe ahụ.",
      "Sunayen da ke cikin rajista a wannan wuri.",
      "Àwọn orúkọ tó wà nínú àkọsílẹ̀ ní ibẹ̀.",
    ),
  },
  {
    title: p("Accredited voters", "Accredited voters", "Ndị a kwadoro", "Masu izini", "Àwọn olùdìbò tí a fọwọ́sí"),
    body: p(
      "People BVAS accepted at that unit.",
      "People wey BVAS accept for that unit.",
      "Ndị BVAS nabatara n’ebe ahụ.",
      "Mutanen da BVAS ya karɓa a wannan wuri.",
      "Àwọn ènìyàn tí BVAS gbà ní ibẹ̀.",
    ),
  },
  {
    title: p("Ballots issued", "Ballot wey dem issue", "Akwụkwọ ntuliaka e nyere", "Takardun zaɓe da aka bayar", "Ìwé ìdìbò tí a fúnni"),
    body: p(
      "Papers given to that unit.",
      "Papers wey dem give that unit.",
      "Akwụkwọ e nyere ebe ahụ.",
      "Takardu da aka ba wannan wuri.",
      "Àwọn ìwé tí a fún ibẹ̀.",
    ),
  },
  {
    title: p("Unused ballots", "Ballot wey dem no use", "Akwụkwọ a na-ejighi", "Takardun da ba a yi amfani da su ba", "Ìwé tí a kò lò"),
    body: p(
      "Papers that were not used.",
      "Papers wey dem no use.",
      "Akwụkwọ ndị a na-ejighi.",
      "Takardun da ba a yi amfani da su ba.",
      "Àwọn ìwé tí a kò lò.",
    ),
  },
  {
    title: p("Spoiled ballots", "Ballot wey spoil", "Akwụkwọ mebiri emebi", "Takardun da suka lalace", "Ìwé tí ó bàjẹ́"),
    body: p(
      "Papers damaged before they went in the box.",
      "Papers wey spoil before dem enter the box.",
      "Akwụkwọ mebiri tupu e tinye ha n’igbe.",
      "Takardun da suka lalace kafin a saka su a akwati.",
      "Àwọn ìwé tí ó bàjẹ́ kí wọ́n tó wọ inú àpótí.",
    ),
  },
  {
    title: p("Rejected ballots", "Ballot wey dem reject", "Akwụkwọ a jụrụ ajụ", "Takardun da aka ƙi", "Ìwé tí a kọ̀"),
    body: p(
      "Papers in the box that were not counted.",
      "Papers wey dey for box but dem no count.",
      "Akwụkwọ dị n’igbe ndị a naghị agụ.",
      "Takardun da ke cikin akwati amma ba a ƙirga su ba.",
      "Àwọn ìwé inú àpótí tí a kò kà.",
    ),
  },
  {
    title: p("Total valid votes", "Total valid votes", "Mkpụrụ vootu ziri ezi niile", "Jimillar kuri'u masu inganci", "Àpapọ̀ ìbò tó tọ́"),
    body: p(
      "Papers that were counted.",
      "Papers wey dem count.",
      "Akwụkwọ ndị a gụrụ.",
      "Takardun da aka ƙirga.",
      "Àwọn ìwé tí a kà.",
    ),
  },
  {
    title: p("Votes for each party", "Votes for each party", "Votu otu ọ bụla", "Kuri'un kowace jam'iyya", "Ìbò ẹgbẹ́ kọ̀ọ̀kan"),
    body: p(
      "The number for each party, in figures and in words.",
      "The number for each party, for figures and for words.",
      "Ọnụọgụ otu ọ bụla, n’ọnụọgụ na n’okwu.",
      "Adadin kowace jam'iyya, a lamba da a rubutu.",
      "Nọ́ńbà ẹgbẹ́ kọ̀ọ̀kan, ní nọ́ńbà àti ní ọ̀rọ̀.",
    ),
  },
];

export const CHECK_NEXT: Pack = p(
  "Type the figures on the next page. This app does not say who won.",
  "Type the numbers for the next page. This app no go talk who win.",
  "Dee ọnụọgụ ndị ahụ n’ibe na-esote. Ngwa a anaghị ekwu onye meriri.",
  "Rubuta lambobin a shafin na gaba. Wannan manhaja ba ta faɗin wanda ya yi nasara.",
  "Tẹ àwọn nọ́ńbà náà sínú ojú ìwé tó kàn. Ohun èlò yìí kò sọ ẹni tó borí.",
);

export const TRACKER_TITLE: Pack = p(
  "Upload tracker",
  "Upload tracker",
  "Ndekọ nke e bugoro",
  "Jerin lodawa",
  "Àtẹ̀lé ìgbésókè",
);

export const DEMO_DATA: Pack = p(
  "Demo data",
  "Demo data",
  "Data ngosi",
  "Bayanan gwaji",
  "Dátà ìdánwò",
);

export const DEMO_NOTE: Pack = p(
  "These percentages are made up. They are not INEC figures.",
  "These numbers na made up. Dem no be INEC figures.",
  "Pasent ndị a bụ nke e mere. Ha abụghị ọnụọgụ INEC.",
  "An ƙirƙira waɗannan adadin. Ba na INEC ba ne.",
  "Àwọn ìdá wọ̀nyí jẹ́ èrò. Kì í ṣe nọ́ńbà INEC.",
);

export const SHARE_WORD: Pack = p("Share", "Share", "Kesaa", "Raba", "Pín");
export const SHARE_MAKING: Pack = p(
  "Making your picture…",
  "Dey make your picture…",
  "Na-eme foto gị…",
  "Ana yin hotonka…",
  "A ń ṣe fọ́tò rẹ…",
);
export const SHARE_OPENED: Pack = p(
  "Choose WhatsApp in the share list.",
  "Choose WhatsApp for the share list.",
  "Họrọ WhatsApp na ndepụta nkekọrịta.",
  "Zaɓi WhatsApp a jerin raba.",
  "Yan WhatsApp nínú àkójọ ìpín.",
);
export const SHARE_SAVED: Pack = p(
  "Picture saved. WhatsApp is open so you can send it.",
  "Picture don save. WhatsApp dey open so you fit send am.",
  "E chebere foto. WhatsApp meghere ka i nwee ike izipu ya.",
  "An ajiye hoto. WhatsApp ya buɗe don ka tura shi.",
  "A ti fi fọ́tò pamọ́. WhatsApp ti ṣí kí o lè fi ránṣẹ́.",
);
export const SHARE_PHONE: Pack = p(
  "Picture saved on this phone. You can send it on WhatsApp.",
  "Picture don save for this phone. You fit send am for WhatsApp.",
  "E chebere foto na ekwentị a. I nwere ike izipu ya na WhatsApp.",
  "An ajiye hoto a kan wannan waya. Za ka iya tura shi a WhatsApp.",
  "A ti fi fọ́tò pamọ́ sórí fóònù yìí. O lè fi ránṣẹ́ lórí WhatsApp.",
);
export const SHARE_FAIL: Pack = p(
  "Sorry, please try again.",
  "Sorry, abeg try again.",
  "Ndo, biko nwaa ọzọ.",
  "Yi hakuri, a sake gwadawa.",
  "Má bínú, jọ̀wọ́ gbìyànjú lẹ́ẹ̀kan sí i.",
);

export function fill(pack: Pack, lang: Lang, values: Record<string, string | number>): string {
  return say(pack, lang).replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

export function partyName(lang: Lang, letter: string): string {
  return `${say(PARTY_WORD, lang)} ${letter}`;
}

export function countdownCaption(lang: Lang, days: number): string {
  return [
    "VoteVoice Nigeria",
    say(COUNTDOWN_TITLE, lang),
    say(PRES_LABEL, lang),
    say(PRES_DATE, lang),
    `${days} ${say(DAYS, lang)}`,
    say(WARD_LINE, lang),
    say(LGA_LINE, lang),
    say(REGISTER_LINE, lang),
    say(GOV_LINE, lang),
    say(CONFIRM_2027, lang),
  ].join("\n");
}

export function pvcCaption(lang: Lang): string {
  return [
    "VoteVoice Nigeria",
    say(PVC_TITLE, lang),
    say(WARD_LINE, lang),
    say(LGA_LINE, lang),
    say(PVC_SELF, lang),
    say(REGISTER_LINE, lang),
    say(CONFIRM_2027, lang),
  ].join("\n");
}
