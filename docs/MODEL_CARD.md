# Model / System Card: VoteVoice Nigeria

## Summary
A retrieval-and-rules prototype with an optional language model that only rewords selected facts. Version: hackathon prototype, 23 November 2026. Authors: HIMFORWARD SYNAPTIX LIMITED.

## Intended use
Voters learning the steps. Fact-checkers triaging synthetic-style claims. **Out of scope:** declaring results, telling someone who to vote for, profiling a person, or checking a live register.

## Training and data
No model was trained. The index is the 300-row synthetic claim file. Education answers are short original summaries. See DATASHEET.md. Languages in the claim file: English and Pidgin. Igbo, Hausa and Yoruba are in the FAQ questions and the education notes, not in labelled claims.

## Evaluation
See EVALUATION_REPORT.md. Exact hold-out accuracy is high because the starter file repeats templates. Paraphrase causes some abstentions. That is the safer failure.

## Error analysis
A templated sibling can make a new wording look settled when it is only similar. A person can be harmed if a “true” badge is read as an official clearance. The screen says it is not a ruling. False negatives become “not sure”, which delays a correction but avoids a wrongful false stamp.

## Fairness and bias
Pidgin is in the claim file. Igbo, Hausa and Yoruba questions rely on the education notes and may abstain more often. Voice output is only offered for English and Pidgin.

## Uncertainty and abstention
Confidence is a scaled match score, reduced when the top two claims are close. Below 0.42 the app abstains. False and unverifiable labels always go to review.

## Human oversight
The review queue sorts by a harm score (disruption and violence language rank higher). Override is “confirm suggestion” or “set aside” on the device. There is no remote audit log in this prototype.

## Ethical and legal considerations
Non-partisan by design. No voter register, NIN, card number or phone number. NDPA note is in the app. Misuse as a censorship tool is a risk; the abstention rule is the mitigation.

## Maintenance
Contact: contact@himforward.com. Re-run `npm run evaluate` after any matcher change.
