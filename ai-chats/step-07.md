# Company Search Analysis · Step 7

[Full transcript](./full-conversation.md) · [Shared conversation](https://chatgpt.com/share/6b351b7e-d150-83ec-ba83-a135491ea87f?ogimg=plain)

## 07 · User

Okay, let's move to Step 7 — Basic search,
text normalisation and filtering.

Now that our CSV loading and validation are working,
I want to implement the core search functionality.

Since searching is one of the most important parts
of this assignment, I want it to be accurate,
user-friendly and easy to maintain.

Please implement search.js and make the necessary
changes in app.js.

My requirements are:

1. Company Search

Users should be able to search using:
- Current company name
- Former company name
- Full company number
- Partial company number
- Partial company name

Search should be case-insensitive.

If a company matches both its current and former
name, it should appear only once.

Companies having identical names but different
company numbers must remain separate records.

2. Text Normalisation

Handle the following situations:
- Uppercase and lowercase differences
- Leading and trailing spaces
- Multiple spaces between words
- Unnecessary punctuation
- Full stops and commas
- Common company abbreviations

For example, these searches should produce
equivalent results:

Manthan Logistics Private Limited
manthan logistics private limited
MANTHAN LOGISTICS PVT LTD
Manthan Logistics Pvt. Ltd.
  Manthan   Logistics   Pvt Ltd

Handle abbreviations such as:
- Pvt and Private
- Ltd and Limited
- Pvt Ltd and Private Limited

Use whole-word replacements so that normalisation
doesn't accidentally change unrelated words.

Preserve the original company information for
display purposes.

3. Search Logic

- Support exact and partial matching.
- Support multiple search words within the same
  company name.
- Handle empty former names safely.
- Handle special characters without crashing.
- Treat company numbers as identifiers.
- Avoid modifying the original dataset.
- Preserve CSV order until ranking is implemented.

4. State and Status Filters

Implement:
- State-only filtering
- Status-only filtering
- Combined state and status filtering
- Search combined with both filters

All selected conditions should work together
using AND logic.

An empty search should return all companies
that match the selected filters.

5. User Interaction

- Enable search controls after successful CSV loading.
- Implement live search with a short debounce
  of around 250 milliseconds.
- Support the Search button and Enter key.
- Update results immediately when filters change.
- Implement the Clear search button.
- Implement Reset all.
- Implement Clear filters while retaining the query.
- Update the matching company count dynamically.
- Prevent unnecessary page refreshes.
- Cancel pending searches when resetting.

6. No Results Handling

Use the existing empty-state HTML.

When no companies match, display a helpful
message suggesting that the user:
- Check the spelling.
- Try a shorter company name.
- Search using the company number.
- Remove restrictive filters.

Hide the empty state when matching records
become available again.

7. Performance and Code Structure

- Use vanilla JavaScript and ES modules.
- Perform all searches using the existing
  in-memory company array.
- Do not fetch the CSV again during searching.
- Precompute normalised searchable values once
  after successful loading if appropriate.
- Keep search.js independent of DOM manipulation.
- Keep event handling and application state
  management in app.js.
- Avoid unnecessary dependencies.
- Use meaningful function names and comments.

Please design the search logic so that we can
add fuzzy matching and relevance ranking in
Step 8 without rewriting everything.

8. Testing

Use actual company records from our CSV and test:

- Exact company name
- Partial company name
- Former company name
- Full company number
- Partial company number
- Uppercase and lowercase queries
- Extra spaces
- Abbreviations
- Punctuation
- Empty search
- Duplicate registered names
- State filtering
- Status filtering
- Combined filters
- Search with combined filters
- No matching results
- Clear search and reset
- Rapid typing and debounce behaviour

Create automated tests in tests/search.test.mjs
and rerun the existing data tests.

Also perform browser testing and verify that
searching does not trigger additional CSV requests.

9. Deliverables

- Complete search.js
- Updated app.js
- Automated search tests
- Updated project ZIP
- Browser testing results
- Actual search queries and matching record counts
- Instructions for testing in Chrome DevTools

10. Explanation

Explain the following concepts in simple language
using examples from our implementation:

- String normalisation
- Regular expressions
- includes()
- filter()
- every() and some()
- Debouncing
- Precomputed search values
- AND and OR conditions
- Time and space complexity

Also provide important interview questions and
answers related to this implementation.

Please preserve the existing HTML, CSS, responsive
design, CSV validation and original dataset.

For this step, implement search logic, filtering,
result counts and empty-state handling.

Do not implement fuzzy matching, relevance ranking,
full table/card rendering, pagination, highlighting,
copy functionality or CSV download yet.

We will implement those separately in the
upcoming steps.

Before writing code, briefly explain your proposed
search algorithm and why it is suitable for our
600-company dataset. Then implement and test it.

---

## 07 · ChatGPT

# Step 7 — Basic Search, Normalisation and Filtering

The core search functionality is implemented and tested using your original 600-company dataset.

Users can now search by current name, former name, full or partial company number and partial company name, alongside state and status filters.

**All 33 automated tests and 14 browser checks passed.**

## 1. Download updated project

| File | Description |
|---|---|
| **[filesure-company-search.zip](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search.zip)** | Complete updated project |
| [search.js](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/js/search.js) | Search algorithm, normalisation and filtering |
| [app.js](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/js/app.js) | Event handling, debounce and application state |
| [search.test.mjs](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/tests/search.test.mjs) | 19 automated search tests |
| [FileSure-Search-Tests.jpg](sandbox:/workspace/shared/FileSure-Search-Tests.jpg) | Chrome testing results |

The ZIP also contains a browser testing page and updated testing documentation.

---

## 2. Actual browser testing preview

![FileSure Step 7 browser testing results](sandbox:/workspace/shared/FileSure-Search-Tests.jpg)

The application now displays dynamic matching counts. The matching company objects are stored in memory for future rendering.

As requested, the following features remain unimplemented:

- Fuzzy matching.
- Relevance ranking.
- Company table and card rendering.
- Pagination.
- Search highlighting.
- Copy functionality.
- CSV download.

The original HTML, CSS, responsive design, CSV validation and dataset are unchanged.

---

# 3. Search algorithm

I selected a **linear search with precomputed normalised values**.

With only 600 companies, scanning the in-memory records is a straightforward approach that is easy to understand, test and extend.

```mermaid
flowchart TD
    A["Load and validate CSV"] --> B["Precompute searchable values"]
    B --> C["Store search index in memory"]
    C --> D["User enters query"]
    D --> E["Wait 250 milliseconds"]
    E --> F["Normalise query"]
    F --> G{"Company number or name matches?"}
    G -->|No| H["Exclude company"]
    G -->|Yes| I{"Selected state matches?"}
    I -->|No| H
    I -->|Yes| J{"Selected status matches?"}
    J -->|No| H
    J -->|Yes| K["Include company"]
    K --> L["Update matching count"]
    L --> M{"Any results?"}
    M -->|Yes| N["Store matching records"]
    M -->|No| O["Show helpful empty state"]
```

The Search button, Enter key and filter changes bypass the debounce delay and perform an immediate search.

---

# 4. Actual search results from your CSV

These counts were calculated using the implemented search algorithm.

| Search query | State | Status | Matches |
|---|---|---|---:|
| Empty search | All | All | 600 |
| `Manthan` | All | All | 33 |
| `Manth` | All | All | 33 |
| `Manthan Logistics` | All | All | 7 |
| `Logistics Manthan` | All | All | 7 |
| `Manthan Logistics Private Limited` | All | All | 6 |
| `MANTHAN LOGISTICS PVT LTD` | All | All | 6 |
| `Manthan Logistics Pvt. Ltd.` | All | All | 6 |
| `Everline Foods` | All | All | 1 |
| `Girnar Infra (India) Ltd.` | All | All | 1 |
| `U16488TG1997PTC100685` | All | All | 1 |
| `100685` | All | All | 1 |
| `TG1997PTC` | All | All | 3 |
| Empty search | Telangana | All | 45 |
| Empty search | All | Active | 339 |
| Empty search | Telangana | Active | 24 |
| `Manthan Logistics` | Telangana | Active | 2 |
| `Manthan Logistics` | Delhi | Active | 0 |
| `XYZABC123` | All | All | 0 |

### Why does Manthan Logistics Private Limited return six results?

The dataset contains five companies with the exact registered name:

**Manthan Logistics Private Limited**

It also contains:

**Manthan Logistics India Private Limited**

The sixth company contains all four requested words, so it qualifies under our multiple-word matching rules.

In Step 8, relevance ranking can prioritise the five exact matches above the additional match.

For now, all six remain in their original CSV order.

---

# 5. Understanding `search.js`

The complete source code is available in the downloadable file. Let's understand its important functions.

## A. String normalisation

Normalisation converts different representations of a company name into a consistent searchable format.

```javascript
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
```

### Example

| Original input | Normalised output |
|---|---|
| `MANTHAN LOGISTICS PVT LTD` | manthan logistics private limited |
| `Manthan Logistics Pvt. Ltd.` | manthan logistics private limited |
| `  Manthan   Logistics   Pvt Ltd` | manthan logistics private limited |
| `Girnar Infra (India) Limited` | girnar infra india limited |
| `Everline Foods Pvt Ltd` | everline foods private limited |

All five variations of Manthan Logistics requested in your prompt returned the same six company numbers in the same order.

### Why use whole-word replacement?

Consider an unrelated word such as `PvtBank`.

Replacing every occurrence of `pvt` could incorrectly convert it into `privatebank`.

Our implementation compares each complete word.

```javascript
if (word === "pvt") return "private";
```

Therefore, `PvtBank` remains `pvtbank`.

---

## B. Regular expressions — Regex

A regular expression is a pattern used to find or replace text.

Our normalisation function contains:

```javascript
.replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
```

| Regex component | Meaning |
|---|---|
| `\p{L}` | Letters |
| `\p{M}` | Combining marks used in Unicode text |
| `\p{N}` | Numeric characters |
| `^` inside brackets | Characters outside the specified set |
| `+` | One or more consecutive characters |
| `g` | Apply throughout the string |
| `u` | Enable Unicode-aware matching |

This handles punctuation, repeated spaces, commas, brackets and full stops.

For example:

```text
Girnar, Infra (India) Ltd.
```

Becomes:

```text
girnar infra india limited
```

User input is never executed as a regular expression, so entering special regex characters does not crash the search.

---

## C. Precomputed search values

Instead of normalising every company repeatedly whenever a user types, we prepare searchable values immediately after loading the CSV.

```javascript
export function buildSearchIndex(companies) {
  return companies.map(company => ({
    company,
    number: normalizeNumber(
      company.company_number
    ),
    names: [
      normalizeName(company.name),
      normalizeName(company.old_name)
    ].filter(Boolean)
  }));
}
```

An actual record produces searchable values similar to:

```javascript
{
  number: "U16488TG1997PTC100685",

  names: [
    "manthan logistics private limited",
    "harbourly electricals private limited"
  ]
}
```

The index also retains a reference to the original company object.

### Benefits

- Normalisation happens once per company.
- Original company information remains unchanged.
- Current and former names remain separate.
- Search operations reuse prepared values.
- Fuzzy matching can reuse these values later.

---

## D. `includes()`

The `includes()` method checks whether a string contains another string.

```javascript
"manthan logistics".includes("manth")
```

Output:

```javascript
true
```

It is useful when users enter only part of a company name or number.

```javascript
"U16488TG1997PTC100685".includes("100685")
```

Output:

```javascript
true
```

Company numbers are kept as strings so their letters, character order and leading zeros are preserved.

---

## E. `every()`

The `every()` method checks whether all elements satisfy a condition.

```javascript
function matchesName(name, words) {
  return words.every(
    word => name.includes(word)
  );
}
```

Suppose the user searches:

```text
Logistics Manthan
```

The query becomes:

```javascript
["logistics", "manthan"]
```

The algorithm checks the registered company name.

| Word | Present in company name? |
|---|---|
| logistics | Yes |
| manthan | Yes |

Both conditions pass, so the company matches even though the word order is different.

---

## F. `some()`

The `some()` method returns true when at least one element satisfies a condition.

```javascript
return entry.names.some(
  name => matchesName(name, query.words)
);
```

Consider this actual record:

| Field | Value |
|---|---|
| Current name | Manthan Logistics Private Limited |
| Former name | Harbourly Electricals Private Limited |

| User search | Match |
|---|---|
| Manthan Logistics | Yes |
| Harbourly Electricals | Yes |
| Manthan Harbourly | No |

The last search fails because the two words belong to different company names.

This prevents misleading matches produced by combining unrelated words from current and former names.

---

## G. `filter()`

The `filter()` method creates a new array containing only elements that satisfy a condition.

For example:

```javascript
const activeCompanies = companies.filter(
  company => company.status === "Active"
);
```

This returns 339 companies from your dataset.

The original array still contains all 600 records.

Our search implementation uses `filter()` for both text matching and state/status filtering.

---

# 6. Understanding AND and OR conditions

This is one of the most important interview concepts in this project.

### OR logic for search

A company qualifies when the query matches any of the following:

- Current name **OR**
- Former name **OR**
- Company number.

### AND logic for filters

A company must satisfy all selected conditions:

- Search query **AND**
- Selected state **AND**
- Selected status.

Our implementation uses:

```javascript
function matchesFilters(company, state, status) {
  return (!state || company.state === state) &&
         (!status || company.status === status);
}
```

Here, `!state` means that no state filter has been selected.

### Actual example

User selects:

- Search — Manthan Logistics
- State — Telangana
- Status — Active

| Company number | State | Status | Included |
|---|---|---|---|
| U16488TG1997PTC100685 | Telangana | Active | Yes |
| U41667KA1994PTC104110 | Karnataka | Active | No |
| U36240MH2012PTC125756 | Maharashtra | Amalgamated | No |
| U98736TG2000PTC157129 | Telangana | Active | Yes |

Final result — **2 matching companies**.

---

# 7. Debouncing — 250 milliseconds

Imagine a user typing `Manthan`.

Without debouncing, the application could perform seven searches:

```text
M
Ma
Man
Mant
Manth
Mantha
Manthan
```

With debouncing, the application waits until the user pauses typing.

```javascript
const DEBOUNCE_MS = 250;

function scheduleSearch() {
  clearSearch.disabled = !input.value;

  clearTimeout(searchTimer);

  searchTimer = setTimeout(
    runSearch,
    DEBOUNCE_MS
  );
}
```

### How it works

1. The user types a character.
2. A 250ms timer starts.
3. Typing another character cancels the previous timer.
4. A new timer starts.
5. The search executes after the user pauses for 250ms.

The browser test confirmed that four rapid input changes produced exactly one result-count update.

Clicking Search, pressing Enter, changing filters or resetting cancels any pending timer.

---

# 8. User interaction behaviour

| Action | Behaviour |
|---|---|
| Type in search bar | Search after 250ms |
| Press Enter | Immediate search |
| Click Search | Immediate search |
| Change state | Immediate filtering |
| Change status | Immediate filtering |
| Clear search | Remove query and preserve filters |
| Clear filters | Remove filters and preserve query |
| Reset all | Remove query and both filters |
| Empty search | Return all companies satisfying filters |
| Invalid query | Display helpful empty state |
| Query containing only punctuation | Return zero matches |

### Intelligent empty-state handling

The implementation distinguishes between two situations.

**Situation 1 — No company matches the query**

> **No matching companies**
>
> Check the spelling, try a shorter name or search by company number.

**Situation 2 — Filters exclude matching companies**

> **No matching companies**
>
> The selected filters exclude all matches (6 companies). Clear the filters to see them without changing your search.

This helps users understand whether the problem is their search query or their selected filters.

---

# 9. Automated testing results

## Search tests

| Test category | Result |
|---|---|
| Exact company name | ✅ Passed |
| Partial company name | ✅ Passed |
| Former company name | ✅ Passed |
| Full company number | ✅ Passed |
| Partial company number | ✅ Passed |
| Case-insensitive matching | ✅ Passed |
| Extra spaces | ✅ Passed |
| Abbreviations | ✅ Passed |
| Punctuation | ✅ Passed |
| Empty search | ✅ Passed |
| Duplicate registered names | ✅ Passed |
| Current and former name deduplication | ✅ Passed |
| State filtering | ✅ Passed |
| Status filtering | ✅ Passed |
| Combined filtering | ✅ Passed |
| Search with filters | ✅ Passed |
| No matching results | ✅ Passed |
| Original dataset preservation | ✅ Passed |

### Final test summary

| Test suite | Passed | Failed |
|---|---:|---:|
| Existing data tests | 14 | 0 |
| New automated search tests | 19 | 0 |
| Chrome browser checks | 14 | 0 |
| **Total** | **47** | **0** |

I additionally checked the Enter key directly in Chrome.

The browser recorded a single CSV request during the automated interaction tests, including repeated searches, dropdown changes and reset operations.

## Run the automated tests yourself

Open the VS Code terminal in your project directory.

```bash
node --test tests/data.test.mjs tests/search.test.mjs
```

Expected result:

```text
Tests:     33
Passed:    33
Failed:     0
Skipped:    0
```

The additional 14 browser checks can be run by opening `tests/search.browser.html` through Live Server.

Keep the browser tab active while the checks execute.

---

# 10. How to verify using Chrome DevTools

## Step A — Run the application

1. Extract the updated ZIP.
2. Open the project folder in VS Code.
3. Right-click `index.html`.
4. Select **Open with Live Server**. ([marketplace.visualstudio.com](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer&utm_source=chatgpt.com))

Use the main application page for Step 7. The previous `preview.html` remains a static demonstration.

## Step B — Verify matching records

Press **F12 → Console**.

Enter:

```javascript
const app = await import("./js/app.js")
```

Check the total loaded companies:

```javascript
app.companies.length
```

Expected output:

```text
600
```

Now search for `Manthan Logistics` using the website.

Run:

```javascript
app.matchingCompanies.length
```

Expected output:

```text
7
```

Display the actual matching records:

```javascript
console.table(app.matchingCompanies)
```

This is particularly useful during Step 7 because result rendering hasn't been implemented yet.

### Inspect selected company fields

```javascript
console.table(
  app.matchingCompanies.map(company => ({
    name: company.name,
    number: company.company_number,
    state: company.state,
    status: company.status
  }))
)
```

Change the filters and execute the command again to inspect the updated matches.

## Step C — Verify that CSV is loaded once

1. Open **DevTools → Network**.
2. Refresh the page once.
3. Enter `companies.csv` in the Network filter box. Chrome supports filtering recorded requests by URL or filename. ([developer.chrome.com](https://developer.chrome.com/docs/devtools/network/reference/?utm_source=chatgpt.com))
4. Perform multiple searches.
5. Change state and status.
6. Clear the query.
7. Reset all filters.

The CSV request count should remain **one** during that page session.

## Step D — Verify debouncing

1. Open **DevTools → Sources**.
2. Open `js/app.js`.
3. Find the `runSearch()` function.
4. Set a breakpoint inside the function.
5. Type `Manthan` rapidly.

The debugger should pause after you stop typing.

Resume execution and try pressing Enter to verify immediate searching.

---

# 11. Time and space complexity

Let:

- **N** = number of companies.
- **L** = average length of searchable company information.
- **K** = number of words in the search query.
- **M** = number of matching companies.

| Operation | Time complexity |
|---|---|
| Precomputing normalised values | O(N × L) |
| State/status filtering | O(N) |
| Multiple-word name search | Approximately O(N × K × L) for short query terms |
| Creating the matching array | O(M) |
| Updating the displayed count | O(1) |

The exact substring-search cost also depends on the query word lengths and JavaScript engine implementation.

### Space complexity

| Storage | Complexity |
|---|---|
| Precomputed searchable strings | O(N × L) |
| Temporary search and result arrays | O(N) worst case |

For 600 companies, this approach is appropriate and remains relatively easy to maintain.

---

# 12. Important interview questions and answers

### Q1. Which search algorithm did you implement?

I implemented linear search using precomputed normalised company information. It supports current names, former names, partial names and company numbers.

### Q2. Why did you choose linear search?

The dataset contains only 600 records. A linear scan avoids additional infrastructure and supports flexible substring and multiple-word matching.

### Q3. Why did you normalise company names?

Users may enter different capitalisation, abbreviations, punctuation and spacing. Normalisation converts these variations into a consistent searchable representation.

### Q4. What is the difference between `some()` and `every()`?

`some()` returns true when at least one condition passes. `every()` returns true when all conditions pass.

I use `some()` to check current or former names and `every()` to verify that all search words appear within the same name.

### Q5. How did you prevent duplicate results?

Each company has one search-index entry containing its current name, former name and company number. Even when multiple fields match, that entry is included only once.

### Q6. Why didn't you remove companies with identical registered names?

The dataset contains distinct companies with identical names. Their unique company numbers identify them, so removing duplicate names would cause valid records to disappear.

### Q7. What is debouncing?

Debouncing delays execution until the user stops performing an action for a specified time. I used a 250ms debounce to avoid unnecessary searches during rapid typing.

### Q8. How did you improve search performance?

I loaded the CSV once, precomputed normalised values, reused the in-memory dataset and applied debouncing to live search.

### Q9. Why are company numbers treated as strings?

Company numbers contain letters and digits. String storage preserves their formatting, character order and leading zeros.

### Q10. How will you add fuzzy matching later?

The name-matching logic is isolated inside `matchesName()`. I can extend it with Damerau-Levenshtein distance and introduce relevance scoring while retaining the existing data loading, normalisation, filtering and event-handling structure.

### Q11. What happens if the dataset grows to millions of companies?

I would evaluate server-side search, database indexes, specialised search engines and server-side pagination to reduce browser memory consumption and search latency.

---

## Project progress

| Step | Task | Status |
|---|---|---|
| 1 | Dataset analysis | ✅ Completed |
| 2 | UI and architecture | ✅ Completed |
| 3 | HTML structure | ✅ Completed |
| 4 | Desktop CSS | ✅ Completed |
| 5 | Responsive design | ✅ Completed |
| 6 | CSV loading and validation | ✅ Completed |
| 7 | Basic search and filtering | ✅ Completed |
| 8 | Fuzzy matching and relevance ranking | Next |
| 9 | Result rendering, highlighting, pagination and copy | Pending |
| 10 | Final testing, documentation and deployment | Pending |

**Next step — Step 8: Damerau-Levenshtein fuzzy matching and relevance ranking.**

This is the most important remaining part of the search algorithm. We will make searches such as `Manthn Logistcs`, `Bluepeek` and `Manhtan` return relevant companies while carefully controlling incorrect matches.
