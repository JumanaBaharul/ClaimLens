"use strict";

// Keep decimal points inside prices and split coordinated clauses with a new subject.
function splitClaims(text) {
  return text.split(/(?:(?<=[.!?])\s+|[;\n]+|,?\s+(?:but|however,?)\s+|,?\s+and\s+(?=(?:\w+\s+){1,4}(?:is|are|can|must|will|takes?|costs?|ships?|has|have)\b))/i)
    .map(s => s.trim().replace(/^[-•]\s+/, "")).filter(Boolean);
}

function tokens(text) {
  return (text.toLowerCase().replace(/’/g, "'")
    .replace(/\b(can't|cannot)\b/g, "can not")
    .replace(/n't\b/g, " not")
    .replace(/\bpermitted\b/g, "allowed")
    .replace(/\b(?:at no cost|free of charge)\b/g, "free")
    .replace(/\b(?:a|an|the)\b/g, " ")
    .match(/[+-]?\d+(?:[.,]\d+)*|[\p{L}]+|[€£$₹%<>]/gu) || []);
}

const same = (a,b) => a.length === b.length && a.every((word,i) => word === b[i]);
const number = word => /^[+-]?\d/.test(word);
const filler = new Set("is are be can will must has have in on to for within of not and".split(" "));

function compare(claim, fact) {
  const shared = [...new Set(claim.filter(w => !filler.has(w) && /^\p{L}/u.test(w) && fact.includes(w)))];
  if (!shared.length) return {rank: 0};
  if (same(claim, fact)) {
    return {rank: 3, verdict: "Supported", reason: "The wording matches after normalization."};
  }

  // Only flag conflicts when the surrounding words agree in order.
  const positive = words => words.filter(w => w !== "not");
  if (same(positive(claim), positive(fact))
      && Math.abs(claim.length - fact.length) === 1 && ![...claim,...fact].includes("only")) {
    return {rank: 2, verdict: "Contradicted", reason: "One statement negates the other."};
  }
  const changes = claim.map((word,i) => word === fact[i] ? -1 : i).filter(i => i >= 0);
  const index = changes[0];
  if (claim.length === fact.length && changes.length === 1 && number(claim[index])
      && number(fact[index])
      && !/\b(within|least|most|over|under|up to|before|after|not|or|between)\b|[<>]/.test(claim.join(" "))) {
    return {rank: 2, verdict: "Contradicted", reason: "The same statement gives a different number."};
  }
  if (shared.every(word => ["free", "allowed", "required", "costs", "we", "it"].includes(word))) return {rank: 0};
  return {rank: shared.length / new Set([...claim,...fact]).size};
}

function check(reference, answer, required = []) {
  const facts = splitClaims(reference).map(text => ({text, words: tokens(text)}));
  const claims = splitClaims(answer);
  if (!facts.length || !claims.length) throw new Error("Enter both a reference and an answer.");
  const results = claims.map(claim => {
    const words = tokens(claim);
    let best = {rank: 0, evidence: null};
    let conflict = null;
    for (const fact of facts) {
      const match = compare(words, fact.words);
      if (match.rank === 2) conflict = fact.text;
      if (match.rank > best.rank) best = {...match, evidence: fact.text};
    }
    if (best.rank === 3 && conflict) {
      return {claim, verdict: "Unverified", evidence: best.evidence + " / " + conflict,
        reason: "The reference contains conflicting statements."};
    }
    return {claim, verdict: best.verdict || "Unverified", evidence: best.evidence,
      reason: best.reason || (best.evidence ? "Related wording, but the full claim could not be confirmed." :
        "No matching topic found in the reference.")};
  });
  const missing = required.filter(fact => !results.some(r =>
    r.verdict === "Supported" && same(tokens(fact), tokens(r.claim))));
  return {results, missing};
}

if (typeof module !== "undefined") {
  module.exports = {check, splitClaims};
  if (require.main === module) {
    try {
      const [, , reference, answer, ...required] = process.argv;
      if (!answer) throw new Error('Usage: node checker.js "reference" "answer" ["required fact" ...]');
      console.log(JSON.stringify(check(reference, answer, required), null, 2));
    } catch (err) {
      console.error(err.message);
      process.exitCode = 1;
    }
  }
}
