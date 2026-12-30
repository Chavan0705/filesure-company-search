# Company Search Analysis · Step 1

[Full transcript](./full-conversation.md) · [Shared conversation](https://chatgpt.com/share/6b351b7e-d150-83ec-ba83-a135491ea87f?ogimg=plain)

## 01 · User

> Uploaded a file

The task: build a company search
People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:

Find companies by name, old name or company number, even with a spelling mistake
Show enough to tell two similar companies apart
Filter by state and status
Make it clear when nothing matches, and what to try next
Hi,I want to complete this project using HTML, CSS and vanilla JavaScript because I am comfortable with these technologies.

Since the dataset contains only 600 companies and we don't need to update any records, I am thinking of using the CSV directly instead of setting up a backend and database.

I want to build this step by step and understand the implementation because I will have to explain it during my interview.

First, analyse the uploaded CSV and the assignment.

Tell me:

1. What are the main requirements?
2. What challenges do you notice in the dataset?
3. How should we handle spelling mistakes?
4. How can we differentiate similar company names?
5. Is my technology choice suitable?
6. What edge cases should we consider?

Don't generate any code yet. Let's first understand the problem and decide the architecture.

---

## 01 · ChatGPT

# Step 1 — Understanding the FileSure Company Search Project

Aditya, your choice of **HTML, CSS, vanilla JavaScript and CSV** is suitable for this assignment.

I analysed all 600 records in your uploaded `companies.csv` file. The most interesting challenge is that several companies have exactly the same registered name, and some companies' old names are other companies' current names.

The main focus of this project should be **search accuracy, intelligent ranking and user experience**.

---

# 1. What are the main requirements?

The assignment has four core requirements.

| Requirement | Expected behaviour |
|---|---|
| Company search | Search by current name, old name or company number |
| Typo tolerance | Find relevant companies even when users make spelling mistakes |
| Company identification | Help users distinguish between similar companies |
| Filters | Filter results by state and status |
| No results | Explain why nothing matched and suggest what to do next |

### Additional features I recommend

- Real-time search while typing.
- Search result count.
- Highlight matched words.
- Sort results by relevance.
- Show when a company matched through its old name.
- Clear search and reset filters.
- Responsive design for mobile and desktop.
- Loading and error messages.

These additional features will improve the project without making the architecture unnecessarily complicated.

---

# 2. What challenges are present in the dataset?

## 2.1 Dataset analysis

These are the actual findings from your uploaded CSV.

| Property | Value |
|---|---:|
| Total companies | 600 |
| Total columns | 7 |
| Unique company numbers | 600 |
| Unique registered names | 424 |
| Registered names occurring more than once | 132 |
| Companies with old names | 90 |
| Companies without old names | 510 |
| States | 10 |
| Company statuses | 4 |
| Dataset size | Approximately 60 KB |

### Dataset structure

| Column | Purpose |
|---|---|
| `company_number` | Unique company identification |
| `name` | Current registered company name |
| `old_name` | Previous company name |
| `state` | State filter |
| `incorporated` | Company incorporation date |
| `status` | Current company status |
| `paid_up_capital_inr` | Paid-up capital in Indian rupees |

### Company status distribution

| Status | Companies | Percentage |
|---|---:|---:|
| Active | 339 | 56.5% |
| Amalgamated | 91 | 15.2% |
| Strike Off | 85 | 14.2% |
| Under Liquidation | 85 | 14.2% |
| **Total** | **600** | **100%** |

## 2.2 Challenge 1 — Identical company names

There are five companies registered under each of these names.

- Manthan Logistics Private Limited
- Kaveriya Trading Private Limited
- Vasundhra Chemicals Private Limited
- Devgiri Chemicals Private Limited

For example, these are actual records from your dataset.

| Company | State | Status | Incorporated |
|---|---|---|---|
| Manthan Logistics Private Limited | Telangana | Active | 1997 |
| Manthan Logistics Private Limited | Karnataka | Active | 1994 |
| Manthan Logistics Private Limited | Maharashtra | Amalgamated | 2012 |
| Manthan Logistics Private Limited | Rajasthan | Active | 2006 |
| Manthan Logistics Private Limited | Telangana | Active | 2000 |

Notice that two companies even have the same name, state and status.

**Solution:** Use `company_number` as the unique identifier. Never remove companies just because their names are identical.

## 2.3 Challenge 2 — Different naming formats

The dataset contains variations such as:

- Private Limited
- Pvt Ltd
- Limited
- India Private Limited
- (India) Private Limited

Users might search in different ways.

| User searches | Expected registered name |
|---|---|
| Manthan Logistics Pvt Ltd | Manthan Logistics Private Limited |
| manthan logistics | Manthan Logistics Private Limited |
| GIRNAR INFRA INDIA | Girnar Infra (India) Limited |
| Chandika Textiles | Chandika Textiles Private Limited |

**Solution:** Implement text normalisation before searching.

## 2.4 Challenge 3 — Old company names

An actual example from your dataset:

| Field | Value |
|---|---|
| Current name | Quillon Agro India Private Limited |
| Old name | Everline Foods Pvt Ltd |
| State | West Bengal |
| Status | Active |

If a user searches for **Everline Foods**, they should find Quillon Agro India Private Limited.

The result should display:

> **Quillon Agro India Private Limited**  
> Formerly known as Everline Foods Pvt Ltd  
> West Bengal · Active

Another interesting finding is that **29 distinct old names exactly match current names elsewhere in the dataset**.

We must return all relevant companies and explain why each one matched.

## 2.5 Challenge 4 — Common words

Many companies contain words such as:

- Private
- Limited
- India
- Trading
- Software
- Healthcare

The dataset has only 25 distinct first words across its 600 current company names.

For example, searching for `Bluepeak` can return 24 current companies.

**Solution:** Give more importance to distinctive matching words. Treat legal suffixes as less important while preserving them for exact matching and display.

---

# 3. How should we handle spelling mistakes?

I recommend building a small search engine using three main techniques.

## A. Text normalisation

Normalisation means converting different representations of text into a consistent format before comparing them.

| Original input | Normalised input |
|---|---|
| MANTHAN LOGISTICS | manthan logistics |
| Manthan Logistics Pvt Ltd | manthan logistics private limited |
| Girnar Infra (India) Limited | girnar infra india limited |
| Bluepeak   Trading | bluepeak trading |
| PVT. LTD. | private limited |

We should:

- Convert text to lowercase.
- Remove unnecessary punctuation.
- Remove extra spaces.
- Standardise abbreviations.
- Create a secondary searchable version without legal suffixes.
- Preserve original values for display.

## B. Fuzzy search

Fuzzy search finds approximate matches even when the spelling is incorrect.

### Recommended algorithm — Levenshtein Distance

It calculates the minimum number of character changes required to convert one word into another.

It supports three main operations.

| Operation | Example |
|---|---|
| Insertion | Manthn → Manthan |
| Deletion | Manthaan → Manthan |
| Replacement | Manthun → Manthan |

We can also use **Damerau-Levenshtein distance**, which handles adjacent character swaps as a single mistake.

| User input | Expected match | Mistake |
|---|---|---|
| Manthn | Manthan | Missing character |
| Bluepeek | Bluepeak | Wrong character |
| Kaveriyaa | Kaveriya | Extra character |
| Manhtan | Manthan | Swapped characters |
| Logistcs | Logistics | Missing character |

**My recommendation:** Use Damerau-Levenshtein for this project because typing mistakes frequently involve swapped letters.

We should compare individual search words against company-name words. This allows `Manthn Logistics` to match a longer registered company name.

### Suggested typo tolerance

| Search word length | Allowed mistakes |
|---|---:|
| 1–3 characters | 0 |
| 4–7 characters | 1 |
| 8 or more characters | 2 |

These are initial thresholds that we should test and adjust.

This prevents short searches from producing too many irrelevant results.

## C. Search ranking

Finding matching companies is only half the problem. We also need to display the most relevant company first.

I recommend a weighted ranking system.

| Match type | Proposed score |
|---|---:|
| Exact company number | 100 |
| Exact current company name | 95 |
| Exact old company name | 90 |
| Exact name after normalisation | 85 |
| Company name starts with search | 80 |
| All important search words match | 75 |
| Partial name match | 65 |
| Fuzzy match | 40–60 |

These scores are our proposed design decisions and can be refined during testing.

### Example

User searches for **Manthan Logistics Private Limited**.

The results should prioritise:

1. Manthan Logistics Private Limited
2. Manthan Logistics India Private Limited
3. Manthan Logistics Limited

Unrelated companies such as Manthan Infra should receive much lower relevance or be excluded.

### Company number search

The dataset contains company numbers such as:

`U16488TG1997PTC100685`

We should support:

- Exact company number.
- Lowercase company number.
- Partial company number.
- Accidental spaces.
- A single typing mistake in an almost-complete company number.

Company numbers require stricter matching because a small difference could identify another company. Approximate number matches should be clearly labelled as possible matches.

---

# 4. How can we differentiate similar company names?

I recommend displaying search results using **company cards**.

### Example result card

> ### Manthan Logistics Private Limited
>
> 🟢 Active
>
> **Company Number**  
> U16488TG1997PTC100685
>
> **State** — Telangana  
> **Incorporated** — 23 October 1997  
> **Paid-up Capital** — ₹4,29,00,000
>
> **Formerly known as**  
> Harbourly Electricals Private Limited

### Another result

> ### Manthan Logistics Private Limited
>
> 🟢 Active
>
> **Company Number**  
> U98736TG2000PTC157129
>
> **State** — Telangana  
> **Incorporated** — 5 December 2000  
> **Paid-up Capital** — ₹3,28,00,000
>
> **Formerly known as**  
> Harbourly Trading Pvt Ltd

Both examples are actual records from your CSV.

Even though their names, states and statuses are identical, users can distinguish them through their company numbers, incorporation dates, previous names and capital.

### Status badge colours

| Status | Colour |
|---|---|
| Active | 🟢 Green |
| Strike Off | 🔴 Red |
| Amalgamated | 🔵 Blue |
| Under Liquidation | 🟠 Orange |

We should always display the status text alongside its colour for accessibility.

---

# 5. Is your technology choice suitable?

**Yes. I recommend continuing with your proposed technology stack.**

## Final technology stack

| Technology | Responsibility |
|---|---|
| HTML5 | Page structure |
| CSS3 | Styling and responsive design |
| Vanilla JavaScript | Application logic |
| CSV | Data storage |
| Fetch API | Loading CSV data |
| JavaScript arrays and objects | In-memory data processing |
| Damerau-Levenshtein | Typo-tolerant matching |
| Custom ranking system | Search relevance |
| GitHub Pages or Vercel | Static hosting |

## Why we don't need MySQL or a backend

- The dataset contains only 600 companies.
- The file is approximately 60 KB.
- All operations are read-only.
- There is no authentication requirement.
- There are no insert, update or delete operations.
- The entire dataset can comfortably fit in browser memory.
- Deployment is simpler.

A backend would become useful if the dataset grew to millions of records, required frequent updates, or needed restricted access.

One important consideration is that a frontend-only application makes the entire CSV accessible to visitors. That is acceptable for this fictional assignment dataset.

## Proposed system architecture

```mermaid
flowchart TD
    A["User opens search page"] --> B["Load companies.csv"]
    B --> C["Parse CSV into JavaScript objects"]
    C --> D["Prepare normalised search fields"]
    D --> E["Store 600 companies in memory"]
    E --> F["User enters search or selects filters"]
    F --> G["Normalise search input"]
    G --> H["Apply state and status filters"]
    H --> I["Exact, partial and fuzzy matching"]
    I --> J["Calculate relevance scores"]
    J --> K["Sort matching companies"]
    K --> L{"Results found?"}
    L -->|Yes| M["Display company cards"]
    L -->|No| N["Display helpful suggestions"]
```

### Important architectural decision

We will load and prepare the CSV **only once when the page opens**.

Every subsequent search will operate on the data already stored in browser memory.

This avoids repeatedly downloading and processing the same file.

We will also use a short debounce of approximately 200 milliseconds so that the search waits briefly while the user is typing.

During development, we can use VS Code Live Server to serve the HTML and CSV files locally.

## Proposed project structure

| File | Responsibility |
|---|---|
| `index.html` | Main search page |
| `css/style.css` | Complete UI styling |
| `js/app.js` | Application control and events |
| `js/data.js` | CSV loading and parsing |
| `js/search.js` | Normalisation, matching and ranking |
| `js/ui.js` | Result rendering and messages |
| `data/companies.csv` | Original dataset |
| `README.md` | Setup instructions and design explanation |
| `TESTING.md` | Test cases and observed results |

Separating these responsibilities will make the project easier to understand, debug and explain during your interview.

---

# 6. What edge cases should we consider?

We should prepare test cases before starting development.

| No. | Test input or situation | Expected behaviour |
|---:|---|---|
| 1 | Empty search | Show all companies, subject to filters |
| 2 | Only spaces | Treat as empty search |
| 3 | `MANTHAN` | Case-insensitive search |
| 4 | `Manthn` | Find Manthan companies |
| 5 | `Manhtan` | Handle swapped characters |
| 6 | `Manthan Logistics Pvt Ltd` | Match Private Limited |
| 7 | `Girnar Infra India` | Handle parentheses |
| 8 | `Everline Foods` | Find companies through old names |
| 9 | Exact company number | Show the exact company first |
| 10 | Incorrect company number | Suggest close matches when appropriate |
| 11 | `Logistics Manthan` | Handle different word orders |
| 12 | Identical company names | Display every distinct company |
| 13 | Missing old name | Hide the old-name field |
| 14 | `XYZABC123` | Show a helpful no-results message |
| 15 | State and status selected | Apply both filters together |
| 16 | Filters exclude valid matches | Suggest clearing filters |
| 17 | `Private Limited` | Handle broad searches without confusing ranking |
| 18 | Special characters | Handle safely without crashing |
| 19 | CSV loading failure | Display an error and retry option |
| 20 | Mobile screen | Maintain readable results and usable filters |

### No-results experience

Instead of displaying only "No results found", we should provide an actionable message.

> ## No companies found
>
> We couldn't find any companies matching **"Xyz Technologies"**.
>
> - Check your spelling.
> - Try a shorter company name.
> - Search using the company number.
> - Remove your state or status filters.
>
> **Clear filters** · **Reset search**

If a valid company exists but is excluded by the filters, we should specifically tell the user that.

---

# 7. Our step-by-step development roadmap

We will complete the project in the following order.

| Step | Task | Estimated time |
|---|---|---:|
| ✅ 1 | Requirement and dataset analysis | 15 min |
| 2 | UI planning and project structure | 10 min |
| 3 | HTML page structure | 15 min |
| 4 | CSS and responsive design | 25 min |
| 5 | Load and parse CSV | 15 min |
| 6 | Basic search and normalisation | 20 min |
| 7 | Fuzzy search and ranking | 30 min |
| 8 | Filters and no-results handling | 15 min |
| 9 | Testing and improvements | 20 min |
| 10 | README and deployment | 15 min |
| | **Total** | **3 hours** |

We should also keep a record of our AI prompts, design decisions, mistakes and testing results because FileSure explicitly wants to understand how you work with AI.

---

# 8. How to explain this architecture in your interview

**Interviewer:** Why did you choose vanilla JavaScript and CSV instead of a backend and database?

**Your answer:**

> Since the dataset contains only 600 companies and the application requires read-only operations, I decided to use a client-side architecture. I load the CSV once, convert it into JavaScript objects and store it in browser memory. I use text normalisation, fuzzy matching and relevance-based ranking to improve search accuracy. This keeps the application lightweight, easy to deploy and maintainable while satisfying the assignment requirements.

---

**Final decision:** We will proceed with HTML, CSS, vanilla JavaScript, CSV and a custom search algorithm. No Java backend, MySQL, React or external search API is required.

**Next step — Step 2: UI planning and project structure.** We will first decide how the search page should look, where the filters should appear and how the company results should be presented before writing the implementation.
