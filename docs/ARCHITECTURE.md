# Architecture and Technical Design

## 1. Overview
VoteVoice Nigeria is a mobile-first web app (TanStack Start, React 19) deployed on Vercel. Voters read guides, ask questions, check rumours and result sheets. Observers and journalists use Insights and the CSV analyser. Google Gemini runs on the server only. Supabase stores anonymous counts when connected; otherwise records stay on the device.

```mermaid
flowchart LR
  U[Voter, observer or journalist] --> UI[React app, 5 languages]
  UI --> Facts[Saved facts + confirmed INEC notices]
  UI --> Index[Synthetic claim index]
  UI --> CSV[In-browser CSV analyser]
  UI --> Local[(Device storage)]
  UI --> API[Server functions]
  API --> Gem[Google Gemini, server key]
  API --> DB[(Supabase Postgres, RLS)]
  API --> Hook[SMS / WhatsApp webhook]
```

## 2. Components
| Component | Responsibility | Tech |
|---|---|---|
| Guides and cards | Steps, PVC dates, Voter Not Found, rights, inclusion, countdown, share cards | React, Tailwind |
| Ask | FAQ match first, then Gemini grounded on facts with cited ids | `askServer` |
| Rumour check | Results-claim rule, matcher, Gemini verdict that must cite a fact | `rumourServer`, `match.ts` |
| Result Sheet Checker | Arithmetic checks, EXIF read on device, Gemini explanation | `sheet-math.ts`, `photo-meta.ts`, `explainSheetServer` |
| CSV analyser | Totals, turnout, 8 consistency rules, flagged rows | `csv-analysis.ts` (browser only) |
| Insights | Live counts and charts with values, axis titles and notes | `insightsServer`, Recharts |
| Store | Insert anonymous rows; read aggregates | `store.server.ts` → Supabase REST |
| Gemini client | Model chain, timeouts, cooldown on 429/404/403, JSON mode | `gemini.server.ts` |

## 3. Data flow
1. Input is cleaned (length, scripts, links, long numbers removed).
2. Ask: the saved facts are matched locally. A match is reworded by Gemini using only that fact plus confirmed INEC notices; a gap goes to Gemini with all facts and must return fact ids that exist, else “I don’t know”.
3. Rumour: a results or winner claim is always “Not verified”. Otherwise Gemini compares the message with the facts; its verdict is used only when it cites a known fact, and it is always marked for review.
4. Records are reduced by `sanitizeRecord()` to categories and figures, saved on the device and sent to the server, which inserts them into Supabase if configured.
5. Insights reads `votevoice_insights()` (database) or aggregates device records with the same rules.

## 4. Models and logic
- Google Gemini via REST `generateContent`, system instruction = neutrality rules. Order: gemini-pro-latest → gemini-3.1-pro-preview → gemini-3.6-flash → gemini-3-flash-preview → gemini-flash-lite-latest (override with `GEMINI_MODELS`). A model that returns 429, 404 or 403 is skipped for a cool-down period.
- Replies with banned words (fraud, rigged, winner claims) are discarded.
- Claim matcher: fuzzy token recall + character trigrams + token Jaccard, abstain below 0.42.
- CSV rules: accredited > registered, votes cast > accredited, valid + rejected ≠ accredited, party sum ≠ total valid, issued ≠ used + unused, all-round party figures, duplicate of the previous unit, unreadable numbers.

## 5. Human oversight points
Rumour labels are “for review”, results claims are never judged, the weekly brief says “review before use”, incident rows are unverified, and a “Report a wrong answer” path exists.

## 6. Security and privacy design
| Threat | Component | Mitigation | Residual risk |
|---|---|---|---|
| Spoofing | Webhook | Optional shared token | Token unset in demo |
| Tampering | Input, database | Strip tags, check constraints, insert-only RLS | Spam inserts |
| Repudiation | Reports | Unverified label | No identity by design |
| Info disclosure | Server, DB | No text stored, keys in env, no SELECT for anon, small groups merged | Device storage |
| Denial of service | API | Per-instance rate limit, Gemini timeouts | Resets on cold start |
| Elevation | Prompts | Facts-only, cited ids validated, banned-word filter | Prompt injection |

## 7. Deployment and operations
`npm run build` produces `.vercel/output` (Nitro, Vercel preset). Environment: `GEMINI_API_KEY`, optional `GEMINI_MODELS`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `CHANNEL_WEBHOOK_TOKEN`. Guides work offline after first load.

## 8. Decisions log
| Date | Decision | Reason |
|---|---|---|
| 2026-11-23 | Deterministic matcher, no automatic “false” | Rules require a person |
| 2026-12-06 | Gemini grounded with validated fact ids | Real answers without unsupported claims |
| 2026-12-06 | Results claims always “Not verified” | Only INEC declares results |
| 2026-12-06 | Supabase insert-only + aggregate function | Shared insights without exposing rows |
| 2026-12-06 | CSV analysis in the browser, no party totals | Privacy and neutrality |
