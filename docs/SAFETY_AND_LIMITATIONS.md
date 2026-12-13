# Safety, Privacy and Limitations Statement

## 1. Compliance with hackathon rules
- [x] No live/institutional system accessed or tested
- [x] Only synthetic, public or authorised data
- [x] Nonpartisan; no persuasion or microtargeting
- [x] Human oversight for consequential decisions

## 2. Risk register
| Risk | Who could be harmed | Likelihood | Impact | Mitigation | Residual |
|---|---|---|---|---|---|
| False positive | A person whose message is treated as untrue | Medium | High | No automatic false label | Reviewer error |
| False negative | Voters who believe a stay-home rumour | Medium | High | Harm rank, link warning | Novel wording |
| Dialect bias | Speakers of Igbo, Hausa, Yoruba | High | Medium | Text in five languages; voice limited honestly | Fewer labelled claims |
| Re-identification | Someone who types a name | Low | High | No name field; numbers stripped; counts under 5 hidden | Device notes |
| Misuse | Someone who wants a campaign line | Medium | Medium | Refusal rules | Paraphrased requests |
| Adversarial evasion | A reworded rumour | High | Medium | Abstain | Determined attacker |
| AI hallucination | Voters | Medium | High | Facts-only prompt, fact ids validated, banned words, “I don’t know” | Awkward wording |
| Results misinformation | Everyone | High | High | Any winner or results claim is “Not verified – only INEC declares results” | Images of fake sheets |
| Over-reliance | A voter who skips the public website | Medium | High | Banner on every page | Habit |

## 3. Privacy and data protection
No account. Question and message text is sent to Google Gemini to write the answer but is not stored by VoteVoice. The database (Supabase, when connected) keeps only categories, figures, state and LGA; anon users can insert but not read rows; states with fewer than 5 reports are merged; rows are deleted after 90 days. Incident descriptions, photos and reading preferences stay in the browser. Privacy requests: contact@himforward.com.

## 4. Known limitations
Cannot verify photos or videos. Cannot see a real polling unit. Phone voice is English and Pidgin only. Yoruba, Hausa and Igbo clips cover all 22 guide cards (Igbo: 7 human recordings, 15 generated). Generated clips are synthetic voices and may mispronounce some words. AI text in Igbo, Hausa and Yoruba needs native review. The Result Sheet Checker checks arithmetic on figures a person types; it cannot read a sheet image or prove a sheet is genuine. The CSV rules flag rows for review, they do not prove wrongdoing. The claim file is fictional and templated. The language model can still phrase a fact awkwardly; the source line remains.

## 5. Conditions for further testing
A legal review, a security review, consented tests with voters with disabilities, and a licence for any non-synthetic corpus. No test against a live electoral system.

## 6. Statement
This prototype is not approved for operational electoral deployment. Signed: HIMFORWARD SYNAPTIX LIMITED, 6 December 2026.
