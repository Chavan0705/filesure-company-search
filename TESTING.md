# Step 9 — Current test instructions

Use [STEP9.md](STEP9.md) for the current rendering, browser, CSV and keyboard checks. Run all four Node test files and both browser test pages. Earlier sections document their respective project milestones.

# Step 8 — Fuzzy search and relevance ranking

See [STEP8.md](STEP8.md) for the algorithm, sample results, timings, DevTools instructions and interview examples.

Run the following from the extracted project root.

```powershell
node --test tests/data.test.mjs tests/search.test.mjs tests/fuzzy.test.mjs
node tests/thresholds.mjs
node tests/benchmark.mjs
```

Open `tests/search.browser.html` with Live Server for 26 checks on the live app. The Node suite contains 55 tests. The sections below record earlier milestones. Step 8 supersedes the old test totals, ordering and typo behaviour.

# Step 7 — Search and filtering

Open the extracted folder in VS Code and launch `index.html` using Live Server.
Use the main page for live counts. The ten records in `preview.html` remain static.
The actual matching companies are in memory. There is no result list at this stage.

## Run the tests

- From the project root, run `node --test tests/data.test.mjs tests/search.test.mjs`.
  The original 14 data tests and the 19 search tests passed on Node 24.24.0.
  These test counts are tied to the supplied CSV, while the app reads its data dynamically.
- Open `tests/search.browser.html` using Live Server. Leave the tab in the foreground
  while it runs. It exercises the real main page in a frame. All 14 checks passed
  in Chrome, including one update for rapid input, cancellation on reset, immediate
  filter changes, clear actions, a successful search after no matches, and one
  CSV request for the whole run. The test page is separate from the application.
- For a keyboard check, type `Manthan Logistics Pvt. Ltd.` into the application
  and press Enter. Chrome displayed 6 matches without reloading. Using Telangana
  and Active gave 2, then switching to Delhi gave 0. Clear filters restored all 6.

## Expected counts for the supplied CSV

| Query | State | Status | Matches |
| --- | --- | --- | ---: |
| Blank | Any | Any | 600 |
| Nilgirica Electricals Private Limited | Any | Any | 1 |
| Manth | Any | Any | 33 |
| Logistics Manthan | Any | Any | 7 |
| Manthan Logistics Private Limited | Any | Any | 6 |
| MANTHAN LOGISTICS PVT LTD | Any | Any | 6 |
| Everline Foods | Any | Any | 1 |
| Girnar, Infra (India) Ltd. | Any | Any | 1 |
| U16488TG1997PTC100685 | Any | Any | 1 |
| TG1997PTC | Any | Any | 3 |
| Blank | Telangana | Any | 45 |
| Blank | Any | Active | 339 |
| Blank | Telangana | Active | 24 |
| Manthan Logistics | Telangana | Active | 2 |
| Manthan Logistics | Delhi | Active | 0 |
| Manthan Harbourly | Any | Any | 0 |
| XYZABC123 | Any | Any | 0 |

The five equivalent full-name queries in the automated tests all produce the same
six IDs in CSV order. Five have the exact registered name and another contains
the extra word India. The query accepts extra words in a name. There is no ranking.

## Inspect the records without adding UI code

1. In Chrome, press F12, open Network, disable Preserve log and reload once.
   Filter by `companies.csv`. One request should appear. Type several searches,
   choose filters and reset. The request count should stay at one.
2. In Console on the main page, run the following after the data has loaded.

   ```js
   const app = await import("./js/app.js")
   app.companies.length
   app.matchingCompanies.length
   console.table(app.matchingCompanies.slice(0, 10))
   ```

   Rerun the last two lines after trying a new query. Read the module property
   each time because each search creates a new array of matches.
3. To inspect timing, open Sources, select `js/app.js` and set a breakpoint in
   `runSearch`. Type several letters quickly. Expect a single pause about 250 ms
   after the last input. Resume and try Enter or a dropdown for an immediate pause.
4. To inspect the index without changing the app, open `js/search.js` and set a
   breakpoint in `searchCompanies`. Inspect the prepared query and the first
   index entry. Resume after inspecting and remove the breakpoints.

# Step 6 — Original loading checks

Open the extracted project folder in VS Code. Start Live Server on `index.html`.
The separate `preview.html` is still a static layout demonstration.

## What to expect

Step 7 now displays **600 companies found** on startup. The dataset checks below still apply.

| Check on the supplied file | Result |
| --- | ---: |
| Records / unique company numbers | 600 / 600 |
| Unique current names | 424 |
| Companies with / without former names | 90 / 510 |
| Unique states / statuses | 10 / 4 |
| Missing required values | 0 |
| Duplicate company numbers | 0 |
| Invalid incorporation dates | 0 |
| Invalid capital values | 0 |

All seven column headings must be present exactly once, in any order.
Only the former name can be blank. Names and dates retain their original text.
Dates must be real YYYY-MM-DD dates. Capital is a nonnegative whole number of rupees
within JavaScript's safe integer range. Company numbers stay strings.
Duplicate detection ignores surrounding spaces and letter case.
A company may share its registered name with another company.

One failed record stops the import so a partial list cannot appear complete.
Validation issues are listed in the console. Record numbers start at 1 for the
header, ignore physically empty lines and count a quoted multiline field as
part of a single record. A syntax error stops CSV parsing at the first broken quote.

## Repeat the browser checks

1. Open Chrome DevTools with F12, select Network and reload the page.
   Filter by `companies.csv`. Expect one successful request.
2. Check the state and status menus. The default options are included in
   the totals of 11 and 5. Select a value in each and press Reset all.
   Neither operation should request the file again.
3. In the Console, inspect the module that the page has already loaded.

   ```js
   const app = await import("./js/app.js")
   console.table(app.companies.slice(0, 3))
   new Set(app.companies.map(c => c.company_number)).size
   app.companies.filter(c => c.old_name.trim()).length
   ```

4. In Network, right-click the CSV request and block it. Reload the page.
   Expect a message with Retry and disabled menus. Remove the blocking rule in
   Request conditions. Click Retry without reloading. Expect a single new request
   and the original totals. Throttle just the CSV to observe the loading state.
5. If you inspect validation errors, use a disposable copy of the project.
   Append an existing data row and reload. The error should identify the duplicate
   and its first occurrence. Restore the original file before continuing.

## Recorded browser results

Chrome loaded the unmodified main page under a project subdirectory and fetched
the actual CSV once. Reset restored the defaults without another request.
A separate test fixture held a request open and then simulated HTTP 404,
a rejected network request and a file with a duplicate number. The page showed
loading while waiting and enabled Retry after each failure. The in-memory array
remained empty on failure. Repeated clicks did not start parallel requests.
A good response restored all 600 records, 11 state options and 5 status options
including defaults. A further retry event left the request count unchanged.

## Optional automated tests

From the project root with Node.js 24, run the following command.

```sh
node --test tests/data.test.mjs
```

All 14 tests passed on Node.js 24.24.0. No npm packages are required.
The tests cover the supplied data, BOM, Unicode, quoting, embedded commas and
line breaks, escaped quotes, empty fields, mixed line endings, malformed CSV,
headers, validation, sorting and simulated request failures.
