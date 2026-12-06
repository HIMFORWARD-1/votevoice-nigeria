# Methodology

VoteVoice Nigeria does not train a classifier.

1. Clean the message: cap length at 500 characters, strip tags, block script patterns, and list links.
2. Normalise case, accents, and a small Pidgin word list.
3. Score every synthetic claim with fuzzy token recall (typos), character trigrams, and token overlap.
4. If the best score is under 0.42, abstain.
5. If the nearest label is false or unverifiable, abstain and queue the note. Rank the queue by a harm lexicon (stay-home, violence, payment links) times spread.
6. If the nearest label is true or misleading and the score is high enough, show that word with the sentence “Not an official ruling”.
7. For voter questions, score the question against the saved notes in all five languages. Below the floor, say “I don’t know” and do not call the model.
8. Gemini rewords the matched facts (and may add a confirmed INEC notice), or answers a gap only with fact ids that exist. Wording with banned words is discarded and the saved fact is shown.
9. Any message claiming a result or a winner is marked “Not verified – only INEC declares election results”.
10. Result sheets: party figures must add up to total valid votes, used + unused must equal issued, used ≤ accredited ≤ registered, and figures must match words. Gemini explains the outcome in plain words.
11. Results CSV: the same rules on every row plus round-number and duplicate-row checks; flagged rows can be downloaded.
12. Evaluation holds out 20% of claims by a fixed hash and repeats the score on exact text, adjacent-character typos, and a small paraphrase list. Command: `npm run evaluate`.
