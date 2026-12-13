# VoteVoice Nigeria

> Neutral, voice-first election guidance for every Nigerian voter, in English, Pidgin, Igbo, Hausa and Yoruba. **Track:** 3 – Inclusive and Multilingual Civic Tech | **Team:** HIMFORWARD SYNAPTIX LIMITED (Enugu) | **Status:** Prototype

**Live demo:** https://votevoice-nigeria.vercel.app

## Problem
First-time voters, older people, rural voters, people with disabilities and people who read with difficulty meet election steps in dense English, while rumours move faster on WhatsApp than corrections do. Key dates are easy to miss: PVC collection runs at wards from 7 to 13 December 2026 and at INEC LGA offices from 14 to 31 December 2026, and the Presidential and National Assembly elections hold on 16 January 2027. See [docs/PROBLEM_STATEMENT.md](docs/PROBLEM_STATEMENT.md).

## What it does (and does not do)
**Does**
- Explains registration, PVC collection, Voter Not Found, election day, rights and inclusion support in five languages, with Listen buttons, large text, high contrast, easy words and low-data mode.
- **Ask VoteVoice:** answers questions from saved voter-education facts and confirmed INEC notices. Google Gemini words the answer in the chosen language, cites its sources and says “I don’t know” when the facts do not cover the question.
- **Check a rumour:** compares a forwarded message with confirmed facts and the synthetic claim pack. Neutral “for review” labels, sources, fake-link warnings. Any message that claims a winner or a result is always marked *Not verified – only INEC declares election results*.
- **Result Sheet Checker:** arithmetic checks on figures typed from a polling-unit result sheet (party sums, ballots issued, accredited ≤ registered, figures vs words), a plain-language Gemini explanation, Listen in English and Pidgin, and an on-device photo metadata reader.
- **Insights:** live anonymous counts from the database (or the device), charts with values, axis titles and a note on how each figure is counted; in-browser analysis of a polling-unit results CSV (totals, turnout, consistency flags, flagged-rows download); synthetic starter-pack trends; an AI weekly brief marked “review before use”.
- **Report an incident:** anonymous category, state, LGA and hour only, plus where to report officially.
- Countdown to 16 January 2027, How a President wins simulator, results guide with a demo IReV upload tracker, Register Watch explainer, WhatsApp share cards.

**Does NOT**
- Declare, predict or rank results or candidates, or tell anyone who to vote for.
- Connect to any live INEC system, voter register, BVAS or IReV.
- Store names, phone numbers, VINs, PVC numbers, NINs, photos, message text or exact GPS.
- Make final decisions: every label is a suggestion for review, not a ruling.

## Demo
Three-minute path: open `/judges` on the live demo. Screenshots are in [docs/screenshots](docs/screenshots).

## Quick start
```bash
git clone https://github.com/HIMFORWARD-1/votevoice-nigeria.git && cd votevoice-nigeria
npm install
export GEMINI_API_KEY=your-key          # optional; without it answers come from saved facts
export SUPABASE_URL=https://xxxx.supabase.co SUPABASE_ANON_KEY=your-anon-key   # optional
npm run dev                             # http://localhost:8080
npm test && npm run typecheck && npm run lint && npm run build
npm run evaluate                        # rebuilds the claim-matching evaluation report
```
Expected result: the app opens on the home page with the countdown. Tested on Ubuntu Linux with Node.js 24. See [.env.example](.env.example) for every variable. Python notebooks from the starter repository still run with `pip install -r requirements.txt`.

### Database (optional)
1. Create a free Supabase project.
2. Open the SQL editor and run [supabase/migrations/0001_votevoice_schema.sql](supabase/migrations/0001_votevoice_schema.sql).
3. Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` to the hosting environment and redeploy.

Details: [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md). Without a database the app keeps working and stores records in the browser.

## Data
Only synthetic, public or authorised data. The AI4Elections synthetic starter pack (`data/synthetic/`): claims, FAQ, incidents, polling units, results, accessibility survey. Confirmed public INEC notices (dates, PVC collection, contact centre), dated and cited in `src/content/ai-policy.ts`. Third-party analysis is labelled “according to …” with a date and link. See [docs/DATASHEET.md](docs/DATASHEET.md). **No personal or live-system data.**

## How it works
TanStack Start (React 19) app with server functions, deployed on Vercel. Google Gemini runs on the server only, behind a neutrality system prompt, with the most capable model first and faster models as fallback. Supabase Postgres stores anonymous rows with insert-only row level security; charts read merged counts through one function. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/MODEL_CARD.md](docs/MODEL_CARD.md) and [docs/METHODOLOGY.md](docs/METHODOLOGY.md).

## Results
| Metric | Value | Test set | Notes |
|---|---|---|---|
| Results CSV anomaly detection: precision | 100% (42/42) | `results_synthetic.csv`, 900 units, vs `anomaly_labels_HELD_OUT.csv` | Labels were not used to build the rules |
| Results CSV anomaly detection: recall | 100% (42/42) | same | All 5 anomaly types found |
| Claim matching: exact hold-out accuracy | 100% (58/58) | 20% hash hold-out of 300 synthetic claims | Template siblings inflate this; see report |
| Hold-out false claims sent to human review | 15/15 | same | No automatic “false” label |
| Unit tests | 19 passing | `npm test` | Records privacy, CSV analysis, sheet sums, metadata, countdown, win rule |

Full details: [docs/EVALUATION_REPORT.md](docs/EVALUATION_REPORT.md).

## Safety, privacy and limitations
See [docs/SAFETY_AND_LIMITATIONS.md](docs/SAFETY_AND_LIMITATIONS.md). Human oversight points: every rumour verdict is “for review”, results claims are never judged, the weekly brief is marked “review before use”, and incident rows are unverified citizen reports.

## Accessibility and languages
English, Nigerian Pidgin, Igbo, Hausa and Yoruba. Phone voice for English and Pidgin. Recorded clips on 22 cards: Yoruba on all 22 (generated male voice), Hausa on all 22 (8 human recordings, 14 generated female voice), Igbo on all 22 (7 human recordings, 15 generated female voice), plus Igbo clips for the other listen texts. See [docs/VOICE_CLIPS.md](docs/VOICE_CLIPS.md). Large text, high contrast, easy-words mode, keyboard and screen-reader labels (WCAG 2.1 AA as the target, not yet audited), low-data mode, offline saved facts and a printable community poster.

## Team and contributions
Ugwu Tochi Peace – founder, product and health information lead (GitHub: HIMFORWARD-1), HIMFORWARD SYNAPTIX LIMITED, Enugu.

## Licence and acknowledgements
Code: MIT ([LICENSE](LICENSE)). Documentation and synthetic data: CC BY 4.0, as set by the AI4Elections starter repository. Starter materials © Rise Networks AI4Elections Hackathon ([original README](docs/AI4ELECTIONS_TEMPLATE_README.md)). Built with AI-assisted development tools; Google Gemini powers answers at run time.
