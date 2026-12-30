# Company Search Analysis · Step 9

[Full transcript](./full-conversation.md) · [Shared conversation](https://chatgpt.com/share/6b351b7e-d150-83ec-ba83-a135491ea87f?ogimg=plain)

## 09 · User

Okay, let's move to Step 9 — Complete result
rendering and user interaction.

Now that our search engine, fuzzy matching and
relevance ranking are working, I want to connect
everything to the existing user interface.

This step should make our website fully functional
for desktop, tablet and mobile users.

Please implement ui.js and make the necessary
changes in app.js.

Use our existing HTML templates, CSS, responsive
design and search architecture.

My requirements are:

1. Dynamic Company Result Rendering

Display actual company records from the
matchingCompanies array.

Use the existing HTML templates:
- company-row-template
- company-card-template

Display all seven company fields:
- Company name
- Company number
- Former company name
- State
- Incorporation date
- Company status
- Paid-up capital

Preserve the relevance order calculated in Step 8.

Companies with identical names but different
company numbers must remain separate.

Do not hardcode any company records.

2. Desktop, Tablet and Mobile Layout

Desktop:
- Display results in the existing table.
- Maintain proper column alignment.
- Keep financial values right-aligned.

Tablet:
- Display two-column company cards.

Mobile:
- Display single-column company cards.
- Keep the complete company number visible.
- Ensure long company names wrap correctly.
- Maintain comfortable spacing and touch targets.

Use our existing responsive.css breakpoints.

The same records must appear in the same order
across all screen sizes.

3. Dynamic Search Highlighting

Use the existing matchDetails array from Step 8.

Highlight relevant text using the HTML mark element.

Support highlighting for:
- Exact company names
- Partial company names
- Multiple search words
- Former company names
- Full company numbers
- Partial company numbers
- Fuzzy matches
- Abbreviations

For example:

If the user searches Manthn Logistcs,
highlight Manthan and Logistics in the actual
company name.

If the user searches Everlien Foods,
highlight the matching former company name.

If the user searches 100685,
highlight only that matching part of the
company number.

Use the original text for display and correctly
map normalised matches back to the original words.

Handle company number highlighting separately
because its matchedWords array can be empty.

Do not highlight unrelated text.

Use safe DOM methods, textContent and text nodes
instead of inserting untrusted HTML.

4. Former Company Names

Display the former company name only when
old_name contains a value.

Use the existing Formerly label.

When a result matches through its former name,
make it clear why that company appeared.

For example:

Quillon Agro India Private Limited
Formerly Everline Foods Pvt Ltd

Keep the explanation subtle and professional.

5. Company Status Badges

Use the existing status badge styles and
data-status attributes.

Support all four statuses:

- Active
- Amalgamated
- Strike Off
- Under Liquidation

Preserve our existing colour scheme.

Status information should remain understandable
without relying entirely on colour.

6. Indian Currency and Date Formatting

Use Intl.NumberFormat with the en-IN locale.

Examples:

42900000 → ₹4,29,00,000
1000000 → ₹10,00,000
500000 → ₹5,00,000
0 → ₹0

Display dates in a readable format.

Example:

1997-10-23 → 23 Oct 1997

Avoid timezone-related date changes.

Keep the original ISO date in the datetime
attribute of the time element.

Do not modify the original CSV values.

7. Pagination

Implement client-side pagination with 10
companies per page.

For 600 companies, there should be 60 pages.

Desktop and tablet:
- Previous button
- Numbered page buttons
- Next button
- Current page indication
- Ellipsis for large page ranges

Example:

Previous  1  2  3  ...  60  Next

Mobile:
- Previous button
- Page 1 of 60
- Next button

Display a clear result summary.

Example:

Showing 1–10 of 600 companies

Requirements:

- Disable Previous on the first page.
- Disable Next on the last page.
- Reset to page 1 when the search changes.
- Reset to page 1 when filters change.
- Preserve the query and filters during pagination.
- Hide unnecessary pagination for zero or one page.
- Handle the final page correctly.
- Keep matchDetails aligned with paginated records.
- Render only the current page's records.
- Avoid fetching the CSV again.

Ensure keyboard accessibility and appropriate
focus behaviour when changing pages.

8. Copy Company Number

Implement the existing Copy buttons using
the Clipboard API.

When clicked:
- Copy the complete original company number.
- Change the button text to Copied.
- Display success feedback.
- Restore the button after approximately
  two seconds.

Use the existing data-copy-state styles.

Handle clipboard permission failures gracefully.

Provide a manual selection fallback if automatic
copying is unavailable.

Use event delegation where appropriate so the
buttons continue working after pagination and
new searches.

9. CSV Download

Add a professional Download CSV button in the
results toolbar.

I want users to be able to download the entire
company list or their current search results.

Behaviour:

- Empty search with no filters downloads all
  600 companies.
- Active search downloads all matching companies.
- Applied filters download all filtered companies.
- Export every matching page, not just the
  currently visible 10 records.
- Preserve the relevance order.
- Disable download when no results exist.

Use the original seven CSV columns and values.

Handle:
- Commas
- Double quotes
- Unicode characters
- Empty former names
- Newlines
- Excel compatibility
- Spreadsheet formula injection risks

Use Blob and URL.createObjectURL with appropriate
cleanup.

Do not include HTML highlighting, ranking metadata
or formatted currency in exported data.

Use a meaningful filename such as:

filesure-companies.csv

10. Loading, Empty and Error States

Preserve all existing states from previous steps.

- Show loading feedback while fetching data.
- Display results after successful loading.
- Show helpful guidance when no results exist.
- Hide old results when a search returns nothing.
- Preserve Clear filters and Reset all behaviour.
- Preserve retry functionality.

Ensure that the table, mobile cards, result
counts, pagination and download button always
remain synchronised.

11. Performance and Code Quality

Use vanilla JavaScript and ES modules.

Keep responsibilities separate:

data.js — CSV loading and validation
search.js — Search and filtering
fuzzy.js — Typo tolerance
ui.js — Rendering, highlighting and formatting
app.js — Application state and event handling

Use additional small modules for CSV export or
pagination only if they improve maintainability.

Use DocumentFragment and template cloning where
appropriate.

Avoid unnecessary DOM updates, duplicated event
listeners and repeated search calculations.

Preserve all existing search algorithms,
normalisation, ranking and debounce behaviour.

Make only necessary HTML and CSS changes for
the new functionality.

12. Functional Testing

Please test the following using actual CSV data:

- Initial display of 600 companies
- First 10 company records
- Last page of results
- Numbered pagination
- Previous and Next
- Search followed by pagination
- Pagination followed by a new search
- Search highlighting
- Fuzzy highlighting
- Former-name highlighting
- Partial company number highlighting
- Copy success and failure
- CSV download of all 600 companies
- CSV download of filtered companies
- Empty results
- Reset all
- Clear filters
- Duplicate registered names
- Currency formatting
- Date formatting
- All four status badges

Verify downloaded CSV files by parsing them
again and comparing their records with the
expected search results.

13. Responsive Browser Testing

Test the actual index.html application at:

- 320px
- 360px
- 390px
- 430px
- 768px
- 1024px
- 1366px
- 1440px

Verify:
- No horizontal scrolling
- No overlapping elements
- Correct table and card visibility
- Correct pagination layout
- Readable long company names
- Complete company numbers
- Touch-friendly buttons
- Proper highlighting
- Consistent results across devices

Please test keyboard navigation and visible
focus indicators as well.

14. Automated Testing

Create suitable automated tests for:

- Pagination calculations
- Currency and date formatting
- Highlighting
- CSV generation and escaping
- Rendering correctness
- Copy functionality
- Search and pagination integration

Rerun all 55 existing automated tests.

Preserve existing test coverage.

Update browser tests where necessary and
explain any changes.

Verify that repeated searches, pagination,
copying and downloading do not cause additional
CSV fetch requests.

15. Deliverables

Please provide:

- Complete ui.js
- Updated app.js
- Any additional JavaScript modules
- Updated index.html if required
- Updated CSS files if required
- Complete updated project ZIP
- New automated tests
- Browser testing results
- Actual desktop screenshot
- Actual tablet screenshot
- Actual mobile screenshot
- Fuzzy search result screenshot
- Empty-state screenshot
- Sample exported CSV

16. Explanation and Interview Preparation

Explain the following concepts in simple language
using our actual implementation:

- DOM manipulation
- HTML template cloning
- DocumentFragment
- Event delegation
- Client-side pagination
- Array slicing
- Search highlighting
- Clipboard API
- Intl.NumberFormat
- Date formatting
- Blob and object URLs
- CSV escaping
- Accessibility
- Safe DOM rendering

Also provide important interview questions
and answers related to this step.

Please preserve our existing professional,
minimal white and navy design.

I don't want unnecessary animations, decorative
elements or major design changes.

The final application should look clean,
professional and suitable for a company
verification platform.

Before implementing, explain your approach
briefly and identify any necessary changes
to the existing files.

Then implement and test everything.

Do not deploy the website or publish the GitHub
repository yet.

We will handle final review, documentation,
AI conversation exports and deployment in Step 10.

---

## 09 · ChatGPT

# Step 9 — Complete Result Rendering and User Interaction ✅

FileSure is now a functional company search application with dynamic results, fuzzy highlighting, responsive company cards, pagination, company number copying and CSV downloads.

**All 68 automated tests and 70 browser checks passed.**

The existing search algorithm, relevance ranking, CSV validation and original 600-company dataset remain unchanged.

## 1. Download the updated project

| File | Description |
|---|---|
| **[filesure-company-search.zip](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search.zip)** | Complete functional project |
| [ui.js](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/js/ui.js) | Rendering, highlighting, formatting and pagination |
| [app.js](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/js/app.js) | Application state and event handling |
| [export.js](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/js/export.js) | CSV generation and downloading |
| [index.html](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/index.html) | Updated HTML |
| [style.css](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/css/style.css) | Updated desktop styles |
| [responsive.css](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/css/responsive.css) | Updated responsive styles |
| [ui.test.mjs](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/tests/ui.test.mjs) | 13 new automated tests |
| [ui.browser.html](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/tests/ui.browser.html) | 44 browser integration checks |
| [search.browser.html](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/tests/search.browser.html) | Updated search regression checks |
| [filesure-companies.csv](sandbox:/workspace/shared/filesure-companies.csv) | Actual exported CSV containing all 600 companies |
| **[STEP9.md](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/STEP9.md)** | Detailed implementation guide, testing results and 12 interview questions |

---

# 2. Actual website preview

These screenshots were captured from the running application in Chrome using your original CSV data.

## Desktop view

![FileSure desktop company search](sandbox:/workspace/shared/FileSure-Desktop-view.jpg)

[FileSure-Desktop-view.jpg](sandbox:/workspace/shared/FileSure-Desktop-view.jpg)

The desktop interface includes aligned filters, a sticky table header, company numbers, status badges, formatted financial information and download controls.

## Tablet view — 768px

![FileSure tablet two-column company cards](sandbox:/workspace/shared/FileSure-Tablet-view.jpg)

[FileSure-Tablet-view.jpg](sandbox:/workspace/shared/FileSure-Tablet-view.jpg)

## Mobile view — 390px

![FileSure mobile company search](sandbox:/workspace/shared/FileSure-Mobile-view.jpg)

[FileSure-Mobile-view.jpg](sandbox:/workspace/shared/FileSure-Mobile-view.jpg)

The mobile layout retains complete company numbers, readable financial values, touch-friendly controls and single-column company cards.

## Fuzzy search preview

**Search query — `Manthn Logistcs`**

![FileSure fuzzy search highlighting](sandbox:/workspace/shared/FileSure-Fuzzy-view.jpg)

[FileSure-Fuzzy-view.jpg](sandbox:/workspace/shared/FileSure-Fuzzy-view.jpg)

The application finds all seven relevant companies and highlights the correctly spelled **Manthan** and **Logistics** in the original records.

## Empty-state preview

**Search query — `XYZABC123`**

![FileSure no matching companies](sandbox:/workspace/shared/FileSure-Empty-state.jpg)

[FileSure-Empty-state.jpg](sandbox:/workspace/shared/FileSure-Empty-state.jpg)

The application removes previous results, hides pagination, disables CSV download and provides helpful recovery instructions.

---

# 3. Features implemented

| Feature | Status |
|---|---|
| Dynamic desktop table | ✅ Complete |
| Two-column tablet cards | ✅ Complete |
| Single-column mobile cards | ✅ Complete |
| All seven company fields | ✅ Complete |
| Exact and partial highlighting | ✅ Complete |
| Fuzzy search highlighting | ✅ Complete |
| Former-name highlighting | ✅ Complete |
| Company number highlighting | ✅ Complete |
| Abbreviation highlighting | ✅ Complete |
| Four coloured status badges | ✅ Complete |
| Indian currency formatting | ✅ Complete |
| Date formatting | ✅ Complete |
| Client-side pagination | ✅ Complete |
| Copy company number | ✅ Complete |
| Clipboard failure fallback | ✅ Complete |
| Full and filtered CSV download | ✅ Complete |
| Loading, retry and empty states | ✅ Complete |
| Keyboard navigation | ✅ Complete |

### Necessary HTML and CSS changes

I retained both existing company templates and the overall design.

The changes were limited to:

- Adding the Download CSV button.
- Grouping result toolbar actions.
- Making the result summary programmatically focusable.
- Adding manual clipboard failure guidance.
- Adjusting responsive toolbar spacing.
- Supporting accessible page navigation and feedback.

---

# 4. How the application works

```mermaid
flowchart TD
    A[Load companies.csv] --> B[Validate 600 companies]
    B --> C[Build search index]
    C --> D[Search and apply filters]
    D --> E[Calculate relevance ranking]
    E --> F[Store matchingCompanies and matchDetails]
    F --> G{Any results?}
    G -->|No| H[Show empty state]
    G -->|Yes| I[Calculate current page]
    I --> J[Select 10 records]
    J --> K[Format and highlight data]
    K --> L[Render table and cards]
    L --> M[Update pagination and summary]
    F --> N[Export all matching records]
```

### Final JavaScript responsibilities

| Module | Responsibility |
|---|---|
| `data.js` | CSV loading, parsing and validation |
| `search.js` | Normalisation, searching, filtering and ranking |
| `fuzzy.js` | Damerau–Levenshtein distance |
| `ui.js` | Rendering, formatting, highlighting and pagination controls |
| `app.js` | Events, application state and integration |
| `export.js` | CSV generation, escaping and downloading |

I introduced a separate export module because CSV generation involves distinct formatting and spreadsheet-safety rules that are easier to maintain and test independently.

---

# 5. Search highlighting

The implementation uses the `matchDetails` generated in Step 8.

| User searches | Highlighted result |
|---|---|
| Manthan | **Manthan** Logistics Private Limited |
| Manth | **Manth**an Logistics Private Limited |
| Manthn Logistcs | **Manthan Logistics** Private Limited |
| Manthan Logistics Pvt Ltd | **Manthan Logistics Private Limited** |
| Everlien Foods | Formerly **Everline Foods** Pvt Ltd |
| 100685 | U16488TG1997PTC**100685** |

The actual application uses the HTML `<mark>` element with our existing subtle yellow background.

### Why this implementation is useful

The application preserves the original company spelling while using normalised values for searching.

For example:

| Property | Value |
|---|---|
| User input | Manthn |
| Correct company word | Manthan |
| Edit distance | 1 |
| Highlighted text | Manthan |

Company numbers use separate substring matching because their `matchedWords` array is empty.

---

# 6. Pagination implementation

The application displays ten companies per page.

| Total results | Total pages | Final page records |
|---:|---:|---:|
| 600 | 60 | 10 |
| 33 | 4 | 3 |
| 25 | 3 | 5 |
| 24 | 3 | 4 |
| 7 | 1 | 7 |
| 0 | 0 | 0 |

### Pagination calculation

The important calculation is:

```javascript
const start = (page - 1) * size;
const end = Math.min(start + size, total);
```

The current records are selected using:

```javascript
matches.slice(start, end)
```

For page 3:

- Page size = 10
- Start index = 20
- End index = 30
- Displayed companies = 21–30

The original array stays unchanged.

Changing pages reuses existing search results. Searching or changing filters returns the application to page one.

The corresponding match details are accessed using the original result index, ensuring highlighting remains correct across pages.

---

# 7. Currency and date formatting

### Indian currency

The implementation uses `Intl.NumberFormat` with the `en-IN` locale.

| Original CSV value | Displayed value |
|---:|---:|
| 42900000 | ₹4,29,00,000 |
| 1000000 | ₹10,00,000 |
| 500000 | ₹5,00,000 |
| 0 | ₹0 |

### Incorporation dates

| Original CSV date | Displayed date |
|---|---|
| 1997-10-23 | 23 Oct 1997 |
| 2023-07-22 | 22 Jul 2023 |
| 1991-10-04 | 4 Oct 1991 |

Dates are processed and formatted in UTC to avoid timezone-related changes.

The HTML retains the original date:

```html
<time datetime="1997-10-23">
  23 Oct 1997
</time>
```

---

# 8. Copy company number functionality

The Copy button uses the Clipboard API.

### Successful copy

1. The user clicks Copy.
2. The complete original company number is copied.
3. The button displays **Copied** with green feedback.
4. After approximately two seconds, it returns to Copy.

### Failed copy

If clipboard access is unavailable or denied:

- The company number is selected.
- Manual copy instructions appear.
- The user can use Ctrl+C or long-press on mobile.

I also tested the actual Copy button by pasting the copied number back into the search field.

```text
U63241UP2023PTC100000
```

The application correctly returned one company.

---

# 9. CSV download functionality

The Download CSV button exports all matching records across every page.

### Actual export verification

| Search or filter | Visible records | Exported records | Result |
|---|---:|---:|---|
| All companies | 10 | 600 | ✅ Passed |
| Bluepeek, page 3 | 5 | 25 | ✅ Passed |
| Bluepeek + Active | 10 | 13 | ✅ Passed |
| Telangana + Active, page 2 | 10 | 24 | ✅ Passed |
| No matching results | 0 | Disabled | ✅ Passed |

The complete and filtered files were downloaded through Chrome, parsed again and compared against the expected records.

The two Bluepeek cases were verified by parsing the actual generated download Blobs in the browser test harness.

### Export protection

The implementation handles:

- Commas within fields.
- Double quotes.
- Unicode characters.
- Embedded newlines.
- Empty former names.
- UTF-8 BOM for spreadsheet compatibility.
- Spreadsheet formula injection precautions.
- Temporary object URL cleanup.

Potentially dangerous spreadsheet values receive a protective text prefix. This can change those particular exported values, but none of your original 600 records required modification. Spreadsheet applications can handle re-saved CSVs differently, so untrusted exports still require care. 

Exports contain only the original seven data columns, without highlighting, ranking information or formatted currency.

---

# 10. Responsive browser testing

I tested the actual application at all eight requested widths.

| Width | Layout | Pagination | Result |
|---:|---|---|---|
| 320px | Single-column cards | Simplified | ✅ Passed |
| 360px | Single-column cards | Simplified | ✅ Passed |
| 390px | Single-column cards | Simplified | ✅ Passed |
| 430px | Single-column cards | Simplified | ✅ Passed |
| 768px | Two-column cards | Numbered | ✅ Passed |
| 1024px | Desktop table | Numbered | ✅ Passed |
| 1366px | Desktop table | Numbered | ✅ Passed |
| 1440px | Desktop table | Numbered | ✅ Passed |

The integration tests traversed all 60 pages at each width.

**480 page-and-width combinations passed the layout and record-order checks.**

### Additional verification

| Check | Result |
|---|---|
| Horizontal overflow | None detected |
| Overlapping record fields | None detected |
| Complete company numbers | Passed |
| Long company names | Passed |
| Former company names | Passed |
| Large financial values | Passed |
| Touch-friendly controls | Passed |
| Consistent result order | Passed |
| Search highlighting | Passed |
| Keyboard focus indicators | Passed |

The tests used Chrome with controlled viewport widths. Physical phones, tablets, other browser engines, screen readers and the Microsoft Excel desktop application were not independently tested.

---

# 11. Automated testing results

| Test suite | Passed |
|---|---:|
| CSV loading and validation | 14/14 |
| Basic search and filtering | 20/20 |
| Fuzzy search and relevance ranking | 21/21 |
| New UI and CSV generation tests | 13/13 |
| **Total Node.js tests** | **68/68** |
| Existing Chrome search checks | 26/26 |
| New Chrome integration checks | 44/44 |
| **Total browser checks** | **70/70** |

All 55 previous Node tests remain unchanged.

The existing browser tests required small updates because the result summary now displays a range such as `Showing 1–10 of 600 companies`. Their original search and filtering expectations are preserved.

### Network verification

Repeated searching, pagination, copying and exporting continued using **one source CSV request** during a successful application session.

Loading failure and Retry were tested separately using an intentionally missing CSV followed by the correct file.

---

# 12. How to run locally in VS Code

### Step 1 — Extract the project

Download the project ZIP and extract it.

Open the extracted `filesure-company-search` folder in VS Code.

### Step 2 — Start Live Server

1. Open `index.html`.
2. Right-click inside the editor.
3. Select **Open with Live Server**.

Use the main application page for testing. The earlier `preview.html` remains a static design demonstration.

### Step 3 — Try these searches

| Search | Expected result |
|---|---|
| Empty search | 600 companies |
| Manthan | 33 companies |
| Manthn Logistcs | 7 companies |
| Bluepeek | 25 companies |
| Everlien Foods | 1 former-name match |
| 100685 | 1 company |
| XYZABC123 | Empty state |

### Step 4 — Run automated tests

Open the VS Code terminal and run:

```powershell
node --test tests/data.test.mjs tests/search.test.mjs tests/fuzzy.test.mjs tests/ui.test.mjs
```

Expected result:

```text
tests 68
pass 68
fail 0
```

No npm packages are required.

### Step 5 — Run browser tests

Open both of these test pages through Live Server:

- `tests/search.browser.html`
- `tests/ui.browser.html`

Keep each test tab in the foreground until it finishes.

### Step 6 — Verify responsiveness

1. Open Chrome.
2. Press **F12**.
3. Press **Ctrl + Shift + M**.
4. Select Responsive mode.
5. Enter each requested screen width.
6. Test searching, pagination, copying and downloading.

### Step 7 — Verify CSV requests

Open DevTools → Network and filter by `companies.csv`.

Reload once, then perform several searches and change pages.

Only the initial CSV request should appear.

---

# 13. Important concepts explained simply

| Concept | How we used it |
|---|---|
| DOM manipulation | JavaScript updates company names, counts, buttons and other elements dynamically. |
| Template cloning | We copy the existing HTML row and card templates for each company. |
| DocumentFragment | We prepare multiple records together before inserting them into the page. |
| Event delegation | A parent container handles clicks from dynamically generated buttons. |
| Client-side pagination | The browser divides already loaded results into smaller pages. |
| Array slicing | `slice()` selects the ten records required for the current page. |
| Search highlighting | Match information identifies which original words should receive `<mark>` elements. |
| Clipboard API | Copies the complete company number into the system clipboard. |
| Intl.NumberFormat | Formats financial values using Indian numbering conventions. |
| Date formatting | Converts ISO dates into readable calendar dates using UTC. |
| Blob | Stores the generated CSV file in browser memory. |
| Object URL | Creates a temporary downloadable address for the Blob. |
| CSV escaping | Protects field boundaries when values contain commas, quotes or newlines. |
| Accessibility | Provides keyboard controls, focus indicators, accessible labels and live feedback. |
| Safe DOM rendering | Uses text nodes and `textContent` so company data is displayed as text. |

The downloadable implementation guide explains each concept with examples from the actual project.

---

# 14. Important interview questions and answers

### Q1. Why did you use HTML templates?

HTML templates allow me to define a reusable company row and card structure. JavaScript clones these templates and fills them with the corresponding company data.

### Q2. Why did you use DocumentFragment?

It allows me to prepare multiple elements outside the live document and insert them together, reducing individual DOM updates.

### Q3. What is event delegation?

Event delegation means attaching an event listener to a parent element and identifying which child triggered the event.

I used it for dynamically generated copy and pagination buttons.

### Q4. What is the difference between `slice()` and `splice()`?

`slice()` returns a portion of an array without changing the original array.

`splice()` modifies the original array.

I selected `slice()` because pagination must preserve the complete search results.

### Q5. How do you highlight fuzzy search results?

The search engine stores the matched field, original token position and edit distance. The rendering module uses that information to highlight the corresponding correctly spelled company words.

### Q6. How do you prevent HTML injection?

I use `textContent`, text nodes and explicitly created HTML elements. Company data is never inserted using `innerHTML`.

### Q7. How do you download 600 companies when only ten are displayed?

The complete matching array remains in memory. Pagination uses a smaller slice for display, while downloading uses the complete matching array.

### Q8. How do you avoid unnecessary API requests?

The CSV is fetched once during application initialisation. Searching, filtering, pagination and exporting operate on the existing in-memory data.

### Q9. How do you handle clipboard permission failures?

I catch the clipboard error, select the original company number and provide instructions for manually copying it.

### Q10. How do you maintain consistency between desktop and mobile?

Both templates receive the same paginated records and matching information. CSS determines which layout is visible according to the screen width.

---

# 15. Current project status

| Development step | Status |
|---|---|
| Step 1 — Requirements analysis | ✅ Complete |
| Step 2 — Architecture and UI planning | ✅ Complete |
| Step 3 — HTML structure | ✅ Complete |
| Step 4 — Desktop CSS | ✅ Complete |
| Step 5 — Responsive design | ✅ Complete |
| Step 6 — CSV loading and validation | ✅ Complete |
| Step 7 — Basic search and filtering | ✅ Complete |
| Step 8 — Fuzzy search and ranking | ✅ Complete |
| Step 9 — Rendering and user interaction | ✅ Complete |
| Step 10 — Final review and submission | Pending |

**The application's core development is complete.**

Step 10 can now focus on final code review, README documentation, AI usage disclosure, original conversation exports, GitHub repository preparation, deployment and interview preparation.

The website has **not been deployed**, and no GitHub repository has been published.
