// Data layer. These functions never read or modify the page.
const columns = [
  "company_number", "name", "old_name", "state",
  "incorporated", "status", "paid_up_capital_inr"
];

export class CsvError extends Error {
  constructor(message, issues = []) {
    super(message);
    this.name = "CsvError";
    this.issues = issues;
  }
}

// A comma or line break ends a field only when it is outside quotes.
export function parseCSV(text) {
  const csv = text.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  let afterQuote = false;

  function finishRow() {
    // Ignore blank lines, but keep explicitly empty fields for validation.
    if (row.length || field.length || afterQuote) {
      row.push(field);
      rows.push(row);
    }
    row = [];
    field = "";
    afterQuote = false;
  }

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];

    if (inQuotes) {
      if (char !== '"') {
        field += char;
      } else if (csv[i + 1] === '"') {
        field += '"'; // Two quotes inside a quoted field mean one literal quote.
        i++;
      } else {
        inQuotes = false;
        afterQuote = true;
      }
      continue;
    }

    if (char === ",") {
      row.push(field);
      field = "";
      afterQuote = false;
    } else if (char === "\r" || char === "\n") {
      finishRow();
      if (char === "\r" && csv[i + 1] === "\n") i++;
    } else if (afterQuote) {
      throw new CsvError(`Unexpected text after a closing quote in CSV record ${rows.length + 1}.`);
    } else if (char === '"') {
      if (field.length) throw new CsvError(`Unexpected quote in CSV record ${rows.length + 1}.`);
      inQuotes = true;
    } else {
      field += char;
    }
  }

  if (inQuotes) throw new CsvError(`Unclosed quote in CSV record ${rows.length + 1}.`);
  finishRow(); // The last record may have no trailing line break.
  return rows;
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
  const date = new Date(value + "T00:00:00Z");
  // Round-trip to catch dates that roll over, such as 2023-02-29.
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateCompanies(rows) {
  if (!rows.length) throw new CsvError("The company file is empty.");
  const headers = rows[0].map(header => header.trim());
  const missing = columns.filter(column => !headers.includes(column));
  if (missing.length) throw new CsvError("Missing CSV columns: " + missing.join(", ") + ".");
  if (headers.length !== columns.length) {
    throw new CsvError("The company file has extra or repeated column headings.");
  }
  if (rows.length === 1) throw new CsvError("The company file contains headings but no records.");

  const companies = [];
  const firstSeen = new Map();
  const issues = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const record = i + 1; // The header is record 1. A quoted field can span lines.
    if (row.length !== headers.length) {
      issues.push(`Record ${record} has ${row.length} fields, expected ${headers.length}.`);
      continue;
    }

    // Map by header name, so reordering the columns is safe.
    const company = Object.fromEntries(headers.map((key, index) => [key, row[index]]));
    for (const key of columns) {
      if (key !== "old_name" && !company[key].trim()) {
        issues.push(`Record ${record} is missing ${key}.`);
      }
    }

    // Keep names and dates as supplied. Identifiers must retain leading zeros.
    company.company_number = company.company_number.trim();
    company.state = company.state.trim();
    company.status = company.status.trim();
    const id = company.company_number.toUpperCase();
    if (id && firstSeen.has(id)) {
      issues.push(`Record ${record} repeats the company number from record ${firstSeen.get(id)}.`);
    } else if (id) {
      firstSeen.set(id, record);
    }

    if (company.incorporated.trim() && !isValidDate(company.incorporated)) {
      issues.push(`Record ${record} has an invalid incorporation date.`);
    }

    // The supplied CSV expresses capital in whole rupees. Avoid rounding large values.
    const amount = company.paid_up_capital_inr.trim();
    if (amount && (!/^\d+$/.test(amount) || !Number.isSafeInteger(Number(amount)))) {
      issues.push(`Record ${record} has invalid paid-up capital.`);
    }
    company.paid_up_capital_inr = Number(amount);
    companies.push(company);
  }

  // Report every problem together. Never give the app a partial dataset.
  if (issues.length) {
    const label = issues.length === 1 ? "issue" : "issues";
    throw new CsvError(`Found ${issues.length} data ${label}. ${issues[0]}`, issues);
  }
  return companies;
}

export async function loadCompanies(url) {
  if (!url) throw new CsvError("The company file location is missing.");
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Could not fetch company data (HTTP ${response.status}).`);
  const text = await response.text();
  return validateCompanies(parseCSV(text));
}

export function uniqueValues(companies, key) {
  const values = new Set(companies.map(company => company[key]));
  return [...values].sort((a, b) => a.localeCompare(b, "en-IN"));
}
