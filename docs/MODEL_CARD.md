# Model / System Card: VoteVoice Nigeria

## Summary
Retrieval and rules, plus Google Gemini (server-side) grounded on saved voter-education facts and confirmed INEC notices. Gemini rewords matched facts, answers gaps only when it can cite a fact id that exists, suggests rumour labels that must cite a fact, and explains result-sheet checks in plain words. Version: hackathon prototype, 6 December 2026. Authors: HIMFORWARD SYNAPTIX LIMITED.

## Intended use
Voters learning the steps in five languages. Fact-checkers triaging claims. Observers and journalists checking result-sheet arithmetic and polling-unit CSV files. **Out of scope:** declaring results, telling someone who to vote for, profiling a person, or checking a live register.

## Training and data
No model was trained or fine-tuned. Gemini is used as provided by Google, with a neutrality system prompt. The index is the 300-row synthetic claim file. Education answers are short original summaries. See DATASHEET.md. Languages in the claim file: English and Pidgin. Igbo, Hausa and Yoruba are in the FAQ questions and the education notes, not in labelled claims.

## Evaluation
See EVALUATION_REPORT.md. The results CSV rules found all 42 injected anomalies in the synthetic results file with no false alarms. Exact hold-out accuracy is high because the starter file repeats templates. Paraphrase causes some abstentions. That is the safer failure.

## Error analysis
A templated sibling can make a new wording look settled when it is only similar. A person can be harmed if a “true” badge is read as an official clearance. The screen says it is not a ruling. False negatives become “not sure”, which delays a correction but avoids a wrongful false stamp.

## Fairness and bias
Pidgin is in the claim file. Igbo, Hausa and Yoruba questions rely on the education notes and may abstain more often. Voice output uses the phone voice for English and Pidgin, human Igbo and Hausa recordings, and generated Igbo (Gemini TTS), Yoruba (Meta MMS-TTS) and Hausa (Murya) clips checked with MMS speech recognition (mean character error about 6% for Yoruba and Hausa, about 10% for Igbo); see VOICE_CLIPS.md. Gemini output in Igbo, Hausa and Yoruba needs native-speaker review.

## Uncertainty and abstention
Confidence is a scaled match score, reduced when the top two claims are close. Below 0.42 the app abstains. False and unverifiable labels always go to review.

## Human oversight
The review queue sorts by a harm score (disruption and violence language rank higher). Override is “confirm suggestion” or “set aside” on the device. There is no remote audit log in this prototype.

## Ethical and legal considerations
Non-partisan by design. No voter register, NIN, card number or phone number. NDPA note is in the app. Misuse as a censorship tool is a risk; the abstention rule is the mitigation.

## Maintenance
Contact: contact@himforward.com. Re-run `npm run evaluate` and `npm test` after any matcher or rule change. Update the confirmed INEC notices in `src/content/ai-policy.ts` when INEC publishes new dates.
