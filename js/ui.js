import { normalizeName } from "./search.js";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0
});
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC"
});

export const formatCapital = amount => currency.format(amount);
export const formatDate = iso => dateFormat.format(new Date(iso + "T00:00:00Z"));

export function pageInfo(total, requested, size = 10) {
  const pages = Math.ceil(total / size);
  const page = Math.max(1, Math.min(requested, pages));
  const start = (page - 1) * size;
  const end = Math.min(start + size, total);
  const noun = total === 1 ? "company" : "companies";
  const summary = total ? `Showing ${start + 1}–${end} of ${total} ${noun}` : "0 companies found";
  return { page, pages, start, end, summary };
}

// Keep the ends and a small window around the active page.
export function pageLinks(page, pages) {
  const links = [];
  for (let n = 1; n <= pages; n++) {
    const show = pages <= 7 || n === 1 || n === pages || Math.abs(n - page) <= 1 ||
      (page <= 2 && n <= 3) || (page >= pages - 1 && n >= pages - 2);
    if (show) links.push(n);
    else if (links.at(-1) !== "…") links.push("…");
  }
  return links;
}

// Map the search engine's normalised token indexes back to source text.
// Keep original casing, punctuation and abbreviations outside the comparison.
function nameRanges(value, detail) {
  const tokens = [...value.matchAll(/[\p{L}\p{M}\p{N}]+/gu)];
  const ranges = [];
  for (const hit of detail.matchedWords) {
    const token = tokens[hit.tokenIndex];
    if (!token || normalizeName(token[0]) !== hit.matched) continue;
    const original = token[0];
    const plain = original.normalize("NFKC").toLowerCase();
    if (hit.edits || hit.query === hit.matched || plain !== hit.matched) {
      ranges.push([token.index, token.index + original.length]);
    } else {
      // A partial match should only mark the requested fragment. Prefix
      // lengths account for characters expanded by Unicode normalisation.
      const start = plain.indexOf(hit.query);
      if (start < 0) continue;
      let offset = 0;
      for (const char of original) {
        const next = offset + char.length;
        const length = n => original.slice(0, n).normalize("NFKC").toLowerCase().length;
        if (length(next) > start && length(offset) < start + hit.query.length) {
          ranges.push([token.index + offset, token.index + next]);
        }
        offset = next;
      }
    }
  }
  return ranges;
}

function numberRanges(value, query) {
  const key = query.toUpperCase().replace(/[\s.,-]+/g, "");
  if (!key) return [];
  const chars = [...value.matchAll(/[^\s.,-]/g)];
  const start = chars.map(c => c[0]).join("").toUpperCase().indexOf(key);
  if (start < 0) return [];
  return [[chars[start].index, chars[start + key.length - 1].index + 1]];
}

export function highlightRanges(value, field, detail, query = "") {
  if (detail?.field !== field) return [];
  if (field === "company_number") return numberRanges(value, query);
  const ranges = nameRanges(value, detail).sort((a, b) => a[0] - b[0]);
  // Reversed and overlapping search terms must never duplicate display text.
  const merged = [];
  for (const [start, end] of ranges) {
    const last = merged.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}

function writeField(element, value, ranges) {
  if (!ranges.length) {
    element.textContent = value;
    return;
  }
  let pos = 0;
  for (const [start, end] of ranges) {
    const mark = document.createElement("mark");
    mark.textContent = value.slice(start, end);
    element.append(value.slice(pos, start), mark);
    pos = end;
  }
  element.append(value.slice(pos));
}

function fillCompany(template, company, ranges) {
  const item = template.content.cloneNode(true);
  const get = selector => item.querySelector(selector);
  writeField(get(".company-name"), company.name, ranges.name);
  writeField(get(".company-number"), company.company_number, ranges.company_number);
  get(".copy-number").setAttribute("aria-label", "Copy company number " + company.company_number);
  if (company.old_name?.trim()) {
    get(".former-name").hidden = false;
    writeField(get(".old-name"), company.old_name, ranges.old_name);
  }
  get(".company-state").textContent = company.state;
  const badge = get(".status-badge");
  badge.dataset.status = company.status;
  badge.textContent = company.status;
  const time = get(".incorporated");
  time.dateTime = company.incorporated;
  time.textContent = formatDate(company.incorporated);
  get(".paid-up-capital").textContent = formatCapital(company.paid_up_capital_inr);
  return item;
}

export function renderCompanies(matches, details, query, { start, end }) {
  const rows = document.createDocumentFragment();
  const cards = document.createDocumentFragment();
  const rowTemplate = document.getElementById("company-row-template");
  const cardTemplate = document.getElementById("company-card-template");
  matches.slice(start, end).forEach((company, i) => {
    const detail = details[start + i];
    const ranges = {};
    for (const field of ["name", "old_name", "company_number"]) {
      ranges[field] = highlightRanges(company[field] ?? "", field, detail, query);
    }
    rows.append(fillCompany(rowTemplate, company, ranges));
    cards.append(fillCompany(cardTemplate, company, ranges));
  });
  document.getElementById("company-rows").replaceChildren(rows);
  document.getElementById("company-cards").replaceChildren(cards);
}

export function renderPagination({ page, pages }) {
  const numbers = document.getElementById("page-numbers");
  document.getElementById("pagination").hidden = pages <= 1;
  document.getElementById("previous-page").disabled = page <= 1;
  document.getElementById("next-page").disabled = page >= pages;
  document.getElementById("page-summary").textContent = pages ? `Page ${page} of ${pages}` : "";
  const links = document.createDocumentFragment();
  if (pages > 1) {
    for (const n of pageLinks(page, pages)) {
      const link = document.createElement(n === "…" ? "span" : "button");
      link.textContent = n;
      if (n === "…") link.setAttribute("aria-hidden", "true");
      else {
        link.type = "button";
        link.dataset.page = n;
        link.setAttribute("aria-label", "Page " + n);
        if (n === page) link.setAttribute("aria-current", "page");
      }
      links.append(link);
    }
  }
  numbers.replaceChildren(links);
}

export function showCopyState(button, state) {
  const number = button.parentElement.querySelector(".company-number");
  const feedback = document.getElementById("copy-feedback");
  button.parentElement.querySelector(".copy-help")?.remove();
  button.dataset.copyState = state;
  button.textContent = state === "success" ? "Copied" : "Copy";
  button.setAttribute("aria-label", button.textContent + " company number " + number.textContent);
  if (state === "error") {
    const selection = window.getSelection();
    selection?.selectAllChildren(number);
    const help = document.createElement("small");
    help.className = "copy-help";
    help.textContent = "Automatic copy unavailable. Select the number and use Ctrl+C, ⌘C or long-press to copy.";
    button.after(help);
    feedback.textContent = help.textContent;
  } else {
    feedback.textContent = state === "success" ? "Copied company number " + number.textContent : "";
  }
}
