# Methodology

VoteVoice Nigeria does not train a classifier.

1. Clean the message: cap length at 500 characters, strip tags, block script patterns, and list links.
2. Normalise case, accents, and a small Pidgin word list.
3. Score every synthetic claim with fuzzy token recall (typos), character trigrams, and token overlap.
4. If the best score is under 0.42, abstain.
5. If the nearest label is false or unverifiable, abstain and queue the note. Rank the queue by a harm lexicon (stay-home, violence, payment links) times spread.
6. If the nearest label is true or misleading and the score is high enough, show that word with the sentence “Not an official ruling”.
7. For voter questions, score the question against the saved notes in all five languages. Below the floor, say “I don’t know” and do not call the model.
8. Only then may Gemini (or the host model if Gemini is not configured) reword the selected sentences. Wording that mentions a winner or a campaign is discarded.
9. Evaluation holds out 20% of claims by a fixed hash and repeats the score on exact text, adjacent-character typos, and a small paraphrase list. Command: `npm run evaluate`.
