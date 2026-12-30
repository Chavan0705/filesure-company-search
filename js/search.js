import { damerauLevenshtein, typoLimit } from "./fuzzy.js";

const COMMON = new Set(["private", "limited", "india"]);

// Rank is a category, not a probability. Smaller numbers win.
const RANK = {
  all: 0, exactNumber: 1, exactCurrent: 2, exactFormer: 3,
  prefixCurrent: 4, prefixFormer: 5, partialNumber: 6,
  direct: 7, fuzzyCurrent: 8, fuzzyFormer: 9
};

export function normalizeName(value) {
  return (value ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim()
    .split(" ")
    .map(word => {
      if (word === "pvt") return "private";
      if (word === "ltd") return "limited";
      return word;
    })
    .join(" ");
}

function normalizeNumber(value) {
  return value.toUpperCase().replace(/[\s.,-]+/g, "");
}

function indexName(company, field) {
  const text = normalizeName(company[field]);
  if (!text) return null;
  const tokens = text.split(" ").map(word => ({
    word, length: Array.from(word).length, distinctive: !COMMON.has(word)
  }));
  return { field, text, tokens };
}

export function buildSearchIndex(companies) {
  return companies.map((company, position) => ({
    company, position,
    number: normalizeNumber(company.company_number),
    names: [indexName(company, "name"), indexName(company, "old_name")].filter(Boolean)
  }));
}

function prepareQuery(query) {
  const text = normalizeName(query);
  // Repeated words impose the same condition as in Step 7. Keep the full
  // phrase for exact/prefix tests, but check each distinct term only once.
  const words = text ? [...new Set(text.split(" "))] : [];
  return {
    empty: !query.trim(), text, number: normalizeNumber(query),
    terms: words.map(word => ({
      word,
      length: Array.from(word).length,
      distinctive: !COMMON.has(word),
      limit: /\p{N}/u.test(word) ? 0 : typoLimit(word),
      distances: new Map() // Only lasts for this search. Reuse across both fields.
    }))
  };
}

function detail(type, field, matchedWords = []) {
  return {
    type, field, rank: RANK[type], matchedWords,
    editDistance: matchedWords.reduce((sum, word) => sum + word.edits, 0),
    distinctiveEdits: matchedWords.reduce((sum, word) =>
      sum + (word.distinctive ? word.edits : 0), 0)
  };
}

function wordInfo(term, token, index, edits) {
  // A known common word on either side still signals a common word
  // when the other side contains a typo.
  return { query: term.word, matched: token.word, tokenIndex: index,
    distinctive: token.distinctive && term.distinctive, edits };
}

// Check whole tokens before substrings. Both retain the old includes() behavior.
function directWord(term, tokens) {
  let index = tokens.findIndex(token => token.word === term.word);
  if (index < 0) index = tokens.findIndex(token => token.word.includes(term.word));
  return index < 0 ? null : wordInfo(term, tokens[index], index, 0);
}

function directName(name, query) {
  if (!query.terms.every(term => name.text.includes(term.word))) return null;
  const current = name.field === "name";
  let type = "direct";
  if (name.text === query.text) type = current ? "exactCurrent" : "exactFormer";
  else if (name.text.startsWith(query.text)) type = current ? "prefixCurrent" : "prefixFormer";
  const words = query.terms.map(term => directWord(term, name.tokens));
  return detail(type, name.field, words);
}

function closestWord(term, tokens) {
  const direct = directWord(term, tokens);
  if (direct || !term.limit) return direct;

  let best = null;
  for (const [index, token] of tokens.entries()) {
    // Insertions/deletions alone would already exceed the budget.
    if (Math.abs(term.length - token.length) > term.limit) continue;
    if (!term.distances.has(token.word)) {
      term.distances.set(token.word, damerauLevenshtein(term.word, token.word));
    }
    const edits = term.distances.get(token.word);
    if (edits <= term.limit && (!best || edits < best.edits)) {
      best = wordInfo(term, token, index, edits);
      if (edits === 1) break; // A zero-cost match was already ruled out.
    }
  }
  return best;
}

function fuzzyName(name, query) {
  const words = [];
  for (const term of query.terms) {
    const hit = closestWord(term, name.tokens);
    if (!hit) return null;
    words.push(hit);
  }
  // A misspelt legal suffix alone is weak evidence. Require a meaningful
  // company word too. Direct searches for e.g. "Limited" still work.
  const anchored = words.some((hit, i) => hit.distinctive &&
    (hit.edits > 0 || hit.query === hit.matched || query.terms[i].length >= 4));
  if (!anchored) return null;
  return detail(name.field === "name" ? "fuzzyCurrent" : "fuzzyFormer", name.field, words);
}

function bestMatch(entry, query) {
  if (query.empty) return detail("all", null);
  if (!query.terms.length) return null;

  // Identifiers only use literal equality/substring checks, never edit distance.
  if (entry.number === query.number) return detail("exactNumber", "company_number");
  let best = query.number && entry.number.includes(query.number)
    ? detail("partialNumber", "company_number") : null;

  for (const name of entry.names) {
    const match = directName(name, query);
    if (match && (!best || match.rank < best.rank)) best = match;
    if (best?.rank === RANK.exactCurrent) return best;
  }
  if (best) return best;

  // Prefixes, exact former names, and direct word hits all beat fuzzy matches.
  if (!query.terms.some(term => term.limit)) return null;
  for (const name of entry.names) {
    const hit = fuzzyName(name, query);
    if (hit) return hit; // Current title precedes former title in the index.
  }
  return null;
}

function compareHits(a, b) {
  return a.info.rank - b.info.rank ||
    a.info.editDistance - b.info.editDistance ||
    a.info.distinctiveEdits - b.info.distinctiveEdits ||
    a.entry.position - b.entry.position;
}

export function searchCompanies(index, { query = "", state = "", status = "" } = {}) {
  const prepared = prepareQuery(query);
  const hits = [];
  let totalBeforeFilters = 0;

  for (const entry of index) {
    const info = bestMatch(entry, prepared);
    if (!info) continue;
    totalBeforeFilters++;
    if (state && entry.company.state !== state) continue;
    if (status && entry.company.status !== status) continue;
    hits.push({ entry, info });
  }

  if (!prepared.empty) hits.sort(compareHits);
  // Parallel arrays keep the original records untouched. Same index = same hit.
  return {
    matches: hits.map(hit => hit.entry.company),
    matchDetails: hits.map(hit => ({
      companyNumber: hit.entry.company.company_number, ...hit.info
    })),
    totalBeforeFilters
  };
}
