import { CsvError, loadCompanies, uniqueValues } from "./data.js";
import { buildSearchIndex, searchCompanies } from "./search.js";
import { pageInfo, renderCompanies, renderPagination, showCopyState } from "./ui.js";
import { downloadCSV } from "./export.js";

const main = document.querySelector("#main-content");
const form = document.querySelector("#search-form");
const input = document.querySelector("#company-search");
const submit = document.querySelector("#submit-search");
const clearSearch = document.querySelector("#clear-search");
const resetAll = document.querySelector("#reset-all");
const stateFilter = document.querySelector("#state-filter");
const statusFilter = document.querySelector("#status-filter");
const clearFilters = document.querySelector("#clear-filters");
const loading = document.querySelector("#loading-state");
const errorBox = document.querySelector("#error-state");
const retryButton = document.querySelector("#retry-load");
const count = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const emptyMessage = document.querySelector("#empty-message");
const resultsContent = document.querySelector("#results-content");

const pagination = document.querySelector("#pagination");
const download = document.querySelector("#download-csv");
const copyFeedback = document.querySelector("#copy-feedback");

export let companies = [];
export let matchingCompanies = [];
export let matchDetails = [];
export let totalBeforeFilters = 0;
let searchIndex = [];
let currentPage = 1;
let appliedQuery = "";
let copyTimer;
let copyButton;
let copyAttempt = 0;
let isLoading = false;
let searchTimer;
const DEBOUNCE_MS = 250;

function populateSelect(select, values) {
  const defaultOption = select.options[0];
  select.replaceChildren(defaultOption, ...values.map(value => new Option(value, value)));
  select.selectedIndex = 0;
}

function setSearchEnabled(enabled) {
  for (const control of [input, submit, stateFilter, statusFilter, resetAll]) {
    control.disabled = !enabled;
  }
  clearSearch.disabled = !enabled || !input.value;
}

function companyCount(n) {
  return n === 1 ? "1 company" : `${n} companies`;
}

function updateSummary() {
  const size = matchingCompanies.length;
  const filtered = Boolean(stateFilter.value || statusFilter.value);
  download.disabled = size === 0;
  resultsContent.hidden = size === 0;
  emptyState.hidden = size > 0;

  // Reuse the existing button even when the empty-state section is hidden.
  clearFilters.hidden = !filtered;
  if (filtered && size > 0) {
    resetAll.before(clearFilters);
  } else {
    emptyMessage.after(clearFilters);
  }

  if (size > 0) return;
  if (filtered && totalBeforeFilters > 0) {
    emptyMessage.textContent =
      `The selected filters exclude all matches (${companyCount(totalBeforeFilters)}). ` +
      "Clear the filters to see them without changing your search.";
  } else {
    emptyMessage.textContent =
      "Check the spelling, try a shorter name or search by company number." +
      (filtered ? " You can also remove the state or status filters." : "");
  }
}

function clearCopyFeedback() {
  clearTimeout(copyTimer);
  copyAttempt++;
  if (copyButton?.isConnected) showCopyState(copyButton, "");
  copyButton = null;
  copyFeedback.textContent = "";
}

function showPage(requested) {
  clearCopyFeedback();
  const info = pageInfo(matchingCompanies.length, requested);
  currentPage = info.page;
  count.textContent = info.summary;
  renderCompanies(matchingCompanies, matchDetails, appliedQuery, info);
  renderPagination(info);
}

function runSearch() {
  // Immediate actions replace any pending live search.
  clearTimeout(searchTimer);
  if (!companies.length) return;
  appliedQuery = input.value;
  const result = searchCompanies(searchIndex, {
    query: appliedQuery,
    state: stateFilter.value,
    status: statusFilter.value
  });
  matchingCompanies = result.matches;
  matchDetails = result.matchDetails;
  totalBeforeFilters = result.totalBeforeFilters;
  clearSearch.disabled = !input.value;
  updateSummary();
  showPage(1);
}

function scheduleSearch() {
  clearSearch.disabled = !input.value;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(runSearch, DEBOUNCE_MS);
}

function resetFilters() {
  stateFilter.value = "";
  statusFilter.value = "";
}

input.addEventListener("input", scheduleSearch);
stateFilter.addEventListener("change", runSearch);
statusFilter.addEventListener("change", runSearch);

// A native form submit covers both pressing Enter and clicking Search.
form.addEventListener("submit", event => {
  event.preventDefault();
  runSearch();
});

clearSearch.addEventListener("click", () => {
  input.value = "";
  runSearch();
  input.focus();
});

clearFilters.addEventListener("click", () => {
  resetFilters();
  runSearch();
  input.focus();
});

// Both reset buttons target this form. The native reset event fires before
// the browser restores field values, so set the values before searching.
form.addEventListener("reset", event => {
  event.preventDefault();
  input.value = "";
  resetFilters();
  runSearch();
  input.focus();
});

pagination.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button || button.disabled) return;
  // A click during the debounce must never paginate an outdated query.
  if (input.value !== appliedQuery) return runSearch();
  const page = button.id === "previous-page" ? currentPage - 1
    : button.id === "next-page" ? currentPage + 1 : Number(button.dataset.page);
  if (page === currentPage) return;
  showPage(page);
  count.focus({ preventScroll: true });
  count.scrollIntoView({ block: "start" });
});

download.addEventListener("click", () => {
  if (input.value !== appliedQuery) runSearch();
  downloadCSV(matchingCompanies);
});

// Delegation also covers buttons created by later page changes.
resultsContent.addEventListener("click", async event => {
  const button = event.target.closest(".copy-number");
  if (!button) return;
  clearCopyFeedback();
  copyButton = button;
  const attempt = copyAttempt;
  const number = button.parentElement.querySelector(".company-number").textContent;
  let state;
  try {
    await navigator.clipboard.writeText(number);
    state = "success";
  } catch {
    // Includes unsupported Clipboard API and permission denial.
    state = "error";
  }
  // A slow permission prompt may outlive the row that started it.
  if (attempt !== copyAttempt || !button.isConnected) return;
  showCopyState(button, state);
  if (state === "success") copyTimer = setTimeout(clearCopyFeedback, 2000);
});

async function initialize() {
  if (isLoading || companies.length) return;
  isLoading = true;
  loading.hidden = false;
  errorBox.hidden = true;
  retryButton.disabled = true;
  setSearchEnabled(false);
  download.disabled = true;
  resultsContent.hidden = true;
  pagination.hidden = true;
  emptyState.hidden = true;
  count.textContent = "";

  try {
    const records = await loadCompanies(main.dataset.csvUrl);
    searchIndex = buildSearchIndex(records);
    populateSelect(stateFilter, uniqueValues(records, "state"));
    populateSelect(statusFilter, uniqueValues(records, "status"));
    companies = records;
    setSearchEnabled(true);
    runSearch();
  } catch (error) {
    const message = error instanceof CsvError
      ? `Check the company file and retry. ${error.message}`
      : "Could not load company records. Check your connection and the CSV file, then retry.";
    errorBox.querySelector("p").textContent = message;
    errorBox.hidden = false;
    retryButton.disabled = false;
    console.error(error);
    if (error.issues?.length) console.table(error.issues);
  } finally {
    loading.hidden = true;
    isLoading = false;
  }
}

retryButton.addEventListener("click", initialize);
initialize();
