// Optional checks for Node 22.7+ using only its built-in test runner.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CsvError, parseCSV, validateCompanies, uniqueValues, loadCompanies } from "../js/data.js";

const text = readFileSync(new URL("../data/companies.csv", import.meta.url), "utf8");
const rows = parseCSV(text);
const [header, sample] = rows;
const validate = (...records) => validateCompanies([header, ...records]);

test("the supplied CSV has the expected totals and data types", () => {
  const records = validateCompanies(rows);
  assert.equal(records.length, 600);
  assert.equal(new Set(records.map(c => c.company_number)).size, 600);
  assert.equal(records.filter(c => c.old_name !== "").length, 90);
  assert.equal(uniqueValues(records, "state").length, 10);
  assert.equal(uniqueValues(records, "status").length, 4);
  assert.equal(new Set(records.map(c => c.name)).size, 424);
  for (const [i, record] of records.entries()) {
    assert.equal(typeof record.company_number, "string");
    assert.equal(typeof record.paid_up_capital_inr, "number");
    assert.deepEqual(header.map(key => String(record[key])), rows[i + 1]);
  }
});

test("BOM, escaped quotes, comma, Unicode and quoted line breaks", () => {
  const csv = '\uFEFF"a","Pune, मुंबई","say ""hello""","a\r\nb\nc\rd"';
  assert.deepEqual(parseCSV(csv), [["a", "Pune, मुंबई", 'say "hello"', "a\r\nb\nc\rd"]]);
});

test("LF, CRLF, CR, blank lines and final row without a newline", () => {
  assert.deepEqual(parseCSV("x,y\nz,1\r\n\r\nw,2\rv,3"), [["x","y"],["z","1"],["w","2"],["v","3"]]);
});

test("empty, quoted empty, trailing fields and trailing newlines", () => {
  assert.deepEqual(parseCSV(',"",\n""\nhello,'), [["","",""],[""],["hello",""]]);
});

test("reject malformed quoting", () => {
  for (const value of ['"unclosed', 'a"b', '"a"junk', '"a""']) {
    assert.throws(() => parseCSV(value), CsvError);
  }
});

test("quoted company name, reordered headers, leading zeros, optional former name and leap day", () => {
  const input = 'name,company_number,status,incorporated,state,old_name,paid_up_capital_inr\n' +
    '"  A, ""B""  ",00123,Example,2024-02-29,Test,"",0';
  const [record] = validateCompanies(parseCSV(input));
  assert.deepEqual(record, {
    name: '  A, "B"  ', company_number: "00123", status: "Example",
    incorporated: "2024-02-29", state: "Test", old_name: "", paid_up_capital_inr: 0
  });
});

test("reject empty datasets and missing, duplicate or additional headers", () => {
  for (const input of [[], [header], [header.slice(1), sample],
    [header.with(2, header[0]), sample], [[...header,"extra"], sample]]) {
    assert.throws(() => validateCompanies(input), CsvError);
  }
});

test("all columns except old_name need a value", () => {
  for (const [i, key] of header.entries()) {
    if (key === "old_name") continue;
    assert.throws(() => validate(sample.with(i, "  ")), new RegExp(key));
  }
});

test("report short and long rows instead of skipping them", () => {
  for (const row of [sample.slice(1), [...sample,"extra"]]) {
    assert.throws(() => validate(row), /fields/);
  }
});

test("reject impossible and incorrectly formatted dates", () => {
  for (const value of ["2023-02-29","2024-04-31","2024-13-01","2023-2-01","0000-01-01","abc"]) {
    assert.throws(() => validate(sample.with(4, value)), /incorporation date/);
  }
});

test("reject negative, fractional, non-numeric or unsafe rupee amounts", () => {
  for (const value of ["-1","1.50","123abc","1e4","NaN","Infinity","9007199254740992"]) {
    assert.throws(() => validate(sample.with(6, value)), /paid-up capital/);
  }
});

test("allow identical names and report repeated IDs together with other defects", () => {
  assert.equal(validate(sample, sample.with(0,"002")).length, 2);
  const bad = sample.with(0," "+sample[0].toLowerCase()+" ").with(4,"bad").with(6,"-3");
  assert.throws(() => validate(sample,bad), error => {
    assert.equal(error.issues.length, 3);
    assert.match(error.issues[0], /Record 3 repeats.*record 2/);
    return true;
  });
});

test("deduplicate and alphabetise values without mutating the input", () => {
  const records = [{key:"Zulu"},{key:"Alpha"},{key:"Zulu"}];
  assert.deepEqual(uniqueValues(records, "key"), ["Alpha","Zulu"]);
  assert.equal(records[0].key, "Zulu");
});

test("HTTP error, rejected connection and successful fresh load", async t => {
  let calls = 0;
  t.mock.method(globalThis, "fetch", async url => {
    assert.equal(url, "./data/companies.csv");
    calls++;
    if (calls === 1) return new Response("missing", {status: 404});
    if (calls === 2) throw new TypeError("offline");
    return new Response(text);
  });
  await assert.rejects(loadCompanies(""), CsvError);
  await assert.rejects(loadCompanies("./data/companies.csv"), /404/);
  await assert.rejects(loadCompanies("./data/companies.csv"), /offline/);
  assert.equal((await loadCompanies("./data/companies.csv")).length, 600);
  assert.equal(calls, 3);
});
