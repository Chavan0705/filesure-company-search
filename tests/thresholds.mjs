// A small repeatable experiment with the actual company vocabulary.
import { readFileSync } from "node:fs";
import { parseCSV, validateCompanies } from "../js/data.js";
import { buildSearchIndex, searchCompanies } from "../js/search.js";
import { damerauLevenshtein, typoLimit } from "../js/fuzzy.js";

const csv = readFileSync(new URL("../data/companies.csv", import.meta.url), "utf8");
const index = buildSearchIndex(validateCompanies(parseCSV(csv)));
const words = new Set();
for (const row of index) {
  for (const name of row.names) {
    for (const token of name.tokens) {
      if (token.distinctive) words.add(token.word);
    }
  }
}
let attempts = 0;
let identical = 0;
for (const word of words) {
  const reference = new Set(index.filter(entry => entry.names.some(name =>
    name.tokens.some(token => token.word === word))).map(entry => entry.company));
  // Delete, insert, replace and transpose near the beginning of each word.
  const variants = [
    word[0] + word.slice(2), word[0] + "x" + word.slice(1),
    word[0] + "x" + word.slice(2), word[1] + word[0] + word.slice(2)
  ];
  for (const query of variants) {
    if (query === word) continue;
    attempts++;
    const { matches } = searchCompanies(index, { query });
    const extra = matches.filter(row => !reference.has(row)).length;
    const missed = reference.size - (matches.length - extra);
    if (extra || missed) console.log({ word, query, extra, missed });
    else identical++;
  }
}
console.log({ vocabularyWithoutCommonTerms: words.size, attempts, identical });
for (const query of ["privte", "limtied", "indai"]) {
  const unguarded = index.filter(entry => entry.names.some(name => name.tokens.some(token =>
    damerauLevenshtein(query, token.word) <= typoLimit(query)))).length;
  const guarded = searchCompanies(index, { query }).matches.length;
  console.log({ query, unguarded, guarded });
}
