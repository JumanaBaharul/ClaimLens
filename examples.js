const policy = "Returns are allowed within 30 days. A receipt is required. Standard shipping is free. Express shipping costs $12. Gift cards are not refundable.";
const examples = {
  Mixed: [policy, "Returns are permitted within 30 days. Express shipping costs $8. We offer free pickup.", ["Supported", "Contradicted", "Unverified"]],
  Supported: [policy, "Standard shipping is free and a receipt is required.", ["Supported", "Supported"]],
  Unsupported: [policy, "Returns are allowed without a receipt.", ["Unverified"]],
  Contradiction: [policy, "Gift cards are refundable.", ["Contradicted"]],
  "Off topic": [policy, "The museum opens at noon.", ["Unverified"]]
};
if (typeof module !== "undefined") module.exports = examples;
