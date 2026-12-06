# Datasheet: AI4Elections synthetic starter slice used by VoteVoice Nigeria

1. **Motivation.** The hackathon published a fictional pack so teams can build without touching a live system. This app uses six of those files, short original education notes, and dated public INEC notices (PVC collection dates, contact centre, win rule).
2. **Composition.** Claims (300 JSONL), FAQ (20 CSV, answers blank), incidents (400 CSV), polling units (900 CSV), accessibility survey (500 CSV), results (900 CSV, used by the CSV analyser demo) and the held-out anomaly labels (used only for evaluation). Fields are listed in `data/synthetic/DATA_DICTIONARY.md`. Labels on claims: true, false, misleading, unverifiable. All rows are synthetic. No personal data. Party totals are never shown, to stay neutral; party columns are only used inside consistency checks.
3. **Collection process.** Published by the hackathon organisers as fictional data. States are real names used only for realism. LGAs and units are invented.
4. **Preprocessing.** Claim dates in the dashboard are assigned with a fixed hash because the file has no dates. That assignment is labelled in the interface. Groups smaller than 5 are hidden. Registered-voter totals on units are not shown.
5. **Uses.** Retrieval practice, inclusion charts, incident-category charts. Must not be used to infer a real election, rank a community, or train a sanctioning model.
6. **Distribution.** Kept in this prototype next to the app. The upstream pack is the hackathon repository. Version used: main branch files fetched for this build.
7. **Maintenance.** HIMFORWARD SYNAPTIX LIMITED. Report errors to contact@himforward.com. Browser notes are deleted when site data is cleared.
8. **Known limitations and biases.** Claim languages are English and Pidgin only. FAQ answers are empty, which the gap chart reports on purpose. Survey and incident distributions are simplified.
