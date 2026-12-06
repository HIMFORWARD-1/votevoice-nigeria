# Architecture and Technical Design

## 1. Overview
VoteVoice Nigeria is a mobile-first web app. Voters read guides and check messages. Fact-checkers use the same matcher plus a review queue and a counts dashboard.

```mermaid
flowchart LR
  U[Voter or reviewer] --> UI[React app]
  UI --> Facts[Saved education notes]
  UI --> Index[Synthetic claim index]
  UI --> API[Server functions]
  API --> LLM[Gemini or host model]
  API --> Hook[SMS or WhatsApp webhook]
  UI --> Q[Review queue on device]
```

## 2. Components
| Component | Responsibility | Tech | Owner |
|---|---|---|---|
| Guides | Steps, rights, inclusion | React | App |
| Matcher | Score a message against claims | TypeScript | App |
| Server functions | Reword a selected fact, rate-limit | TanStack Start | App |
| Webhook | Short reply for SMS-style input | Route handler | App |
| Insights | Counts, filters, CSV, PDF | Recharts | App |
| Review queue | Harm order, confirm or set aside | Browser storage | Reviewer |

## 3. Data flow
A question is cleaned (length, scripts, links). The app picks facts locally. Only those sentences go to the model. If nothing matches, the model is not asked. Rumour decisions come from the matcher, not from the model. Phone numbers are not stored. Incident text stays on the device. Counts under 5 are hidden on the dashboard.

## 4. Models and logic
No trained classifier. Retrieval is fuzzy token recall, character trigrams and token overlap. Abstain below 0.42. The product also abstains when the nearest synthetic label is false or unverifiable. The language model is optional wording only.

## 5. Human oversight points
Review queue, “Report a wrong answer” (category only), and the weekly brief marked “review before use”. If no person is available, false suggestions stay on “Not sure”.

## 6. Security and privacy design
| Threat | Component | Mitigation | Residual risk |
|---|---|---|---|
| Spoofing | Webhook | Optional token | Token unset in demo |
| Tampering | Input | Strip tags, block scripts | Novel phrasing |
| Repudiation | Reports | Unverified label | Notes are local |
| Info disclosure | Server | No question log, keys in env | Device storage |
| Denial of service | API | In-memory rate limit | Resets on restart |
| Elevation | Prompts | Facts-only, politics refusal | Prompt injection |

No login. HTTPS and a content security policy are set for deploy. The policy allows the preview shell.

## 7. Deployment and operations
`npm run dev` for local use. `npm run evaluate` rebuilds the evaluation report. Guides work after the app has loaded even if the network drops. The model needs a network.

## 8. Scalability and sustainability
The claim index is hundreds of rows and runs in the browser. A real deployment would move the queue to a reviewed store, keep the same abstention rule, and still avoid live electoral systems.

## 9. Decisions log
| Date | Decision | Alternatives | Reason |
|---|---|---|---|
| 2026-11-23 | Deterministic matcher is the decision | Ask the model to label | Stops guessing |
| 2026-11-23 | Hide automatic “false” | Show the dataset label immediately | Rules require a person |
| 2026-11-23 | Gemini if configured, else host model | Browser key | Keys stay on the server |
