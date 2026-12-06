# VoteVoice Nigeria
> A neutral, multilingual helper that explains Nigerian voting steps and checks a pasted rumour against saved notes and a synthetic claim index. **Tracks:** 1–5 | **Team:** HIMFORWARD SYNAPTIX LIMITED | **Status:** Prototype

## Problem
Voters who are new, older, or reading in a second language meet dense instructions, while WhatsApp rumours travel faster than corrections. See [docs/PROBLEM_STATEMENT.md](docs/PROBLEM_STATEMENT.md).

## What it does (and does not do)
- Does: explain registration, PVC collection, election-day steps and rights in English, Pidgin, Igbo, Hausa and Yoruba; match a message to the synthetic claim pack; queue low-confidence and “false” suggestions for a person; show anonymous counts.
- Does NOT: declare results, store names or phone numbers, connect to any electoral system, or take a side.

## Quick start
```bash
npm install
npm run dev
```
Open the home screen. Optional server keys belong in the environment, never in git. See `.env.example`.

```bash
npm run evaluate
```
Writes [docs/EVALUATION_REPORT.md](docs/EVALUATION_REPORT.md). No key required.

Tested with Node 22.

## Data
Synthetic starter files in `data/synthetic/` (claims, FAQ, incidents, polling units, accessibility survey) plus short public-education notes inside the app. No voter register. See [docs/DATASHEET.md](docs/DATASHEET.md).

## How it works
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Claim matching is deterministic. A server language model may only reword a fact that was already selected.

## Safety
[docs/SAFETY_AND_LIMITATIONS.md](docs/SAFETY_AND_LIMITATIONS.md). Human review queue is in the app. This prototype is not approved for operational use.

## Accessibility and languages
English, Nigerian Pidgin, Igbo, Hausa, Yoruba. Large text, high contrast, simple-words mode, low-data mode. Spoken playback for English and Pidgin only.

## Team
HIMFORWARD SYNAPTIX LIMITED, Enugu, Nigeria.

## Licence and acknowledgements
Original interface and illustrations for this prototype. Starter data is the AI4Elections synthetic pack. Figtree and Fraunces are under the SIL Open Font License. See the in-app Credits page.
