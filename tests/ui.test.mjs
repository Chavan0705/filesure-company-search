import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCSV, validateCompanies } from "../js/data.js";
import { buildSearchIndex, searchCompanies } from "../js/search.js";
import { formatDate, formatCapital, pageInfo, pageLinks, highlightRanges } from "../js/ui.js";
import { buildCSV } from "../js/export.js";

const csv = readFileSync(new URL("../data/companies.csv", import.meta.url), "utf8");
const rows = validateCompanies(parseCSV(csv)).map(Object.freeze);
const index = buildSearchIndex(rows);
const search = (query, filters = {}) => searchCompanies(index, { query, ...filters });
function marks(query, field = "name", i = 0) {
  const { matches, matchDetails } = search(query);
  const text = matches[i][field];
  return highlightRanges(text, field, matchDetails[i], query).map(([a,b]) => text.slice(a,b));
}

test("ten rows per page, zero-based slice bounds, and readable inclusive summary", () => {
  assert.deepEqual(pageInfo(600,1), {page:1,pages:60,start:0,end:10,summary:"Showing 1–10 of 600 companies"});
  assert.equal(pageInfo(600,60).summary,"Showing 591–600 of 600 companies");
  assert.equal(pageInfo(25,99).summary,"Showing 21–25 of 25 companies");
  assert.equal(pageInfo(1,0).summary,"Showing 1–1 of 1 company");
  assert.equal(pageInfo(0,1).pages,0);
  assert.equal(pageInfo(10,2).page,1);
});
test("large page ranges show both ends plus nearby pages", () => {
  assert.deepEqual(pageLinks(1,60),[1,2,3,"…",60]);
  assert.deepEqual(pageLinks(30,60),[1,"…",29,30,31,"…",60]);
  assert.deepEqual(pageLinks(60,60),[1,"…",58,59,60]);
  assert.deepEqual(pageLinks(2,4),[1,2,3,4]);
});
test("pagination preserves every result and the corresponding match details", () => {
  for (const query of ["", "Manthn","Bluepeek","India","100685","zzzxxx"]) {
    const { matches, matchDetails } = search(query);
    const all = [];
    for (let p=1; p<=pageInfo(matches.length,1).pages; p++) {
      const { start,end } = pageInfo(matches.length,p);
      const slice = matches.slice(start,end);
      assert.ok(slice.length <= 10);
      assert.deepEqual(slice.map(c => c.company_number),matchDetails.slice(start,end).map(d => d.companyNumber));
      all.push(...slice);
    }
    assert.deepEqual(all,matches);
  }
});
test("Indian grouping and whole rupees", () => {
  assert.deepEqual([42900000,1000000,500000,0].map(formatCapital),["₹4,29,00,000","₹10,00,000","₹5,00,000","₹0"]);
});
test("calendar dates remain unchanged across time zones", () => {
  assert.equal(formatDate("1997-10-23"),"23 Oct 1997");
  assert.equal(formatDate("2000-02-29"),"29 Feb 2000");
});
test("literal fragments, reordered terms and overlapping matches preserve source text", () => {
  assert.deepEqual(marks("manth"),["Manth"]);
  assert.deepEqual(marks("logist manth"),["Manth","Logist"]);
  assert.deepEqual(marks("man anth"),["Manth"]);
  assert.deepEqual(marks(""),[]);
});
test("fuzzy terms highlight the original spelling in the correct field", () => {
  assert.deepEqual(marks("Manthn Logistcs"),["Manthan","Logistics"]);
  assert.deepEqual(marks("Everlien Foods","old_name"),["Everline","Foods"]);
  assert.deepEqual(marks("Everlien Foods"),[]);
  assert.deepEqual(marks("Manthn Logistcs","old_name"),[]);
});
test("Pvt and Ltd expansion preserves the abbreviation in original names", () => {
  assert.deepEqual(marks("Manthan Logistics Pvt. Ltd."),["Manthan","Logistics","Private","Limited"]);
  assert.deepEqual(marks("Everline Foods Private Limited","old_name"),["Everline","Foods","Pvt","Ltd"]);
});
test("number highlights support literal, formatted, lowercase and partial input", () => {
  const id = "U16488TG1997PTC100685";
  assert.deepEqual(marks(id,"company_number"),[id]);
  assert.deepEqual(marks("u16488-tg 1997 ptc 100685","company_number"),[id]);
  assert.deepEqual(marks("100685","company_number"),["100685"]);
  assert.deepEqual(marks("100685"),[]);
});
test("all 600 rows and seven original fields round-trip without changes", () => {
  const exported = buildCSV(rows);
  assert.ok(exported.startsWith("\uFEFFcompany_number,name,old_name,state,incorporated,status,paid_up_capital_inr\r\n"));
  assert.deepEqual(parseCSV(exported), parseCSV(csv));
});
test("ranked, multi-page and filtered exports include every result, in order", () => {
  for (const [q,filters] of [["Manthn",{}],["Harbourly Electricals Private Limited",{}],
    ["",{state:"Telangana",status:"Active"}],["Bluepeek",{status:"Active"}]]) {
    const {matches} = search(q,filters);
    const text = buildCSV(matches);
    assert.deepEqual(validateCompanies(parseCSV(text)),matches);
    assert.doesNotMatch(text,/₹|<mark>|editDistance|matchDetails/);
  }
});
test("commas, Unicode, embedded quotes, blank cells and line breaks round-trip", () => {
  const record = {...rows[0],name:'पुणे, "Trade"\r\nNew\nLine',old_name:""};
  assert.deepEqual(validateCompanies(parseCSV(buildCSV([record]))),[record]);
});
test("potential formulas get a text prefix, even behind whitespace", () => {
  for (const value of ["=1+1","+1","-3","@a"," \t=5","\rfoo","\nx","  ＝1","＋2","－1","＠name","\u200B=1"]) {
    assert.equal(parseCSV(buildCSV([{...rows[0],name:value}]))[1][1],"'"+value);
  }
  assert.equal(parseCSV(buildCSV([{...rows[0],name:'ACME, "=1"'}]))[1][1],'ACME, "=1"');
});
