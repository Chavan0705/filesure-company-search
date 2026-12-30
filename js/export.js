// Explicit column order prevents any UI or ranking metadata from leaking into exports.
const columns = [
  "company_number", "name", "old_name", "state",
  "incorporated", "status", "paid_up_capital_inr"
];

function csvCell(value) {
  let text = String(value ?? "");
  // Quoting handles delimiters but does not stop spreadsheet formulas.
  // Prefix suspicious cells, including full-width signs and leading controls.
  if (/^[\s\p{Cf}]*[=+@\-＝＋＠－]|^[ \p{Cf}]*[\t\r\n]/u.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function buildCSV(companies) {
  const lines = [columns.join(",")];
  for (const company of companies) {
    lines.push(columns.map(key => csvCell(company[key])).join(","));
  }
  // UTF-8 BOM for spreadsheet applications and CRLF between records.
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}

export function downloadCSV(companies) {
  if (!companies.length) return;
  const blob = new Blob([buildCSV(companies)], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "filesure-companies.csv";
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    // Allow the browser to start reading the blob before releasing its URL.
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
}
