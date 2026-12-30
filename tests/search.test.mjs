// Run with node --test tests/search.test.mjs from the project root.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCSV, validateCompanies } from "../js/data.js";
import { buildSearchIndex, normalizeName, searchCompanies } from "../js/search.js";

const csv = readFileSync(new URL("../data/companies.csv", import.meta.url), "utf8");
const companies = validateCompanies(parseCSV(csv));
const original = structuredClone(companies);
companies.forEach(Object.freeze);
Object.freeze(companies);
const index = buildSearchIndex(companies);
const find = (query, filters = {}) => searchCompanies(index, { query, ...filters }).matches;
const ids = records => records.map(record => record.company_number);
const manthanId = "U16488TG1997PTC100685";
const registered = "Manthan Logistics Private Limited";

test("empty and whitespace-only searches return every record in CSV order", () => {
  assert.deepEqual(find(""), companies);
  assert.deepEqual(find("  \t "), companies);
});

test("exact current company name", () => {
  assert.deepEqual(ids(find("Nilgirica Electricals Private Limited")), ["U89543RJ2020PTC122468"]);
});

test("partial names work regardless of case, word order or spacing", () => {
  assert.equal(find("Manth").length, 33);
  const expected = ids(find("Manthan Logistics"));
  assert.equal(expected.length, 7);
  for (const term of ["logist MANTh", "  MANTHAN    logistics  ", "mAnThAn, Logistic."]) {
    assert.deepEqual(ids(find(term)), expected);
  }
});

test("all five requested variants produce the same six IDs in ranked order", () => {
  const expected = [
    manthanId, "U41667KA1994PTC104110", "U36240MH2012PTC125756",
    "U10578RJ2006PTC147813", "U98736TG2000PTC157129", "U42931RJ2008PTC175761"
  ];
  for (const term of [registered, registered.toLowerCase(), "MANTHAN LOGISTICS PVT LTD",
    "Manthan Logistics Pvt. Ltd.", "  Manthan   Logistics   Pvt Ltd  "]) {
    assert.deepEqual(ids(find(term)), expected);
  }
});

test("keep five identical registered names and one matching India variant", () => {
  const hits = find(registered);
  const exact = hits.filter(c => c.name === registered);
  assert.equal(exact.length, 5);
  assert.equal(new Set(ids(exact)).size, 5);
  assert.equal(hits.at(-1).name, "Manthan Logistics India Private Limited");
});

test("punctuation and whole-word abbreviation expansion", () => {
  assert.equal(normalizeName("Pvt., LTD."), "private limited");
  assert.equal(normalizeName("PvtBank MyLtd Pvt2 LtdIndia"), "pvtbank myltd pvt2 ltdindia");
  assert.deepEqual(ids(find("Girnar, Infra (India) Ltd.")), ["U75355DL2019PLC103562"]);
});

test("former name works in long and short forms and returns the original company", () => {
  for (const query of ["Everline Foods", "everline foods pvt ltd", "Everline Foods Private Limited"]) {
    const hits = find(query);
    assert.deepEqual(ids(hits), ["U91543WB1991PTC100411"]);
    assert.equal(hits[0].name, "Quillon Agro India Private Limited");
    assert.equal(hits[0].old_name, "Everline Foods Pvt Ltd");
  }
});

test("a company matching both names appears only once", () => {
  const hits = find("Nilgirica");
  assert.equal(hits.length, 17);
  assert.equal(ids(hits).filter(id => id === "U89543RJ2020PTC122468").length, 1);
});

test("do not combine a current-name word with a former-name word", () => {
  assert.equal(find("Manthan Harbourly").length, 0);
  assert.ok(!ids(find("Manthan Electricals")).includes(manthanId));
});

test("blank and missing former names are safe", () => {
  assert.equal(normalizeName(null), "");
  assert.equal(normalizeName(undefined), "");
  assert.equal(find("U41667KA1994PTC104110")[0].old_name, "");
});

test("full and formatted company numbers are case-insensitive", () => {
  for (const q of [manthanId, manthanId.toLowerCase(), " U16488-TG 1997 PTC 100685 "]) {
    assert.deepEqual(ids(find(q)), [manthanId]);
  }
});

test("partial identifiers retain order and leading zeros", () => {
  assert.deepEqual(ids(find("100685")), [manthanId]);
  assert.equal(find("tg1997ptc").length, 3);
  assert.equal(find("0000").length, 1);
  assert.equal(find("100685PTC").length, 0);
});

test("meaningless punctuation, regex syntax, and unknown terms return no results", () => {
  for (const q of ["...", ".*", "[]()\\", "💼", "XYZABC123", "ZZZZZZZZZ"]) {
    assert.equal(find(q).length, 0);
  }
});

test("a one-letter omission in Manthn Logistics now returns all seven IDs", () => {
  assert.deepEqual(ids(find("Manthn Logistics")), [
    manthanId, "U41667KA1994PTC104110", "U36240MH2012PTC125756",
    "U10105KL2018PLC137675", "U10578RJ2006PTC147813",
    "U98736TG2000PTC157129", "U42931RJ2008PTC175761"
  ]);
});

test("state-only filtering follows the CSV exactly", () => {
  const hits = find("", { state: "Telangana" });
  assert.equal(hits.length, 45);
  assert.deepEqual(hits, companies.filter(c => c.state === "Telangana"));
});

test("status-only filtering", () => {
  const hits = find("", { status: "Active" });
  assert.equal(hits.length, 339);
  assert.ok(hits.every(c => c.status === "Active"));
});

test("state AND status with no query", () => {
  const hits = find("  ", { state: "Telangana", status: "Active" });
  assert.equal(hits.length, 24);
  assert.ok(hits.every(c => c.state === "Telangana" && c.status === "Active"));
});

test("query AND state AND status, including former names and IDs", () => {
  const filters = { state: "Telangana", status: "Active" };
  assert.deepEqual(ids(find("Manthan Logistics", filters)), [manthanId, "U98736TG2000PTC157129"]);
  assert.deepEqual(ids(find("Harbourly Electricals", filters)), [manthanId]);
  assert.deepEqual(ids(find("100685", filters)), [manthanId]);
  assert.equal(find("100685", { status: "Strike Off" }).length, 0);
});

test("distinguish filtered-out matches from a query with no text matches", () => {
  assert.deepEqual(searchCompanies(index, {query:"Manthan Logistics", state:"Delhi"}),
    {matches: [], matchDetails: [], totalBeforeFilters: 7});
  assert.deepEqual(searchCompanies(index, {query:"XYZABC123", state:"Delhi"}),
    {matches: [], matchDetails: [], totalBeforeFilters: 0});
});

test("search reuses the original objects and leaves source data unchanged", () => {
  const hit = find(manthanId)[0];
  assert.equal(hit, companies.find(c => c.company_number === manthanId));
  assert.deepEqual(companies, original);
});
