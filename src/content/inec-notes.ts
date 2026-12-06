import { p, type Pack } from "@/content/lang";

export const SHEET_TITLE: Pack = p(
  "Check a Result Sheet",
  "Check result sheet",
  "Lelee akwụkwọ mpụtara",
  "Duba takardar sakamako",
  "Ṣàyẹ̀wò ìwé àbájáde",
);

export const SHEET_INTRO: Pack = p(
  "Type the figures from a polling unit result sheet (Form EC8A). This page adds them up. It does not say who won.",
  "Type the numbers from polling unit result sheet (Form EC8A). This page go add dem. E no go talk who win.",
  "Dee ọnụọgụ ndị dị na akwụkwọ mpụtara ebe ntuliaka (Form EC8A). Ibe a na-agbakọ ha. Ọ naghị ekwu onye meriri.",
  "Rubuta lambobin da ke kan takardar sakamakon wurin zaɓe (Form EC8A). Wannan shafi yana ƙara su. Ba ya faɗin wanda ya yi nasara.",
  "Tẹ àwọn nọ́ńbà láti inú ìwé àbájáde ibi ìdìbò (Form EC8A). Ojú ìwé yìí ń kà wọ́n papọ̀. Kò sọ ẹni tó borí.",
);

export const SHEET_HOME: Pack = p(
  "Type the figures from a sheet. This is a check, not a result.",
  "Type the numbers from the sheet. Na check, no be result.",
  "Dee ọnụọgụ ndị dị na akwụkwọ. Nke a bụ nlele, ọ bụghị mpụtara.",
  "Rubuta lambobin da ke kan takarda. Wannan duba ne, ba sakamako ba.",
  "Tẹ àwọn nọ́ńbà láti inú ìwé. Èyí jẹ́ àyẹ̀wò, kì í ṣe àbájáde.",
);

export const REVIEW_ONLY: Pack = p(
  "This is a check for review only. It does not mean a result is wrong. Only INEC declares results.",
  "Na check for review only. E no mean say result wrong. Only INEC fit declare result.",
  "Nke a bụ naanị nlele maka nyocha. Ọ pụtaghị na mpụtara ezighi ezi. Naanị INEC na-ekwupụta mpụtara.",
  "Wannan duba ne don sake dubawa kawai. Ba ya nufin cewa sakamakon ya yi kuskure. INEC kawai ke sanar da sakamako.",
  "Èyí jẹ́ àyẹ̀wò fún àtúnyẹ̀wò nìkan. Kò túmọ̀ sí pé àbájáde kò tọ́. INEC nìkan ló lè kéde àbájáde.",
);

export const OFFICIAL_LEAD: Pack = p(
  "Official results:",
  "Official result:",
  "Mpụtara gọọmentị:",
  "Sakamakon hukuma:",
  "Àbájáde òṣìṣẹ́:",
);

export const ONLY_INEC: Pack = p(
  "Only INEC declares election results.",
  "Only INEC fit declare election result.",
  "Naanị INEC na-ekwupụta mpụtara ntuliaka.",
  "INEC kawai ke iya sanar da sakamakon zaɓe.",
  "INEC nìkan ló lè kéde àbájáde ìdìbò.",
);

export const ADDS_UP: Pack = p("Adds up", "E add up", "Ọ dabara", "Ya yi daidai", "Ó bá ara mu");
export const PLEASE_REVIEW: Pack = p(
  "Please review",
  "Abeg check am",
  "Biko lelee ya",
  "Don Allah a duba",
  "Jọ̀wọ́ ṣàyẹ̀wò",
);

export const TRY_SAMPLE: Pack = p("Try a sample", "Try sample", "Nwaa ihe atụ", "Gwada misali", "Gbìyànjú àpẹẹrẹ");
export const CHECK_SHEET: Pack = p(
  "Check this sheet",
  "Check this sheet",
  "Lelee akwụkwọ a",
  "Duba wannan takarda",
  "Ṣàyẹ̀wò ìwé yìí",
);
export const SAMPLE_NOTE: Pack = p(
  "Practice figures. They are made up. They are not a result. Press Check this sheet.",
  "Practice numbers. Dem made up. E no be result. Press Check this sheet.",
  "Ọnụọgụ omume. E mere ha. Ọ bụghị mpụtara. Pịa Lelee akwụkwọ a.",
  "Lambobin atisaye. An ƙirƙira su ne. Ba sakamako bane. Danna Duba wannan takarda.",
  "Nọ́ńbà ìdánwò. Èrò ni wọ́n. Kì í ṣe àbájáde. Tẹ Ṣàyẹ̀wò ìwé yìí.",
);

