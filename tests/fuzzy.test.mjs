import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCSV, validateCompanies } from "../js/data.js";
import { damerauLevenshtein as distance, typoLimit } from "../js/fuzzy.js";
import { buildSearchIndex, searchCompanies } from "../js/search.js";

const csv = readFileSync(new URL("../data/companies.csv", import.meta.url), "utf8");
const rows = validateCompanies(parseCSV(csv));
const original = structuredClone(rows);
rows.forEach(Object.freeze);
Object.freeze(rows);
const index = buildSearchIndex(rows);
const find = (query, filters = {}) => searchCompanies(index, { query, ...filters });
const ids = result => result.matches.map(row => row.company_number);
const ranks = result => result.matchDetails.map(m => m.rank);
const id = "U16488TG1997PTC100685";
const logistics = [
  id, "U41667KA1994PTC104110", "U36240MH2012PTC125756", "U10105KL2018PLC137675",
  "U10578RJ2006PTC147813", "U98736TG2000PTC157129", "U42931RJ2008PTC175761"
];
// Small fixtures isolate ranking collisions that do not occur in the CSV.
const row = (company_number, name, old_name = "") => ({ company_number, name, old_name });
const sample = (query, records) => searchCompanies(buildSearchIndex(records), { query });

test("empty strings, identical input, repeated characters and mixed edits", () => {
  for (const [a,b,count] of [["","",0],["abc","",3],["aaaa","aaaa",0],
    ["abaa","aaba",1],["kitten","sitting",3],["a💼b","ab",1]]) {
    assert.equal(distance(a,b), count);
    assert.equal(distance(b,a), count);
  }
});

test("insertion, deletion, substitution and adjacent swaps each cost one", () => {
  for (const [a,b] of [["Manthn","Manthan"],["Manthaan","Manthan"],["Bluepeek","Bluepeak"],
    ["Manhtan","Manthan"],["Logistcs","Logistics"],["Everlien","Everline"],
    ["Bluepaek","Bluepeak"],["Logistcis","Logistics"]]) {
    assert.equal(distance(a,b), 1, a);
    assert.equal(distance(b,a), 1, b);
  }
});

test("unrestricted transposition can be followed by insertion inside the swapped pair", () => {
  assert.equal(distance("CA","ABC"), 2); // CA → AC → ABC. OSA gives 3.
  assert.equal(distance("ABC","CA"), 2);
});

test("limits use query length including both boundaries", () => {
  assert.deepEqual([0,1,2,3,4,7,8,12].map(n => typoLimit("a".repeat(n))), [0,0,0,0,1,1,2,2]);
});

test("all nine categories outrank the next category, irrespective of input order", () => {
  const result = sample("orion", [
    row("9","Delta","Orien"), row("8","Orian"), row("7","New Orion Group"),
    row("XORION9","Delta"), row("5","Delta","Orion Trade"), row("4","Orion Trade"),
    row("3","Delta","Orion"), row("2","Orion"), row("ORION","Orion","Orion")
  ]);
  assert.deepEqual(ranks(result), [1,2,3,4,5,6,7,8,9]);
  assert.deepEqual(ids(result), ["ORION","2","3","4","5","XORION9","7","8","9"]);
});

test("exact current and former titles beat weaker hits on the same row", () => {
  const r = sample("orion", [row("1","Orion Group","Orion"),row("2","Orion","Orion"),
    row("3","Orien","Old Orion Trade"),row("4","Orien","Orian")]);
  assert.deepEqual(ids(r), ["2","1","3","4"]);
  assert.deepEqual(ranks(r), [2,3,7,8]);
});

test("fewer edits win within a fuzzy category and equal hits retain source order", () => {
  const result = sample("Bluepeak", [row("1","Bluepexx"), row("4","Bluepeek"),
    row("2","Bluepeck"), row("3","Bluepeak"), row("0","Bluexxxk")]);
  assert.deepEqual(ids(result), ["3","4","2","1"]);
  assert.deepEqual(result.matchDetails.map(m => m.editDistance), [0,1,1,2]);
});

test("for equal cost, correctly spelled distinctive words carry more weight", () => {
  const r = sample("Manthan Private", [row("1","Manthun Private"),row("2","Manthan Privete")]);
  assert.deepEqual(ids(r), ["2","1"]);
  assert.deepEqual(r.matchDetails.map(m => m.distinctiveEdits), [0,1]);
});

test("five identical names rank above the India variant, including abbreviated input", () => {
  for (const query of ["Manthan Logistics Private Limited","Manthan Logistics Pvt Ltd","MANTHAN, logistics pvt. ltd."]) {
    const r = find(query);
    assert.deepEqual(ids(r), logistics.filter(n => n !== "U10105KL2018PLC137675"));
    assert.deepEqual(ranks(r), [2,2,2,2,2,7]);
  }
});

test("Harbourly has one exact current, two exact former and one direct match", () => {
  const r = find("Harbourly Electricals Private Limited");
  assert.deepEqual(ids(r), ["U78609RJ2019PTC145210",id,"U80635KL2019PTC169733","U35672MH2006PTC114659"]);
  assert.deepEqual(ranks(r), [2,3,3,7]);
  assert.deepEqual(r.matchDetails.map(m => m.field), ["name","old_name","old_name","name"]);
});

test("single misspellings recover exactly the intended companies", () => {
  for (const [term,count,variants] of [["Manthan",33,["Manthn","Manhtan","Manthaan"]],
    ["Bluepeak",25,["Bluepeek","Bluepaek","Bluepexx"]],["Logistics",42,["Logistcs"]],
    ["Manthan Logistics",7,["Manthan Logistcis"]]]) {
    const expected = ids(find(term)).sort();
    assert.equal(expected.length, count);
    for (const query of variants) {
      const result = find(query);
      assert.deepEqual(ids(result).sort(), expected, query);
      assert.ok(result.matchDetails.every(m => m.editDistance === (query === "Bluepexx" ? 2 : 1)));
    }
  }
});

