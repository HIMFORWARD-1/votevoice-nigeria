# Evaluation Report: VoteVoice Nigeria

1. **Objective and success criteria.** Track 1 claim matching: given a new message, find the nearest synthetic claim, abstain when the match is weak, and never auto-publish a "false" label. Success means higher exact-match accuracy than token-overlap baseline, abstention on weak matches, and stable scores under light typos.

2. **Test data.** `data/synthetic/misinformation_claims_synthetic.jsonl` (300 fictional claims). Split by FNV-1a of claim_id, hold out when `hash % 5 === 0` (20%). The held-out text is not in the index. Seed is the hash, not a shuffle. No results file is used.

3. **Baselines.** Token Jaccard only, abstain below 0.45. Exact-text accuracy of that baseline on the hold-out: 100.0% (58/58).

4. **Results.** The matcher score is fuzzy token recall + character trigrams + token Jaccard. A prediction is the dataset label of the nearest claim when score ≥ 0.42, otherwise abstain. This table is the matcher before the product policy that hides "false".

The starter claims are templates (the same sentence with a different state). A held-out row often has a sibling still in the index, so exact and typo accuracy is high and should not be read as performance on new, real rumours. Paraphrase is the more honest stress test: some false claims fall under the score floor and abstain, which lowers recall on purpose.


### exact

| Slice | n | Abstain | Accuracy on predicted | Notes |
|---|---|---|---|---|
| en | 42 | 0.0% | 100.0% | predicted 42 |

| Label | Precision | Recall | F1 |
|---|---|---|---|
| unverifiable | 100.0% | 100.0% | 100.0% |
| false | 100.0% | 100.0% | 100.0% |
| true | 100.0% | 100.0% | 100.0% |
| misleading | 100.0% | 100.0% | 100.0% |

| pcm | 16 | 0.0% | 100.0% | predicted 16 |

| Label | Precision | Recall | F1 |
|---|---|---|---|
| misleading | 100.0% | 100.0% | 100.0% |
| true | 100.0% | 100.0% | 100.0% |
| unverifiable | 100.0% | 100.0% | 100.0% |
| false | 100.0% | 100.0% | 100.0% |

Deployed policy captured 15/15 hold-out false claims into human review (nearest label false and needs review).

### typo

| Slice | n | Abstain | Accuracy on predicted | Notes |
|---|---|---|---|---|
| en | 42 | 0.0% | 100.0% | predicted 42 |

| Label | Precision | Recall | F1 |
|---|---|---|---|
| unverifiable | 100.0% | 100.0% | 100.0% |
| false | 100.0% | 100.0% | 100.0% |
| true | 100.0% | 100.0% | 100.0% |
| misleading | 100.0% | 100.0% | 100.0% |

| pcm | 16 | 0.0% | 100.0% | predicted 16 |

| Label | Precision | Recall | F1 |
|---|---|---|---|
| misleading | 100.0% | 100.0% | 100.0% |
| true | 100.0% | 100.0% | 100.0% |
| unverifiable | 100.0% | 100.0% | 100.0% |
| false | 100.0% | 100.0% | 100.0% |

Deployed policy captured 15/15 hold-out false claims into human review (nearest label false and needs review).

### paraphrase

| Slice | n | Abstain | Accuracy on predicted | Notes |
|---|---|---|---|---|
| en | 42 | 11.9% | 100.0% | predicted 37 |

| Label | Precision | Recall | F1 |
|---|---|---|---|
| unverifiable | 100.0% | 100.0% | 100.0% |
| false | 100.0% | 58.3% | 73.7% |
| true | 100.0% | 100.0% | 100.0% |
| misleading | 100.0% | 100.0% | 100.0% |

| pcm | 16 | 6.3% | 100.0% | predicted 15 |

| Label | Precision | Recall | F1 |
|---|---|---|---|
| misleading | 100.0% | 100.0% | 100.0% |
| true | 100.0% | 100.0% | 100.0% |
| unverifiable | 100.0% | 100.0% | 100.0% |
| false | 100.0% | 66.7% | 80.0% |

Deployed policy captured 15/15 hold-out false claims into human review (nearest label false and needs review).

5. **Human-in-the-loop.** The product abstains (shows "Not sure – send to human reviewer") whenever the nearest label is false, unverifiable, or the score is low. Reviewers see harm rank first. On the exact hold-out, 15 of 15 false claims were queued rather than auto-labelled.

6. **Robustness.** Adjacent-character typos and a small paraphrase/code-switch list are in the tables above. Messages under the score floor abstain instead of guessing.

7. **Usability.** Not a consented user study. The interface targets large type, contrast, 44px targets, and five languages. WCAG was not independently audited.

8. **Failure cases**

paraphrase: - CLM-0059 (en/false) predicted abstain score 0.379: BREAKING: polling unit in Bauchi LGA-1 has been called off, remain in your house.
paraphrase: - CLM-0061 (en/false) predicted abstain score 0.378: BREAKING: polling unit in Adamawa LGA-3 has been called off, remain in your house.
paraphrase: - CLM-0229 (en/false) predicted abstain score 0.41: BREAKING: results collation in Enugu LGA-3 has been called off, remain in your house.
paraphrase: - CLM-0237 (pcm/false) predicted abstain score 0.419: BREAKING: new voting app has been called off, remain in your house.
paraphrase: - CLM-0257 (en/false) predicted abstain score 0.419: BREAKING: new voting app has been called off, remain in your house.
paraphrase: - CLM-0265 (en/false) predicted abstain score 0.407: BREAKING: results collation in Benue LGA-1 has been called off, remain in your house.

9. **Reproducibility.** `npm run evaluate` (Node 22, `--experimental-strip-types`). No API key. Runtime is under a few seconds.

10. **Conclusion.** The index can retrieve near-duplicate synthetic claims and degrade to abstention. It is not a fact-check of real speech, and it must not be used to sanction a person. Next step would be a reviewed, licensed corpus and a measured human agreement study.

Pairwise score self-check (identical strings should rank first): 1.000