export const LABELS = {
  registered: p("Registered voters", "Voters wey register", "Ndị debanyere aha", "Masu rajista", "Àwọn tí wọ́n forúkọsílẹ̀"),
  accredited: p("Accredited voters", "Voters wey BVAS approve", "Ndị a kwadoro", "Masu izini", "Àwọn olùdìbò tí a fọwọ́sí"),
  issued: p("Ballots issued", "Ballot wey dem issue", "Akwụkwọ ntuliaka e nyere", "Takardun zaɓe da aka bayar", "Ìwé ìdìbò tí a fúnni"),
  unused: p("Unused ballots", "Ballot wey dem no use", "Akwụkwọ a na-ejighi", "Takardun da ba a yi amfani da su ba", "Ìwé tí a kò lò"),
  spoiled: p("Spoiled ballots", "Ballot wey spoil", "Akwụkwọ mebiri emebi", "Takardun da suka lalace", "Ìwé tí ó bàjẹ́"),
  rejected: p("Rejected ballots", "Ballot wey dem reject", "Akwụkwọ a jụrụ ajụ", "Takardun da aka ƙi", "Ìwé tí a kọ̀"),
  valid: p("Total valid votes", "Total valid votes", "Mkpụrụ vootu ziri ezi niile", "Jimillar kuri'u masu inganci", "Àpapọ̀ ìbò tó tọ́"),
} as const;

export const PARTY_NAME: Pack = p("Party name", "Party name", "Aha otu", "Sunan jam'iyya", "Orúkọ ẹgbẹ́");
export const PARTY_FIGURES: Pack = p("Votes in figures", "Votes for number", "Mkpụrụ na ọnụọgụ", "Kuri'u a lamba", "Ìbò ní nọ́ńbà");
export const PARTY_WORDS: Pack = p("Votes in words", "Votes for words", "Mkpụrụ n'okwu", "Kuri'u a rubutu", "Ìbò ní ọ̀rọ̀");
export const ADD_PARTY: Pack = p("Add a party", "Add another party", "Tinye otu ọzọ", "Ƙara jam'iyya", "Fi ẹgbẹ́ kún un");
export const REMOVE_PARTY: Pack = p("Remove", "Comot", "Wepụ", "Cire", "Yọ kúrò");
export const PARTY_HINT: Pack = p(
  "These names are only labels. This page does not say who won. Write the words as they appear on the sheet. English number words, such as “one hundred and forty”, can be checked.",
  "These names na only label. This page no go talk who win. Write the words as e dey for the sheet. English number words, like “one hundred and forty”, the page fit check.",
  "Aha ndị a bụ naanị akara. Ibe a anaghị ekwu onye meriri. Dee okwu dị ka o dị na akwụkwọ. Okwu ọnụọgụ Bekee, dị ka “one hundred and forty”, a pụrụ ịlele.",
  "Waɗannan sunaye alamomi ne kawai. Wannan shafi ba ya faɗin wanda ya yi nasara. Rubuta kalmomin kamar yadda suke kan takarda. Kalmomin Turanci, kamar “one hundred and forty”, za a iya dubawa.",
  "Àwọn orúkọ wọ̀nyí jẹ́ àmì nìkan. Ojú ìwé yìí kò sọ ẹni tó borí. Kọ àwọn ọ̀rọ̀ bí wọ́n ṣe wà lórí ìwé. Àwọn ọ̀rọ̀ nọ́ńbà Gẹ̀ẹ́sì, bíi “one hundred and forty”, ni a lè ṣàyẹ̀wò.",
);

