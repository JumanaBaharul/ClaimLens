const test = require("node:test");
const assert = require("node:assert/strict");
const {check} = require("./checker");
const examples = require("./examples");

for (const [name, [source, answer, expected]] of Object.entries(examples)) {
  test(name, () => assert.deepEqual(check(source, answer).results.map(r => r.verdict), expected));
}
test("returns the exact relevant sentence", () => {
  assert.equal(check(...examples.Mixed.slice(0,2)).results[1].evidence, "Express shipping costs $12.");
});
test("required facts need supported coverage", () => {
  const facts = ["Pickup is free.", "A receipt is required."];
  assert.deepEqual(check(facts.join(" "), "Pickup is free.", facts).missing, [facts[1]]);
});
test("empty input", () => assert.throws(() => check("  ", "Hello"), /Enter/));
for (const [source, answer, expected] of [
  ["It costs $2.50.", "It costs $2.05.", "Contradicted"],
  ["Pickup is free for members.", "Pickup is free.", "Unverified"],
  ["Dogs chase cats.", "Cats chase dogs.", "Unverified"],
  ["Pickup is free. Pickup is not free.", "Pickup is free.", "Unverified"],
  ["Pickup isn't free.", "Pickup is free.", "Contradicted"],
  ["Delivery takes at least 3 days.", "Delivery takes at least 5 days.", "Unverified"]
]) test(source + " vs " + answer, () => assert.equal(check(source, answer).results[0].verdict, expected));
test("free shipping is not evidence of free pickup", () => {
  assert.equal(check("Shipping is free.", "Pickup is free.").results[0].evidence, null);
});
