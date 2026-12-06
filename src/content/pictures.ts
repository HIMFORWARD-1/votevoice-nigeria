import { p, type Pack } from "@/content/lang";

export type Intro = { src: string; alt: Pack };

export const INTRO: Record<string, Intro> = {
  "reg-who": {
    src: "/intro/bring.jpg",
    alt: p(
      "An adult holds papers. You register only if you are 18. It is free. No money.",
      "Adult hold papers. You register only if you reach 18. E free. No money.",
      "Onye toro eto jidere akwụkwọ. Ị debanye aha naanị ma ị gaa 18. Ọ bụ n'efu. Enweghị ego.",
      "Babba yana riƙe da takardu. Ka yi rajista ne kawai idan ka kai 18. Kyauta ce. Babu kuɗi.",
      "Àgbàlágbà kan di ìwé mú. O forúkọsílẹ̀ nígbà tí o bá pé 18. Ọ̀fẹ́ ni. Kò sí owó.",
    ),
  },
  "reg-where": {
    src: "/intro/centre.jpg",
    alt: p(
      "People register at an open centre. Nobody pays.",
      "People dey register for open centre. Nobody dey pay.",
      "Ndị mmadụ na-edebanye aha n'ebe mepere emepe. Ọnweghị onye na-akwụ ụgwọ.",
      "Mutane suna yin rajista a wuri a bude. Babu wanda ke biya.",
      "Àwọn ènìyàn ń forúkọsílẹ̀ ní ibi tí ó ṣí sílẹ̀. Kò sí ẹni tó ń sanwó.",
    ),
  },
  "reg-bring": {
    src: "/intro/bring.jpg",
    alt: p(
      "Bring a paper that shows who you are, and a small photo.",
      "Carry paper wey show who you be, and small photo.",
      "Weta akwụkwọ nke na-egosi onye ị bụ, na obere foto.",
      "Kawo takarda da ke nuna kai wane ne, da ƙaramin hoto.",
      "Mú ìwé tó fi hàn ẹni tí o jẹ́, àti àwòrán kékeré.",
    ),
  },
  "pvc-collect": {
    src: "/intro/card-hands.jpg",
    alt: p(
      "Two hands hold a green card. Collect the card yourself.",
      "Two hand hold green card. Collect the card yourself.",
      "Aka abụọ jidere kaadị akwụkwọ ndụ. Were kaadị n'onwe gị.",
      "Hannu biyu suna riƙe da koren kati. Ɗauki katin da kanka.",
      "Ọwọ́ méjì di káàdì aláwọ̀ ewé mú. Gba káàdì fúnra rẹ.",
    ),
  },
  "pvc-lost": {
    src: "/intro/lost.jpg",
    alt: p(
      "A person with an empty pocket talks to an official. Do not buy a new card.",
      "Person wey pocket empty dey talk to official. No buy new card.",
      "Onye akpa ya tọgbọ chakoo na-agwa onye ọrụ okwu. Azụla kaadị ọhụrụ.",
      "Mutum mai aljihu fanko yana magana da jami'i. Kada ka saya sabon kati.",
      "Ẹni tí àpò rẹ̀ ṣófo ń bá òṣìṣẹ́ sọ̀rọ̀. Má ra káàdì tuntun.",
    ),
  },
  "pvc-vote": {
    src: "/intro/card-hands.jpg",
    alt: p(
      "A green card in the hands. No card, no vote.",
      "Green card dey for hand. No card, no vote.",
      "Kaadị akwụkwọ ndụ nọ n'aka. Kaadị adịghị, vootu adịghị.",
      "Koren kati yana hannu. Babu kati, babu ƙuri'a.",
      "Káàdì aláwọ̀ ewé wà lọ́wọ́. Káàdì kò sí, ìdìbò kò sí.",
    ),
  },
  transfer: {
    src: "/intro/move.jpg",
    alt: p(
      "A person with a bag and a green card walks from one house to another.",
      "Person with bag and green card dey waka from one house to another.",
      "Onye bu akpa na kaadị akwụkwọ ndụ na-esi n'otu ụlọ gaa n'ọzọ.",
      "Mutum mai jaka da koren kati yana tafiya daga gida ɗaya zuwa wani.",
      "Ẹni kan di àpò àti káàdì aláwọ̀ ewé ń rìn láti ilé kan sí òmíràn.",
    ),
  },
  unit: {
    src: "/poster/queue.jpg",
    alt: p(
      "People wait in a queue at their own polling unit, holding green cards.",
      "People dey wait for queue for their own unit, dem hold green card.",
      "Ndị mmadụ na-eche n'ahịrị n'ebe nke ha, ha jidere kaadị akwụkwọ ndụ.",
      "Mutane suna jira a layi a rukunin nasu, suna riƙe da koren kati.",
      "Àwọn ènìyàn ń dúró ní ìlà ní ibi tiwọn, wọ́n di káàdì aláwọ̀ ewé mú.",
    ),
  },
  hours: {
    src: "/intro/hours.jpg",
    alt: p(
      "The sun moves across the sky while people stay in the queue.",
      "Sun dey move and people still dey for queue.",
      "Anwụ na-aga n'eluigwe ka ndị mmadụ nọrọ n'ahịrị.",
      "Rana tana tafiya a sama yayin da mutane suke a layi.",
      "Oòrùn ń lọ lójú ọ̀run nígbà tí àwọn ènìyàn ṣì wà ní ìlà.",
    ),
  },
  steps: {
    src: "/poster/queue.jpg",
    alt: p(
      "The day starts in a queue, then a card check, a private mark, and the box.",
      "The day start for queue, then card check, private mark, and the box.",
      "Ụbọchị na-amalite n'ahịrị, wee nyochaa kaadị, akara nzuzo, na igbe.",
      "Rana tana farawa a layi, sai duba kati, alama a asirce, da akwati.",
      "Ọjọ́ bẹ̀rẹ̀ ní ìlà, lẹ́yìn náà àyẹ̀wò káàdì, àmì ní ìkọ̀kọ̀, àti àpótí.",
    ),
  },
  bvas: {
    src: "/poster/finger.jpg",
    alt: p(
      "A finger rests on a small green device. If the finger fails, the face is used.",
      "Finger dey for small green device. If finger fail, dem use face.",
      "Mkpịsị aka nọ na obere ngwaọrụ akwụkwọ ndụ. Ọ bụrụ na ọ daa, a na-eji ihu.",
      "Yatsa tana kan ƙaramin koren na'ura. Idan yatsa ya kasa, ana amfani da fuska.",
      "Ìka wà lórí ẹ̀rọ aláwọ̀ ewé kékeré. Bí ìka bá kùnà, wọ́n a lo ojú.",
    ),
  },
  secret: {
    src: "/poster/booth.jpg",
    alt: p(
      "A person marks a paper alone behind a curtain. Nobody watches.",
      "Person dey mark paper alone behind curtain. Nobody dey watch.",
      "Onye na-aka akwụkwọ naanị ya n'azụ ákwà mgbochi. Ọnweghị onye na-ele.",
      "Mutum yana yin alama a takarda shi kaɗai a bayan labule. Babu wanda ke kallo.",
      "Ẹni kan ń ṣàmì sí ìwé ní ẹ̀yìn aṣọ. Kò sí ẹni tó ń wò.",
    ),
  },
  force: {
    src: "/intro/no.jpg",
    alt: p(
      "A voter holds the paper close and raises a hand to say no. The other person steps back.",
      "Voter hold the paper close and raise hand to say no. The other person step back.",
      "Onye na-atụ vootu jidesie akwụkwọ, welie aka ikwụsị. Onye nke ọzọ laghachi azụ.",
      "Mai jefa ƙuri'a yana riƙe da takarda kuma ya ɗaga hannu ya ce a'a. Ɗayan ya ja da baya.",
      "Ẹni tó ń dìbò di ìwé mọ́ra, ó sì na ọwọ́ sókè láti sọ pé bẹ́ẹ̀kọ́. Ẹlòmíràn padà sẹ́yìn.",
    ),
  },
  assist: {
    src: "/poster/helper.jpg",
    alt: p(
      "An older person with a cane walks with a helper they chose. They hold one green card.",
      "Older person with stick dey walk with helper wey dem choose. Dem hold one green card.",
      "Onye okenye nwere mkpanaka na-eje ije na onye enyemaka ọ họọrọ. Ha jidere otu kaadị.",
      "Tsoho mai sandar taimako yana tafiya da mataimaki da ya zaɓa. Suna riƙe da kati ɗaya.",
      "Àgbà kan ní ọ̀pá ń rìn pẹ̀lú olùrànlọ́wọ́ tí ó yàn. Wọ́n di káàdì kan mú.",
    ),
  },
  women: {
    src: "/intro/women.jpg",
    alt: p(
      "A woman stands in the same queue as everyone else, holding her own card.",
      "Woman dey for the same queue like everybody, she hold her own card.",
      "Nwanyị nọ n'otu ahịrị na ndị ọzọ, ọ jidere kaadị nke ya.",
      "Mace tana cikin layi ɗaya da sauran mutane, tana riƙe da katinta.",
      "Obìnrin kan dúró ní ìlà kan náà pẹ̀lú àwọn yòókù, ó di káàdì tirẹ̀ mú.",
    ),
  },
  observers: {
    src: "/intro/watch.jpg",
    alt: p(
      "Two people watch the count from the side. They do not touch the papers.",
      "Two people dey watch the count from the side. Dem no touch the papers.",
      "Mmadụ abụọ na-ele ọnụ ọgụgụ site n'akụkụ. Ha anaghị emetụ akwụkwọ.",
      "Mutane biyu suna kallo daga gefe. Ba sa shafar takardu.",
      "Ènìyàn méjì ń wo ìkà láti ẹ̀gbẹ́. Wọn kò fọwọ́ kan àwọn ìwé.",
    ),
  },
  report: {
    src: "/intro/report.jpg",
    alt: p(
      "A voter tells an official about a problem. They speak calmly.",
      "Voter dey tell official about problem. Dem dey talk calm.",
      "Onye na-atụ vootu na-agwa onye ọrụ maka nsogbu. Ha na-ekwu nwayọọ.",
      "Mai jefa ƙuri'a yana gaya wa jami'i game da matsala. Suna magana cikin natsuwa.",
      "Ẹni tó ń dìbò ń sọ ìṣòro fún òṣìṣẹ́. Wọ́n ń sọ̀rọ̀ ní ìfarabalẹ̀.",
    ),
  },
  weather: {
    src: "/intro/rain.jpg",
    alt: p(
      "Rain falls, and people still wait under a cover with their cards.",
      "Rain dey fall, people still dey wait under cover with their card.",
      "Mmiri na-ezo, ndị mmadụ ka na-eche n'okpuru mkpuchi na kaadị ha.",
      "Ruwan sama yana sauka, mutane har yanzu suna jira a ƙarƙashin rufi da katunan su.",
      "Òjò ń rọ̀, àwọn ènìyàn ṣì ń dúró lábẹ́ ìbòòmu pẹ̀lú káàdì wọn.",
    ),
  },
  results: {
    src: "/poster/sheet.jpg",
    alt: p(
      "A sheet is on the wall. Neighbours look at it together.",
      "Sheet dey for wall. Neighbours dey look am together.",
      "Mpempe akwụkwọ nọ n'elu mgbidi. Ndị agbata obi na-ele ya ọnụ.",
      "Takarda tana bangon. Maƙwabta suna kallo tare.",
      "Ìwé kan wà lórí ògiri. Àwọn aládùúgbò ń wo ọ papọ̀.",
    ),
  },
  fake: {
    src: "/intro/phone.jpg",
    alt: p(
      "A phone shows a message with a cross on it. The person does not pay and does not open it.",
      "Phone show message with cross. The person no pay and no open am.",
      "Ekwentị na-egosi ozi nwere akara ngabiga. Onye ahụ anaghị akwụ ụgwọ, ọ naghị emepe ya.",
      "Waya tana nuna saƙo mai alamar gaci. Mutumin baya biya kuma baya buɗe shi.",
      "Fóònù fi ìránṣẹ́ hàn pẹ̀lú àmì ìkọ̀. Ẹni náà kò sanwó, kò sì ṣí i.",
    ),
  },
  phish: {
    src: "/intro/phone.jpg",
    alt: p(
      "A phone shows a message with a cross on it. The person does not pay and does not open it.",
      "Phone show message with cross. The person no pay and no open am.",
      "Ekwentị na-egosi ozi nwere akara ngabiga. Onye ahụ anaghị akwụ ụgwọ, ọ naghị emepe ya.",
      "Waya tana nuna saƙo mai alamar gaci. Mutumin baya biya kuma baya buɗe shi.",
      "Fóònù fi ìránṣẹ́ hàn pẹ̀lú àmì ìkọ̀. Ẹni náà kò sanwó, kò sì ṣí i.",
    ),
  },
  media: {
    src: "/poster/booth.jpg",
    alt: p(
      "The mark happens alone behind a curtain. Do not photograph the paper.",
      "The mark dey happen alone behind curtain. No snap the paper.",
      "Akara na-eme naanị n'azụ ákwà. E see akwụkwọ foto.",
      "Alamar tana faruwa a asirce a bayan labule. Kada ka ɗauki hoton takardar.",
      "Àmì ń ṣẹlẹ̀ ní ẹ̀yìn aṣọ nìkan. Má ya àwòrán ìwé náà.",
    ),
  },
};