export const PHOTO_LABEL: Pack = p("Optional photo", "Photo if you want", "Foto ma ọ dị mkpa", "Hoto idan kana so", "Fọ́tò tí kò pọndandan");
export const PHOTO_STAYS: Pack = p(
  "The photo stays on this phone. It is not uploaded.",
  "The photo dey for this phone. E no upload.",
  "Foto ahụ nọ na ekwentị a. A naghị ebugo ya.",
  "Hoton yana kan wannan waya. Ba a loda shi ba.",
  "Fọ́tò náà wà lórí fóònù yìí. A kò gbe e sókè.",
);
export const PHOTO_FOUND: Pack = p(
  "Photo details found",
  "Photo details dey",
  "Achọpụtara nkọwa foto",
  "An sami bayanan hoto",
  "A rí àlàyé fọ́tò",
);
export const PHOTO_NONE: Pack = p(
  "No photo details found",
  "Photo details no dey",
  "Achọtaghị nkọwa foto",
  "Ba a sami bayanan hoto ba",
  "A kò rí àlàyé fọ́tò",
);
export const PHOTO_HINT: Pack = p(
  "Some phones remove photo details before the picture opens here.",
  "Some phone go remove photo details before the picture open here.",
  "Ụfọdụ ekwentị na-ewepụ nkọwa foto tupu foto ahụ emepee ebe a.",
  "Wasu wayoyi suna cire bayanan hoto kafin hoton ya buɗe a nan.",
  "Àwọn fóònù kan máa ń yọ àlàyé fọ́tò kúrò kí fọ́tò tó ṣí níhìn.",
);
export const DEVICE: Pack = p("Device", "Phone", "Ngwaọrụ", "Na'ura", "Ẹ̀rọ");
export const WHEN: Pack = p("Date and time", "Date and time", "Ụbọchị na oge", "Rana da lokaci", "Ọjọ́ àti àkókò");
export const WHERE: Pack = p("Location", "Place", "Ebe", "Wuri", "Ibi");
export const PHOTO_ALT: Pack = p(
  "Photo on this phone. Not uploaded.",
  "Photo for this phone. E no upload.",
  "Foto nọ na ekwentị a. Ebugoghị ya.",
  "Hoto a kan wannan waya. Ba a loda shi ba.",
  "Fọ́tò lórí fóònù yìí. A kò gbe e sókè.",
);

export const MARK_CORRECTIONS: Pack = p(
  "I saw corrections or overwriting",
  "I see correction or where dem write on top",
  "Ahụrụ m ndozi ma ọ bụ ihe e dere n’elu",
  "Na ga gyara ko rubutu a kan wani",
  "Mo rí àtúnṣe tàbí ohun tí a kọ lórí òmíràn",
);
export const MARK_SIGNATURES: Pack = p(
  "Signatures are missing",
  "Signature no dey",
  "Mbinye aka adịghị",
  "Sa hannu babu",
  "Àwọn ìbúwọ́lù kò sí",
);
export const MARKED_CORRECTIONS: Pack = p(
  "You marked corrections or overwriting.",
  "You mark correction or where dem write on top.",
  "Ị kara akara ndozi ma ọ bụ ihe e dere n’elu.",
  "Ka yi alama gyara ko rubutu a kan wani.",
  "O sàmì sí àtúnṣe tàbí ohun tí a kọ lórí òmíràn.",
);
export const MARKED_SIGNATURES: Pack = p(
  "You marked missing signatures.",
  "You mark say signature no dey.",
  "Ị kara akara na mbinye aka adịghị.",
  "Ka yi alama cewa sa hannu babu.",
  "O sàmì sí pé àwọn ìbúwọ́lù kò sí.",
);

export const CHECK_TITLES = {
  parties: p(
    "Party votes add up to the total valid votes",
    "Party votes add up to the total valid votes",
    "Mkpụrụ vootu otu na-agbakọ na mkpụrụ vootu ziri ezi niile",
    "Kuri'un jam'iyyu sun yi daidai da jimillar kuri'u masu inganci",
    "Àwọn ìbò ẹgbẹ́ bá àpapọ̀ ìbò tó tọ́ mu",
  ),
  used: p(
    "Used ballots equal valid votes plus rejected plus spoiled",
    "Ballot wey dem use equal valid votes plus rejected plus spoiled",
    "Akwụkwọ e ji mee vootu hà nhata vootu ziri ezi, nke a jụrụ, na nke mebiri",
    "Takardun da aka yi amfani da su sun yi daidai da kuri'u masu inganci, wadanda aka ƙi, da wadanda suka lalace",
    "Ìwé tí a lò dọ́gba mọ́ ìbò tó tọ́, èyí tí a kọ̀, àti èyí tí ó bàjẹ́",
  ),
  issued: p(
    "Ballots issued equal used ballots plus unused ballots",
    "Ballot wey dem issue equal ballot wey dem use plus ballot wey dem no use",
    "Akwụkwọ e nyere hà nhata nke e ji mee vootu na nke a na-ejighi",
    "Takardun da aka bayar sun yi daidai da wadanda aka yi amfani da su da wadanda ba a yi amfani da su ba",
    "Ìwé tí a fúnni dọ́gba mọ́ èyí tí a lò àti èyí tí a kò lò",
  ),
  usedCap: p(
    "Used ballots are not more than accredited voters",
    "Ballot wey dem use no pass accredited voters",
    "Akwụkwọ e ji mee vootu akaghị ndị a kwadoro",
    "Takardun da aka yi amfani da su ba su fi masu izini yawa ba",
    "Ìwé tí a lò kò ju àwọn olùdìbò tí a fọwọ́sí lọ",
  ),
  accredCap: p(
    "Accredited voters are not more than registered voters",
    "Accredited voters no pass registered voters",
    "Ndị a kwadoro akaghị ndị debanyere aha",
    "Masu izini ba su fi masu rajista yawa ba",
    "Àwọn olùdìbò tí a fọwọ́sí kò ju àwọn tí wọ́n forúkọsílẹ̀ lọ",
  ),
} as const;

