# Company Search Analysis · Step 6

[Full transcript](./full-conversation.md) · [Shared conversation](https://chatgpt.com/share/6b351b7e-d150-83ec-ba83-a135491ea87f?ogimg=plain)

## 06 · User

Okay, let's move to Step 6 — CSV loading and parsing.

Now that our HTML and responsive design are complete,
I want to start implementing the JavaScript functionality
step by step.

Let's start with data.js and the required initialization
in app.js.

Please follow these requirements:

1. CSV Loading
- Use JavaScript Fetch API with async/await.
- Load the existing data/companies.csv file.
- Use the existing data-csv-url attribute from index.html.
- Load the dataset once and store it in memory.
- Do not hardcode any company records.

2. CSV Parsing
- Convert CSV records into an array of JavaScript objects.
- Handle quoted fields, commas inside quotes, escaped
  quotes, empty values and different line endings.
- Handle UTF-8 BOM if present.
- Prefer vanilla JavaScript without unnecessary libraries.

3. Data Validation
Validate all seven existing columns:
- company_number
- name
- old_name
- state
- incorporated
- status
- paid_up_capital_inr

Keep company numbers as strings.
Convert paid-up capital into a number.
Allow empty former company names.
Preserve original company names and dates.
Detect missing required fields and duplicate company
numbers without silently losing records.

4. Dynamic Dropdowns
- Extract unique states and statuses from the CSV.
- Sort them alphabetically.
- Populate the existing state and status dropdowns.
- Preserve All states and All statuses as default options.
- Do not hardcode dropdown values.

5. Loading and Error Handling
- Show the existing loading message while fetching.
- Display a user-friendly error if loading fails.
- Implement the existing Retry button.
- Prevent duplicate records and dropdown options
  when retrying.
- Enable the dropdowns after successful loading.

6. Code Structure
- Keep CSV loading, parsing and validation in data.js.
- Use app.js for application initialization.
- Use ES modules and reusable functions.
- Add meaningful comments where necessary.
- Keep the code simple enough for me to understand
  and explain during an interview.

7. Testing
Please verify the actual dataset and report:
- Total company records.
- Unique company numbers.
- Unique states and statuses.
- Companies with former names.
- Missing required values.
- Duplicate company numbers.
- Invalid dates and capital values.
- CSV parsing edge cases.
- Loading failure and retry functionality.

8. Deliverables
- Complete data.js.
- Updated app.js.
- Updated project ZIP.
- Browser testing results.
- Explain how Fetch API, async/await, CSV parsing,
  Set and ES modules work in this implementation.
- Explain how I can verify everything using Chrome
  DevTools and VS Code Live Server.

Please preserve our existing HTML, CSS, responsive
design and original CSV file.

Don't implement search, fuzzy matching, filtering
logic, pagination or copy functionality yet.
We will implement those separately in the next steps.

Before writing the code, briefly explain your approach
and why you selected it. Then implement and test it.

---

## 06 · ChatGPT

# Step 6 — CSV Loading and Parsing Completed

The application now loads your original CSV, validates all seven columns, stores the companies in memory and dynamically populates the state and status dropdowns.

**All 14 automated tests and browser loading and retry checks passed.**

## 1. Download updated project

| File | Description |
|---|---|
| **[filesure-company-search.zip](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search.zip)** | Complete updated project with automated tests |
| [data.js](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/js/data.js) | Complete CSV loading, parsing and validation code |
| [app.js](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/js/app.js) | Application initialisation and retry handling |
| [FileSure-Loading-Tests.jpg](sandbox:/workspace/shared/FileSure-Loading-Tests.jpg) | Chrome browser testing results |

Your existing HTML, desktop CSS, responsive CSS, temporary preview and original CSV remain unchanged.

---

## 2. Actual browser testing preview

The following screenshot shows the successful browser tests and the application after loading all 600 companies.

![FileSure CSV loading and browser testing results](sandbox:/workspace/shared/FileSure-Loading-Tests.jpg)

The dropdowns are now enabled and populated dynamically. Search and company result rendering remain disabled until the upcoming steps.

---

## 3. Actual dataset validation results

I independently checked the original CSV and compared the results with our JavaScript parser.

| Validation | Result |
|---|---:|
| Total company records | 600 |
| Unique company numbers | 600 |
| Unique registered names | 424 |
| Unique states | 10 |
| Unique statuses | 4 |
| Companies with former names | 90 |
| Companies without former names | 510 |
| Missing required values | 0 |
| Duplicate company numbers | 0 |
| Invalid incorporation dates | 0 |
| Invalid capital values | 0 |

### State distribution

| State | Companies |
|---|---:|
| Delhi | 70 |
| Gujarat | 67 |
| Karnataka | 62 |
| Kerala | 52 |
| Maharashtra | 60 |
| Rajasthan | 65 |
| Tamil Nadu | 52 |
| Telangana | 45 |
| Uttar Pradesh | 70 |
| West Bengal | 57 |
| **Total** | **600** |

### Status distribution

| Status | Companies |
|---|---:|
| Active | 339 |
| Amalgamated | 91 |
| Strike Off | 85 |
| Under Liquidation | 85 |
| **Total** | **600** |

These values are calculated from the CSV. They are not hardcoded into the application.

---

# 4. How the implementation works

```mermaid
flowchart TD
    A["Page opens"] --> B["app.js initialises application"]
    B --> C["Read data-csv-url"]
    C --> D["Show loading message"]
    D --> E["Fetch companies.csv"]
    E --> F{"Request successful?"}
    F -->|Yes| G["Parse CSV"]
    G --> H["Validate seven columns"]
    H --> I{"All records valid?"}
    I -->|Yes| J["Store companies in memory"]
    J --> K["Extract unique states and statuses"]
    K --> L["Sort and populate dropdowns"]
    L --> M["Enable controls and show count"]
    F -->|No| N["Display error and Retry"]
    I -->|No| N
    N -->|Retry| D
```

### Function responsibilities

| Function | File | Purpose |
|---|---|---|
| `parseCSV()` | data.js | Convert CSV text into rows and fields |
| `validateCompanies()` | data.js | Validate records and create company objects |
| `isValidDate()` | data.js | Verify real calendar dates |
| `loadCompanies()` | data.js | Fetch, parse and validate the dataset |
| `uniqueValues()` | data.js | Extract and sort unique values |
| `populateSelect()` | app.js | Populate dropdown options |
| `initialize()` | app.js | Manage loading, success, errors and retry |

---

# 5. Understanding the important JavaScript concepts

## A. Fetch API

The Fetch API allows JavaScript to request a file from a server.

Our implementation uses:

```javascript
export async function loadCompanies(url) {
  if (!url) {
    throw new CsvError("The company file location is missing.");
  }

  const response = await fetch(url, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(
      `Could not fetch company data (HTTP ${response.status}).`
    );
  }

  const text = await response.text();

  return validateCompanies(parseCSV(text));
}
```

The CSV location comes from the existing HTML attribute.

```html
<main id="main-content"
      data-csv-url="./data/companies.csv">
```

JavaScript accesses it using:

```javascript
main.dataset.csvUrl
```

This means we can change the dataset location in HTML without modifying the loading function.

## B. Async and await

```javascript
const records = await loadCompanies(main.dataset.csvUrl);
```

- `async` allows a function to perform asynchronous operations.
- `await` waits for a Promise to finish before continuing that function.
- The browser can continue handling other work while the request is pending.

In our application, this allows the loading message to remain visible while the CSV is being retrieved.

## C. CSV parsing

A basic approach would be:

```javascript
line.split(",");
```

However, consider this hypothetical company name:

```text
"ABC Trading, India Private Limited"
```

Using `split(",")` would incorrectly separate the company name into two fields.

Our parser reads the CSV character by character and tracks whether it is currently inside a quoted field.

```javascript
let inQuotes = false;
let afterQuote = false;
```

This allows it to understand:

- Commas inside quoted company names.
- Escaped double quotes.
- Empty fields.
- Multiline quoted fields.
- Different line endings.
- UTF-8 BOM.

No external CSV library is required.

## D. Converting records into JavaScript objects

An actual company from your dataset becomes an object like this:

```javascript
{
  company_number: "U16488TG1997PTC100685",
  name: "Manthan Logistics Private Limited",
  old_name: "Harbourly Electricals Private Limited",
  state: "Telangana",
  incorporated: "1997-10-23",
  status: "Active",
  paid_up_capital_inr: 42900000
}
```

All 600 objects are stored inside an array.

```javascript
export let companies = [];
```

After successful validation:

```javascript
companies = records;
```

This array remains available in memory until the page reloads. Future searches will operate on this array without repeatedly requesting the CSV.

## E. Set — Removing duplicate dropdown values

The CSV contains 600 company records but only ten unique states.

We use a JavaScript `Set` to extract distinct values.

```javascript
export function uniqueValues(companies, key) {
  const values = new Set(
    companies.map(company => company[key])
  );

  return [...values].sort(
    (a, b) => a.localeCompare(b, "en-IN")
  );
}
```

| Operation | Purpose |
|---|---|
| `map()` | Extract the requested property |
| `Set` | Remove repeated values |
| `[...values]` | Convert the Set into an array |
| `sort()` | Arrange values alphabetically |
| `localeCompare()` | Compare text using language-aware ordering |

The same function works for both dropdowns.

```javascript
uniqueValues(records, "state");
uniqueValues(records, "status");
```

## F. Map — Detecting duplicate company numbers

We use a `Map` to remember the first occurrence of each company number.

```javascript
const firstSeen = new Map();
```

If the same company number appears again, the validator can identify both affected records.

Duplicate registered names remain permitted because multiple genuine records in your CSV share the same name.

## G. ES modules

Inside `app.js`, we import reusable functions.

```javascript
import {
  CsvError,
  loadCompanies,
  uniqueValues
} from "./data.js";
```

This separates data processing from application control.

Your existing HTML already supports ES modules.

```html
<script type="module" src="./js/app.js"></script>
```

Therefore, no changes to `index.html` were required.

---

# 6. Data validation decisions

I implemented the following validation rules.

| Column | Validation |
|---|---|
| `company_number` | Required, unique and stored as a string |
| `name` | Required, original text preserved |
| `old_name` | Optional |
| `state` | Required |
| `incorporated` | Valid calendar date in YYYY-MM-DD format |
| `status` | Required |
| `paid_up_capital_inr` | Non-negative, safely representable whole number |

I chose whole rupees for capital because that matches the supplied dataset.

### What happens if a record is invalid?

The application stops the import, displays a helpful error and provides a Retry button.

Detailed validation issues are available in the browser Console.

For example:

```text
Record 25 repeats the company number from record 12.
```

This prevents a partially imported dataset from appearing complete.

---

# 7. Testing results

## CSV parsing and validation

| Test case | Result |
|---|---|
| Original 600 records | ✅ Passed |
| Quoted fields | ✅ Passed |
| Commas inside quotes | ✅ Passed |
| Escaped double quotes | ✅ Passed |
| Empty former names | ✅ Passed |
| UTF-8 BOM | ✅ Passed |
| Unicode text | ✅ Passed |
| Windows CRLF line endings | ✅ Passed |
| LF and CR line endings | ✅ Passed |
| Multiline quoted fields | ✅ Passed |
| Reordered columns | ✅ Passed |
| Missing required values | ✅ Detected |
| Duplicate company numbers | ✅ Detected |
| Invalid dates | ✅ Detected |
| Invalid capital values | ✅ Detected |
| Malformed CSV quotes | ✅ Detected |

## Chrome browser testing

| Test | Result |
|---|---|
| Initial CSV request | ✅ One request |
| Loading message | ✅ Passed |
| Dynamic state dropdown | ✅ Passed |
| Dynamic status dropdown | ✅ Passed |
| Alphabetical sorting | ✅ Passed |
| Default dropdown options | ✅ Passed |
| HTTP 404 simulation | ✅ Passed |
| Network failure simulation | ✅ Passed |
| Duplicate-ID file simulation | ✅ Passed |
| Retry after failure | ✅ Passed |
| Repeated Retry clicks | ✅ No parallel requests |
| Duplicate dropdown prevention | ✅ Passed |
| Successful data recovery | ✅ 600 records |

Failure scenarios were tested using a separate browser test fixture. The original application and dataset were preserved.

---

# 8. How to run the project in VS Code

### Step 1 — Open the updated project

1. Download and extract the updated ZIP.
2. Open VS Code.
3. Select **File → Open Folder**.
4. Select `filesure-company-search`.

### Step 2 — Start Live Server

Right-click `index.html` and select **Open with Live Server**. ([marketplace.visualstudio.com](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer&utm_source=chatgpt.com))

Your browser should open an address similar to:

```text
http://127.0.0.1:5500/index.html
```

**Use `index.html` for this step.** The separate `preview.html` still displays static demonstration records.

### Step 3 — Verify the application

You should see:

- FileSure branding.
- **600 companies loaded**.
- Enabled state dropdown.
- Enabled status dropdown.
- All states and All statuses selected by default.

The company table and cards will remain empty until we implement result rendering.

---

# 9. How to verify using Chrome DevTools

## A. Verify CSV loading

1. Press **F12**.
2. Select the **Network** tab.
3. Refresh using **Ctrl + R**.
4. Search for `companies.csv`.

Expected result:

| Property | Expected value |
|---|---|
| File | companies.csv |
| HTTP status | 200 |
| Request count | 1 |
| Request type | Fetch |

Changing dropdown selections should not trigger another CSV request.

## B. Verify stored company records

Open the **Console** tab and run the following commands individually.

### Import the already loaded application module

```javascript
const app = await import("./js/app.js")
```

### Check total companies

```javascript
app.companies.length
```

Expected output:

```text
600
```

### Display the first five companies

```javascript
console.table(app.companies.slice(0, 5))
```

### Check unique company numbers

```javascript
new Set(
  app.companies.map(c => c.company_number)
).size
```

Expected output:

```text
600
```

### Check companies with former names

```javascript
app.companies.filter(
  c => c.old_name.trim()
).length
```

Expected output:

```text
90
```

### Verify capital data type

```javascript
typeof app.companies[0].paid_up_capital_inr
```

Expected output:

```text
"number"
```

### Verify company number data type

```javascript
typeof app.companies[0].company_number
```

Expected output:

```text
"string"
```

### Verify dropdown option counts

```javascript
document.getElementById("state-filter").options.length
```

Expected output: `11` including All states.

```javascript
document.getElementById("status-filter").options.length
```

Expected output: `5` including All statuses.

## C. Verify error handling and Retry

1. Open **DevTools → Network**.
2. Right-click the `companies.csv` request.
3. Select **Block request**.
4. Refresh the page.
5. Confirm that the error message and Retry button appear.
6. Remove the blocking rule from the Request conditions panel.
7. Click **Retry** without refreshing the page.

Chrome supports selectively blocking requests through its Network and Request conditions panels. ([developer.chrome.com](https://developer.chrome.com/docs/devtools/request-conditions/?utm_source=chatgpt.com))

The application should recover and display **600 companies loaded** again.

---

# 10. Automated tests included

I added two testing resources to your project.

```text
filesure-company-search/
├── tests/
│   └── data.test.mjs
└── TESTING.md
```

If you have a recent Node.js installation, you can run the automated tests from the VS Code terminal.

```bash
node --test tests/data.test.mjs
```

Actual execution results:

```text
Tests:     14
Passed:    14
Failed:     0
Skipped:    0
```

Node.js is optional for running these automated tests. The website itself continues to work using vanilla JavaScript and Live Server.

---

## 11. Interview preparation

**Q. Why did you load the CSV only once?**

> Since the dataset contains only 600 records and requires read-only access, I load it once and store the validated JavaScript objects in memory. This avoids repeated network requests during searching and filtering.

**Q. Why did you implement a custom CSV parser?**

> I wanted a lightweight vanilla JavaScript solution that handles quoted fields, escaped quotes, empty values and different line endings. I tested these cases separately to verify the parser's correctness.

**Q. How did you prevent duplicate records during retry?**

> I used a loading flag to prevent simultaneous requests, validated the complete dataset before assigning it to application state and replaced the dropdown options on successful loading.

**Q. What is the time complexity?**

- CSV parsing — **O(n)**, where n is the number of characters.
- Record validation — **O(r)** on average, where r is the number of records.
- Unique dropdown extraction — **O(r)** on average.
- Dropdown sorting — **O(k log k)**, where k is the number of unique values.

---

## Project progress

| Step | Task | Status |
|---|---|---|
| 1 | Dataset analysis | ✅ Completed |
| 2 | UI and architecture | ✅ Completed |
| 3 | HTML structure | ✅ Completed |
| 4 | Desktop CSS | ✅ Completed |
| 5 | Responsive design | ✅ Completed |
| 6 | CSV loading, parsing and validation | ✅ Completed |
| 7 | Basic search, normalisation and filtering | Next |
| 8 | Fuzzy search and relevance ranking | Pending |
| 9 | Result rendering, pagination and copy | Pending |
| 10 | Final testing and documentation | Pending |

**Next step — Step 7: Basic search and text normalisation.** We will implement `search.js` to handle company names, former names, company numbers, abbreviations, punctuation, extra spaces and combined state/status filters before introducing fuzzy matching.
