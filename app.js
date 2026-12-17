const byId = id => document.getElementById(id);
const source = byId("source"), answer = byId("answer"), required = byId("required");
const report = byId("report"), score = byId("score");
function add(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}
function review() {
  report.replaceChildren();
  score.textContent = "";
  try {
    const {results, missing} = check(source.value, answer.value, splitClaims(required.value));
    const count = results.filter(r => r.verdict === "Supported").length;
    score.textContent = count + " of " + results.length + " supported";
    for (const result of results) {
      const card = add(report, "article", "");
      add(card, "em", result.verdict).className = result.verdict;
      add(card, "h3", result.claim);
      add(card, "p", result.reason);
      if (result.evidence) add(card, "blockquote", result.evidence);
    }
    if (required.value.trim()) {
      const card = add(report, "article", "");
      add(card, "h3", missing.length ? "Required facts missing or unconfirmed" : "All required facts covered");
      missing.forEach(fact => add(card, "p", fact));
    }
  } catch (error) { report.textContent = error.message; }
}
function resetReview() {
  score.textContent = "";
  report.textContent = "Run the check to review your changes.";
  document.querySelectorAll("nav button").forEach(b => b.setAttribute("aria-pressed", "false"));
}
for (const [name, [reference, response]] of Object.entries(examples)) {
  const button = add(byId("samples"), "button", name);
  button.onclick = () => {
    resetReview();
    button.setAttribute("aria-pressed", "true");
    source.value = reference;
    answer.value = response;
    required.value = "";
    review();
  };
}
const form = document.querySelector("form");
form.oninput = resetReview;
form.onsubmit = event => { event.preventDefault(); review(); };
byId("clear").onclick = () => { form.reset(); resetReview(); source.focus(); };
byId("samples").firstChild.click();