export const WORDS_TITLE: Pack = p(
  "Figures match the words",
  "The number match the words",
  "Ọnụọgụ dabara n'okwu",
  "Lamba ta dace da rubutu",
  "Nọ́ńbà bá ọ̀rọ̀ mu",
);

export const MISSING_NUMBER: Pack = p(
  "A figure is missing, or it is not a whole number.",
  "One number no dey, or e no be whole number.",
  "Otu ọnụọgụ adịghị, ma ọ bụ ọ bụghị ọnụọgụ zuru oke.",
  "Wani lamba bai cika ba, ko ba lamba ɗaya ba ce.",
  "Nọ́ńbà kan kò sí, tàbí kì í ṣe nọ́ńbà odidi.",
);

export const NO_PARTIES: Pack = p(
  "No party votes entered.",
  "You never type any party vote.",
  "E tinyeghị mkpụrụ vootu otu ọ bụla.",
  "Ba a shigar da kuri'un jam'iyya ba.",
  "A kò tẹ ìbò ẹgbẹ́ kankan.",
);

export const WORDS_UNREAD: Pack = p(
  "The words could not be read. On the sheet they are often in English, such as “one hundred and forty”.",
  "The page no fit read the words. For the sheet, e dey often for English, like “one hundred and forty”.",
  "A gụghị okwu ndị ahụ. Na akwụkwọ, ha na-adịkarị na Bekee, dị ka “one hundred and forty”.",
  "Ba a iya karanta kalmomin ba. A kan takarda, sau da yawa suna Turanci, kamar “one hundred and forty”.",
  "A kò lè ka àwọn ọ̀rọ̀ náà. Lórí ìwé, wọ́n sábà máa ń jẹ́ Gẹ̀ẹ́sì, bíi “one hundred and forty”.",
);

export const VOTER_TITLE: Pack = p(
  "My name is not in the register / Voter not found",
  "My name no dey for the register / Voter not found",
  "Aha m adịghị na rejista / Achọtaghị onye ntuliaka",
  "Sunana ba ya cikin rajista / Ba a sami mai zaɓe ba",
  "Orúkọ mi kò sí nínú àkọsílẹ̀ / A kò rí olùdìbò",
);