test("two errors in different words give seven ranked, unique and explained results", () => {
  const r = find("Manthn Logistcs");
  assert.deepEqual(ids(r), logistics);
  assert.deepEqual(ids(find("Logistcs MANThn")), logistics);
  assert.deepEqual(ids(find("Manthn Logistcs Pvt Ltd")), ids(find("Manthan Logistics Pvt Ltd")));
  r.matchDetails.forEach((m,i) => {
    assert.equal(m.companyNumber, logistics[i]);
    assert.equal(m.type, "fuzzyCurrent");
    assert.equal(m.editDistance, 2);
    assert.deepEqual(m.matchedWords.map(w => [w.query,w.matched,w.edits,w.tokenIndex]),
      [["manthn","manthan",1,0],["logistcs","logistics",1,1]]);
  });
});

test("former name typos return the original company with separate metadata", () => {
  const r = find("Everlien Foods");
  assert.deepEqual(ids(r), ["U91543WB1991PTC100411"]);
  assert.deepEqual(ids(r), ids(find("Everline Foods")));
  assert.equal(r.matches[0].name, "Quillon Agro India Private Limited");
  assert.equal(r.matchDetails[0].type, "fuzzyFormer");
  assert.equal(r.matchDetails[0].field, "old_name");
  assert.equal(r.matchDetails[0].editDistance, 1);
});

test("name fields never share terms and a dual match never duplicates the company", () => {
  assert.deepEqual(ids(find("Manthn Harbourly")), []);
  assert.ok(!ids(find("Manthn Electricals")).includes(id));
  const r = find("Nilgircia");
  assert.equal(r.matches.length, 17);
  assert.equal(new Set(ids(r)).size, 17);
});

test("exact and partial numbers are literal, even when another number is one edit away", () => {
  assert.deepEqual(ids(find(id)), [id]);
  assert.deepEqual(ranks(find(id)), [1]);
  assert.deepEqual(ids(find("100685")), [id]);
  assert.deepEqual(ids(find("TG1997PTC")), [id,"U57887TG1997PTC111782","U21607TG1997PTC132743"]);
  assert.deepEqual(ranks(find("tg1997ptc")), [6,6,6]);
  assert.deepEqual(ids(find("U16488TG1997PTC100686")), []);
  assert.deepEqual(ids(sample("ABCD", [row("ABDC","Delta")])), []);
});

test("short queries remain literal and common terms alone cannot generate fuzzy hits", () => {
  for (const [q,n] of [["M",600],["Ma",33],["Man",33],["Agr",59],["Agx",0],
    ["Agor",59],["Private",506],["Ltd",600],["India",211],["Manthan Privte",30],
    ["Privte",0],["Limtied",0],["Indai",0],["Privte Limtied",0],["Manthxx Pvt Ltd",0]]) {
    assert.equal(find(q).matches.length,n,q);
  }
  assert.ok(find("aro").matchDetails.every(m => m.editDistance === 0));
});

test("both filters are literal AND conditions and totalBeforeFilters includes excluded hits", () => {
  const query = "Manthn Logistcs";
  const r = find(query, {state:"Telangana",status:"Active"});
  assert.deepEqual(ids(r), [id,"U98736TG2000PTC157129"]);
  assert.deepEqual(r.matchDetails.map(m => m.companyNumber), ids(r));
  assert.equal(r.totalBeforeFilters, 7);
  for (const filters of [{state:"Telangna"},{status:"Actve"},{state:"Delhi"}]) {
    assert.deepEqual(find(query,filters), {matches:[],matchDetails:[],totalBeforeFilters:7});
  }
});

test("empty search keeps filtered CSV order and no invented match information", () => {
  const r = find("   ", {status:"Active"});
  assert.equal(r.totalBeforeFilters,600);
  assert.deepEqual(r.matches,rows.filter(c => c.status === "Active"));
  assert.ok(r.matchDetails.every(m => m.type === "all" && m.field === null && !m.matchedWords.length));
});

test("unusual and long queries cannot trigger a catch-all or match an unrelated company", () => {
  for (const q of ["XYZABC123","ZZZZZZZZZ","!!!","💼","[.*]","x".repeat(50000),"Manthn ".repeat(1200)+"xyz"]) {
    assert.equal(find(q).matches.length,0);
  }
  assert.deepEqual(ids(find("Ｍａｎｔｈｎ, Logistcs")), logistics);
});

test("every registered and former title retrieves its record via an exact match", () => {
  for (const company of rows) {
    for (const query of [company.name,company.old_name].filter(Boolean)) {
      const result = find(query);
      const i = result.matches.indexOf(company);
      assert.ok(i >= 0, company.company_number);
      assert.ok([2,3].includes(result.matchDetails[i].rank));
      assert.equal(new Set(ids(result)).size,result.matches.length);
    }
  }
});

test("original objects and ordering survive repeated searches, even if callers edit metadata", () => {
  const first = find("Manthn Logistcs");
  first.matchDetails[0].matchedWords[0].matched = "changed";
  first.matches.reverse();
  const second = find("Manthn Logistcs");
  assert.deepEqual(ids(second), logistics);
  assert.equal(second.matchDetails[0].matchedWords[0].matched,"manthan");
  assert.equal(second.matches[0], rows.find(c => c.company_number === id));
  assert.deepEqual(rows, original);
  assert.deepEqual(index.map(entry => entry.company), original);
});
