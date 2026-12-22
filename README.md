# ClaimLens

Check an AI support answer against a policy, one claim at a time. The app runs offline. It sends no text to a server and needs no API key or package installation.

[**Open the live demo**](https://jumanabaharul.github.io/ClaimLens/) · [Run the tests](checker.test.js)

![ClaimLens comparing a support reply with a policy and explaining three verdicts](docs/claim-review.png)

## Try it

Choose **Mixed** and select **Check claims**. The example shows how the checker handles three different kinds of evidence.

| Reply | Evidence | Verdict |
| --- | --- | --- |
| Returns are permitted within 30 days. | The policy allows returns within 30 days. | Supported |
| Express shipping costs $8. | The stated price is $12. | Contradicted |
| We offer free pickup. | The policy has no pickup terms. | Unverified |

Open **index.html** in a modern browser. Choose an example or paste a reference and an answer, then select **Check claims**. For a coverage check, copy each required statement from the source onto its own line under **Required facts**.

Or run this from the repository with Node.js 22 or newer:

```sh
node checker.js "Pickup is free. Delivery takes 3 days." "Pickup is free. Delivery takes 5 days. We accept cash."
```

The JSON contains three verdicts in order. Pickup is supported, the delivery time is contradicted, and the cash claim is unverified. Extra quoted arguments are optional required facts. The missing list includes facts that have no supported match in the answer.

Run all tests with `node --test`. The browser and tests share five examples in `examples.js`.

## How it works

1. `splitClaims` splits sentences, lines, semicolons and some joined clauses. Use short, standalone English statements for best results.
2. `check(reference, answer, required = [])` compares each claim with each source statement. It normalizes case, articles, common contractions and a few phrases such as “permitted” and “allowed”. It preserves word order, numbers and currency symbols.
3. **Supported** requires an ordered token match. **Contradicted** flags a simple negation or a single changed number in otherwise matching wording, with exceptions for common bounds. If both kinds of evidence appear, the claim is **Unverified**.
4. Other claims are **Unverified**. Word overlap can surface a related passage for inspection but cannot establish support. A missing passage means the checker found no useful match. This does not establish that the claim is false.

## Limits and next step

“Refunds arrive in a week” may miss “Refunds arrive in seven days.” A sentence with two claims sharing a subject may stay together. Numeric conflicts are heuristic. For example, two different prices can both be valid for different plans when the plan names are in headings. The checker does not carry that context across sentences.

With more time I would preserve headings and conditions alongside each passage, then test pairs of policies that differ only by plan or eligibility. That would help prevent a correct quote from being applied to the wrong customer.