export const VOTER_STEPS: Pack[] = [
  p(
    "Check again on INEC’s voter verification page.",
    "Check again for INEC voter verification page.",
    "Lelee ọzọ na ibe nkwenye onye ntuliaka nke INEC.",
    "Sake duba a shafin tabbatar da mai zaɓen INEC.",
    "Tún ṣàyẹ̀wò lórí ojú òpó ìjẹ́rìísí olùdìbò INEC.",
  ),
  p(
    "Visit your ward or your LGA INEC office. Take your PVC or your registration slip.",
    "Go your ward or your LGA INEC office. Carry your PVC or your registration slip.",
    "Gaa ward gị ma ọ bụ ụlọ ọrụ INEC LGA gị. Were PVC gị ma ọ bụ slip ndebanye aha gị.",
    "Je ka ward ɗinka ko ofishin INEC na LGA ɗinka. Ɗauki PVC ɗinka ko slip ɗin rajista.",
    "Lọ sí wọ́dù rẹ tàbí ọ́fíìsì INEC LGA rẹ. Mú PVC rẹ tàbí ìwé ìforúkọsílẹ̀ rẹ.",
  ),
  p(
    "Call the INEC Citizens Contact Centre on 0700-2255-4632 (0700-CALL-INEC), 0908 444 4333 or 0905 085 8629. Or email iccc@inec.gov.ng. Open 9am to 5pm, Monday to Friday, and 24 hours on election days.",
    "Call INEC Citizens Contact Centre for 0700-2255-4632 (0700-CALL-INEC), 0908 444 4333 or 0905 085 8629. Or send email to iccc@inec.gov.ng. Dem open 9am to 5pm, Monday to Friday, and 24 hours for election day.",
    "Kpọọ INEC Citizens Contact Centre na 0700-2255-4632 (0700-CALL-INEC), 0908 444 4333 ma ọ bụ 0905 085 8629. Ma ọ bụ zipu email na iccc@inec.gov.ng. Ha na-arụ ọrụ site n’elekere 9 nke ụtụtụ ruo elekere 5 nke ehihie, Mọnde ruo Fraịde, na awa 24 n’ụbọchị ntuliaka.",
    "Kira INEC Citizens Contact Centre a 0700-2255-4632 (0700-CALL-INEC), 0908 444 4333 ko 0905 085 8629. Ko aika imel zuwa iccc@inec.gov.ng. Suna aiki daga ƙarfe 9 na safe zuwa ƙarfe 5 na yamma, Litinin zuwa Juma'a, kuma awa 24 a ranakun zaɓe.",
    "Pe INEC Citizens Contact Centre ní 0700-2255-4632 (0700-CALL-INEC), 0908 444 4333 tàbí 0905 085 8629. Tàbí fi ímeèlì ránṣẹ́ sí iccc@inec.gov.ng. Wọ́n ń ṣiṣẹ́ láti agogo mẹ́sànán òwúrọ̀ sí agogo márùn-ún ọ̀sán, Ọjọ́ Ajé sí Ọjọ́ Ẹtì, àti wákàtí mẹ́rìnlélógún ní ọjọ́ ìdìbò.",
  ),
  p(
    "The final certified Register of Voters is published on Tuesday 15 December 2026. Check again after that date.",
    "Final certified Register of Voters go come out Tuesday 15 December 2026. Check again after that day.",
    "A ga-ebipụta rejista ikpeazụ e kwadoro nke ndị ntuliaka na Tuzdee 15 December 2026. Lelee ọzọ mgbe ụbọchị ahụ gasịrị.",
    "Za a buga rajistar masu zaɓe ta ƙarshe da aka tabbatar a Talata 15 December 2026. Sake duba bayan wannan ranar.",
    "A ó tẹ jáde àkọsílẹ̀ olùdìbò tó ṣẹ̀ṣẹ̀ tí a fọwọ́sí ní Ọjọ́ Ìṣẹ́gun 15 December 2026. Tún ṣàyẹ̀wò lẹ́yìn ọjọ́ yẹn.",
  ),
];

export const PVC_TITLE: Pack = p(
  "PVC collection",
  "PVC collection",
  "Ịnata kaadị PVC",
  "Karɓar PVC",
  "Gbígba káàdì PVC",
);

export const PVC_BODY: Pack = p(
  "PVC collection at wards (Registration Areas): Monday 7 to Sunday 13 December 2026, 9am to 3pm every day. Then at INEC LGA offices (Area Council offices in the FCT): Monday 14 to Thursday 31 December 2026, not on public holidays. You must collect your PVC yourself. No one can collect a card for another person. If you transferred your polling unit, you can download your PVC on inecnigeria.org from 7 December 2026.",
  "PVC collection for ward (Registration Area): Monday 7 to Sunday 13 December 2026, 9am to 3pm every day. After that, for INEC LGA office (Area Council office for FCT): Monday 14 to Thursday 31 December 2026. Public holiday no enter. You must collect your PVC yourself. Nobody fit collect card for another person. If you transfer your polling unit, you fit download your PVC for inecnigeria.org from 7 December 2026.",
  "Ịnata PVC na ward (ebe ndebanye aha): Mọnde 7 ruo Sọnde 13 December 2026, elekere 9 nke ụtụtụ ruo elekere 3 nke ehihie kwa ụbọchị. Mgbe ahụ gasịrị, na ụlọ ọrụ INEC LGA (ụlọ ọrụ Area Council na FCT): Mọnde 14 ruo Tọzdee 31 December 2026, ọ bụghị n’ụbọchị ezumike gọọmentị. Ị ga-anata PVC gị n’onwe gị. O nweghị onye nwere ike ịnata kaadị maka onye ọzọ. Ọ bụrụ na ị bufere ebe ntuliaka gị, ị nwere ike ibudata PVC gị na inecnigeria.org site na 7 December 2026.",
  "Karɓar PVC a wad (wuraren rajista): Litinin 7 zuwa Lahadi 13 December 2026, daga ƙarfe 9 na safe zuwa ƙarfe 3 na rana kowace rana. Sannan a ofisoshin INEC na LGA (ofisoshin Area Council a FCT): Litinin 14 zuwa Alhamis 31 December 2026, banda ranakun hutu na jama'a. Dole ne ka karɓi PVC ɗinka da kanka. Babu wanda zai iya karɓar kati don wani mutum. Idan ka canza wurin zaɓenka, za ka iya sauke PVC ɗinka a inecnigeria.org daga 7 December 2026.",
  "Gbígba PVC ní àwọn wọ́dù (àgbègbè ìforúkọsílẹ̀): Ọjọ́ Ajé 7 sí Ọjọ́ Àìkú 13 December 2026, agogo mẹ́sànán òwúrọ̀ sí agogo mẹ́ta ọ̀sán lójoojúmọ́. Lẹ́yìn náà ní àwọn ọ́fíìsì INEC LGA (ọ́fíìsì Area Council ní FCT): Ọjọ́ Ajé 14 sí Ọjọ́ Bọ̀ 31 December 2026, àyàfi àwọn ọjọ́ ìsinmi ìjọba. O gbọ́dọ̀ gba PVC rẹ fúnra rẹ. Kò sí ẹni tó lè gba káàdì fún ẹlòmíràn. Tí o bá ti darí ibi ìdìbò rẹ, o lè gba PVC rẹ sílẹ̀ lórí inecnigeria.org láti 7 December 2026.",
);

export const CONFIRM_DATES: Pack = p(
  "Always confirm dates on inecnigeria.org.",
  "Always confirm dates on inecnigeria.org.",
  "Kwenye ụbọchị na inecnigeria.org oge niile.",
  "Koyaushe tabbatar da kwanakin a inecnigeria.org.",
  "Máa jẹ́rìísí àwọn ọjọ́ lórí inecnigeria.org nígbà gbogbo.",
);

export const REPORT_TITLE: Pack = p(
  "Where to report officially",
  "Where to report for official side",
  "Ebe a ga-akọ akụkọ n'ụzọ gọọmentị",
  "Inda za a kai rahoto na hukuma",
  "Ibi tí a ti lè jábọ̀ lọ́nà òṣìṣẹ́",
);

export const REPORT_BODY: Pack = p(
  "Send an official report to INEC. You can also contact an accredited election observer group. INEC lists observer groups on its observer portal.",
  "Send official report to INEC. You fit also contact election observer group wey INEC don accredit. INEC dey list the groups for im observer portal.",
  "Zipu akụkọ gọọmentị na INEC. Ị nwekwara ike ịkpọtụrụ otu ndị na-elekọta ntuliaka nke INEC kwadoro. INEC depụtara otu ndị a na ọnụ ụzọ ndị na-ekiri ya.",
  "Aika rahoto na hukuma zuwa INEC. Hakanan za ka iya tuntubar ƙungiyar masu lura da zaɓe da INEC ya amince. INEC ya jera ƙungiyoyin a shafinsa na masu lura.",
  "Fi ìròyìn òṣìṣẹ́ ránṣẹ́ sí INEC. O tún lè kàn sí ẹgbẹ́ alábojútó ìdìbò tí INEC fọwọ́sí. INEC ṣe àkójọ àwọn ẹgbẹ́ náà lórí ojú òpó alábojútó rẹ̀.",
);

export const INEC_SITE: Pack = p("INEC", "INEC", "INEC", "INEC", "INEC");
export const OBSERVER_SITE: Pack = p(
  "Accredited observer groups",
  "Observer groups wey INEC accredit",
  "Otu ndị na-ekiri nke a kwadoro",
  "Ƙungiyoyin masu lura da aka amince",
  "Àwọn ẹgbẹ́ alábojútó tí a fọwọ́sí",
);

export const DANGER_LINE: Pack = p(
  "In danger? Call the police emergency line.",
  "You dey for danger? Call police emergency line.",
  "Ị nọ n'ihe ize ndụ? Kpọọ ahịrị mberede ndị uwe ojii.",
  "Kana cikin haɗari? Kira layin gaggawa na 'yan sanda.",
  "Ṣé ewu ń bẹ? Pe ìlà pàjáwìrì ọlọ́pàá.",
);

