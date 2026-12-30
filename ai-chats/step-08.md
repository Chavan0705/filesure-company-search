# Company Search Analysis · Step 8

[Full transcript](./full-conversation.md) · [Shared conversation](https://chatgpt.com/share/6b351b7e-d150-83ec-ba83-a135491ea87f?ogimg=plain)

## 08 · User

Okay, let's move to Step 8 — Fuzzy search and
relevance ranking.

Our basic search and filtering functionality is
working correctly. Now I want to improve the search
experience by handling spelling mistakes and showing
the most relevant companies first.

This is one of the most important requirements of
the assignment, so I want to implement it carefully
and understand the algorithm properly.

Please implement fuzzy.js and make the necessary
changes in search.js and app.js.

My requirements are:

1. Fuzzy Search Algorithm

Implement Damerau-Levenshtein distance using
vanilla JavaScript.

It should handle:

- Missing characters
- Extra characters
- Incorrect characters
- Adjacent character transpositions

For example:

Manthn → Manthan
Manhtan → Manthan
Bluepeek → Bluepeak
Logistcs → Logistics
Manthan Logistcs → Manthan Logistics
Everlien Foods → Everline Foods

Please explain why you selected this algorithm
and how it differs from standard Levenshtein
distance.

If you use the restricted Optimal String Alignment
variant, clearly explain that distinction.

2. Intelligent Typo Tolerance

I don't want fuzzy searching to return too many
irrelevant companies.

Use word-length-based thresholds.

My suggested starting rules are:

1–3 characters: No fuzzy matching
4–7 characters: Maximum 1 edit
8+ characters: Maximum 2 edits

Test these thresholds against our actual CSV and
adjust them if necessary.

Explain any adjustments you make.

Apply typo tolerance to individual words so that
multi-word searches work correctly.

Avoid excessive matches caused by common words
such as Private, Limited and India.

3. Search Field Rules

Apply fuzzy matching to:
- Current company names
- Former company names

Do not apply fuzzy matching to:
- Company numbers
- State filters
- Status filters

Company numbers are unique legal identifiers,
so preserve their exact and partial matching logic.

An incorrect company number should never return
a different company just because the numbers
are similar.

4. Relevance Ranking

Implement a clear and explainable ranking system.

My suggested priority is:

1. Exact company number
2. Exact normalised current company name
3. Exact normalised former company name
4. Current company name prefix match
5. Former company name prefix match
6. Partial company number match
7. Direct phrase and multi-word matches
8. Fuzzy current company name matches
9. Fuzzy former company name matches

Within fuzzy matches, prioritise companies
requiring fewer spelling corrections.

Give more importance to distinctive company
words than common legal suffixes.

When two companies have the same relevance,
use their original CSV order as a consistent
tie-breaker.

Please explain the scoring or ranking logic
and justify your decisions.

5. Preserve Existing Search Behaviour

- Check direct matches before fuzzy comparisons.
- Never remove valid direct matches.
- Preserve case-insensitive searching.
- Preserve abbreviation normalisation.
- Preserve partial name and number searches.
- Preserve all state and status filters.
- Preserve the existing 250ms debounce.
- Preserve Clear search, Clear filters and Reset all.
- Preserve the original CSV order for empty queries.
- Preserve companies with identical registered names.
- Never return the same company twice.
- Never combine words from current and former names.
- Preserve the existing empty-state guidance.

All query words should match within the same
current or former company name.

6. Performance Optimisation

Since our dataset contains 600 companies,
keep the solution lightweight.

- Reuse the existing precomputed search index.
- Precompute normalised name tokens where useful.
- Avoid unnecessary distance calculations.
- Skip impossible comparisons using word-length
  differences.
- Use early termination where mathematically safe.
- Avoid rebuilding the search index on every query.
- Avoid additional CSV requests.
- Avoid external search libraries.
- Keep the original company objects unchanged.

Please measure actual search execution time for
exact, partial, fuzzy and unsuccessful searches.

Report the testing environment and measured
performance without including debounce time.

7. Prepare for Future Result Rendering

I want to highlight matching text and explain
why a company appeared in the results during
the next step.

Please make suitable match information available,
such as:

- Match type
- Matched field
- Matched words
- Relevance score or ranking category
- Edit distance where applicable

Keep this information separate from the original
CSV company objects.

Preserve the existing matchingCompanies array
and totalBeforeFilters behaviour so that the
current application continues to work correctly.

8. Actual Dataset Testing

Please test the following searches using our
original CSV:

Correct searches:
- Manthan
- Manthan Logistics
- Manthan Logistics Private Limited
- Manthan Logistics Pvt Ltd
- Bluepeak
- Everline Foods
- Harbourly Electricals Private Limited

Misspelled searches:
- Manthn
- Manhtan
- Manthaan
- Manthn Logistcs
- Bluepeek
- Bluepaek
- Everlien Foods
- Manthan Logistcis

Company number searches:
- U16488TG1997PTC100685
- 100685
- TG1997PTC
- U16488TG1997PTC100686

Unrelated searches:
- XYZABC123
- ZZZZZZZZZ
- Punctuation-only input

Also test very short queries, abbreviations,
multiple spelling mistakes, former company names,
combined filters and duplicate registered names.

9. Important Ranking Tests

When searching for:

Manthan Logistics Private Limited

The five exact registered-name matches should
appear before:

Manthan Logistics India Private Limited

When searching for:

Harbourly Electricals Private Limited

The exact current-name match should appear before
companies matching through their former names.

When searching for:

Manthn Logistcs

The relevant Manthan Logistics companies should
appear at the top.

When searching using an incorrect company number,
do not automatically correct it using fuzzy search.

10. Automated and Browser Testing

Create tests/fuzzy.test.mjs.

Test the algorithm independently using examples
with known edit distances.

Also test:
- Relevance ranking
- Stable tie-breaking
- False-positive prevention
- Exact versus fuzzy matches
- Former-name matching
- Duplicate prevention
- Search with active filters
- Empty queries
- Long and unusual inputs
- Original data preservation

Rerun all existing data and search tests.

Where existing tests explicitly require CSV order
for non-empty searches, update only those assertions
affected by the new ranking requirements and
explain why.

Do not weaken existing tests to hide failures.

Perform browser tests and verify that repeated
searches still use a single CSV request.

11. Deliverables

Please provide:

- Complete fuzzy.js
- Updated search.js
- Updated app.js if required
- Automated fuzzy search tests
- Updated browser tests
- Updated project ZIP
- Search performance measurements
- Before-and-after search comparison
- Actual ranked results for sample queries
- Chrome DevTools testing instructions

12. Explanation and Interview Preparation

Explain everything in beginner-friendly language.

Cover:
- What fuzzy search means
- Levenshtein distance
- Damerau-Levenshtein distance
- Dynamic programming
- Edit distance matrix
- Adjacent character transposition
- Adaptive thresholds
- Relevance scoring
- Stable sorting
- False positives and false negatives
- Time and space complexity
- Performance optimisation
- Why external libraries were not required

Show a small step-by-step example of how the
algorithm calculates the distance between
Manhtan and Manthan.

Also provide important interview questions
and answers related to this implementation.

Please preserve our existing HTML, CSS,
responsive design, dataset and CSV validation.

Don't implement company table rendering,
mobile cards, pagination, highlighting,
copy functionality or CSV download yet.

We will implement those features in Step 9.

Before writing the code, briefly explain the
proposed algorithm, ranking strategy and
potential trade-offs.

Then implement and test everything.

---

## 08 · ChatGPT

# Step 8 — Fuzzy Search and Relevance Ranking ✅

The implementation is complete. FileSure now handles spelling mistakes, ranks companies by relevance and stores information explaining why each company matched.

**All 55 automated tests and 26 Chrome browser checks passed.**

The original HTML, CSS, responsive design, CSV and data validation remain unchanged.

## 1. Download the updated project

| File | Description |
|---|---|
| [filesure-company-search.zip](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search.zip) | Complete updated project |
| [fuzzy.js](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/js/fuzzy.js) | Damerau–Levenshtein algorithm |
| [search.js](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/js/search.js) | Search, filtering and ranking |
| [app.js](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/js/app.js) | Application integration |
| [fuzzy.test.mjs](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/tests/fuzzy.test.mjs) | 21 fuzzy search tests |
| [search.test.mjs](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/tests/search.test.mjs) | Updated basic search tests |
| [search.browser.html](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/tests/search.browser.html) | Automated browser checks |
| [benchmark.mjs](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/tests/benchmark.mjs) | Performance measurements |
| [thresholds.mjs](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/tests/thresholds.mjs) | Typo tolerance experiment |
| [STEP8.md](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/STEP8.md) | Detailed explanation, distance matrix, ranked results and 12 interview questions |

**I recommend reading the Step 8 guide before your interview.** It contains the complete algorithm walkthrough and testing evidence.

---

## 2. Actual search results — Before and after

These results were measured using your original 600-company CSV.

### Correct searches

| Search query | Step 7 | Step 8 |
|---|---:|---:|
| Manthan | 33 | 33 |
| Manthan Logistics | 7 | 7 |
| Manthan Logistics Private Limited | 6 | 6 |
| Manthan Logistics Pvt Ltd | 6 | 6 |
| Bluepeak | 25 | 25 |
| Everline Foods | 1 | 1 |
| Harbourly Electricals Private Limited | 4 | 4 |

### Misspelled searches

| Search query | Step 7 | Step 8 |
|---|---:|---:|
| Manthn | 0 | **33** |
| Manhtan | 0 | **33** |
| Manthaan | 0 | **33** |
| Manthn Logistcs | 0 | **7** |
| Bluepeek | 0 | **25** |
| Bluepaek | 0 | **25** |
| Everlien Foods | 0 | **1** |
| Manthan Logistcis | 0 | **7** |

### Company numbers and unrelated searches

| Search query | Step 7 | Step 8 |
|---|---:|---:|
| U16488TG1997PTC100685 | 1 | 1 |
| 100685 | 1 | 1 |
| TG1997PTC | 3 | 3 |
| U16488TG1997PTC100686 | 0 | 0 |
| XYZABC123 | 0 | 0 |
| ZZZZZZZZZ | 0 | 0 |
| `...` | 0 | 0 |

I also compared both implementations across 1,290 searches covering every current name, former name and company number. All 2,335 previous direct matches were retained.

---

## 3. How fuzzy search works

Fuzzy search finds similar words even when the user makes spelling mistakes.

We implemented **full, unrestricted Damerau–Levenshtein distance** using vanilla JavaScript.

It supports four operations.

| Operation | User enters | Correct word | Cost |
|---|---|---|---:|
| Insertion | Manthn | Manthan | 1 |
| Deletion | Manthaan | Manthan | 1 |
| Substitution | Bluepeek | Bluepeak | 1 |
| Transposition | Manhtan | Manthan | 1 |

### Why Damerau–Levenshtein?

Standard Levenshtein supports insertion, deletion and substitution. Damerau–Levenshtein additionally supports swapping adjacent characters.

| Algorithm | Manhtan → Manthan |
|---|---:|
| Levenshtein | 2 edits |
| Damerau–Levenshtein | 1 edit |

We implemented the unrestricted version. The restricted Optimal String Alignment variant prevents certain repeated edits within the same substring.

For example, converting `CA` into `ABC` costs two edits with our implementation and three with OSA.

### Step-by-step example

Converting `Manhtan` into `Manthan`:

1. `Man` matches perfectly. Distance is 0.
2. The next characters are `ht`, while the expected characters are `th`.
3. Swap the adjacent characters. Distance becomes 1.
4. The remaining `an` matches perfectly.

**Final edit distance = 1.**

The algorithm uses dynamic programming, which stores answers to smaller comparisons inside a matrix and reuses them to calculate the final answer.

The complete matrix is included in the downloadable guide.

---

## 4. Intelligent typo tolerance

Your suggested thresholds worked well, so I retained them.

| Query word length | Maximum edits |
|---|---:|
| 1–3 characters | 0 |
| 4–7 characters | 1 |
| 8+ characters | 2 |

Each word receives its own allowance.

For `Manthn Logistcs`:

| Query word | Matched word | Distance |
|---|---|---:|
| Manthn | Manthan | 1 |
| Logistcs | Logistics | 1 |
| **Total** | | **2** |

### Additional false-positive protection

I added a safeguard requiring meaningful company-name evidence before accepting fuzzy matches involving common words.

| Query | Without safeguard | Final implementation |
|---|---:|---:|
| Privte | 506 | 0 |
| Limtied | 600 | 0 |
| Indai | 211 | 0 |
| Manthan Privte | — | 30 |

Correctly spelled common words remain searchable.

### Threshold experiment

The dataset contains 40 distinct normalised words, including three common terms.

I generated 147 controlled spelling mistakes across the remaining 37 words.

- **146 cases** recovered the complete intended company set.
- **1 case** produced different results.

The exception was `aro` for `agro`. The three-character rule intentionally prevents fuzzy correction here.

This is a useful controlled experiment, although it cannot establish real-world search accuracy.

---

## 5. Relevance ranking

I implemented your nine ranking categories.

| Priority | Match type |
|---:|---|
| 1 | Exact company number |
| 2 | Exact current name |
| 3 | Exact former name |
| 4 | Current name prefix |
| 5 | Former name prefix |
| 6 | Partial company number |
| 7 | Direct phrase or multi-word match |
| 8 | Fuzzy current name |
| 9 | Fuzzy former name |

Lower ranking numbers receive higher priority.

Within each fuzzy category, the comparison considers:

1. Fewer total spelling corrections.
2. Fewer corrections to distinctive company words.
3. Original CSV position.

The final condition ensures consistent ordering when companies have equal relevance.

### Actual ranking example 1

**Search — Manthan Logistics Private Limited**

| Position | Company number | Match |
|---:|---|---|
| 1 | U16488TG1997PTC100685 | Exact |
| 2 | U41667KA1994PTC104110 | Exact |
| 3 | U36240MH2012PTC125756 | Exact |
| 4 | U10578RJ2006PTC147813 | Exact |
| 5 | U98736TG2000PTC157129 | Exact |
| 6 | U42931RJ2008PTC175761 | India variant |

All five identical registered names remain separate and appear first.

### Actual ranking example 2

**Search — Harbourly Electricals Private Limited**

| Position | Registered company | Match |
|---:|---|---|
| 1 | Harbourly Electricals Private Limited | Exact current |
| 2 | Manthan Logistics Private Limited | Exact former |
| 3 | Vasundhra Healthcare Private Limited | Exact former |
| 4 | Harbourly Electricals India Private Limited | Direct |

The exact registered company moved from third position in Step 7 to first position in Step 8.

---

## 6. Search architecture

```mermaid
flowchart TD
    A[User enters query] --> B[Normalise input]
    B --> C[Reuse existing search index]
    C --> D{Direct match for this record?}
    D -->|Yes| E[Assign direct ranking]
    D -->|No| F[Compare individual name words]
    F --> G{Within typo limits?}
    G -->|Yes| H[Assign fuzzy ranking]
    G -->|No| I[Exclude record]
    E --> J[Count text matches]
    H --> J
    J --> K[Apply state and status filters]
    K --> L[Sort by relevance]
    L --> M[Store companies and match details]
    M --> N[Update count and empty state]
```

### Preparing for Step 9

The application now maintains three important values.

| Variable | Purpose |
|---|---|
| `matchingCompanies` | Original matching company objects in ranked order |
| `matchDetails` | Explanation for each corresponding result |
| `totalBeforeFilters` | Matching count before applying filters |

For `Manthn Logistcs`, the first result contains the following match information.

| Property | Value |
|---|---|
| Match type | fuzzyCurrent |
| Field | name |
| Rank | 8 |
| Edit distance | 2 |
| Matched words | manthan, logistics |

This will help us implement highlighting and former-name explanations in Step 9 without modifying the original company objects.

---

## 7. Actual performance measurements

**Testing environment**

- Node.js 24.24.0
- Linux x64
- AMD EPYC 9V74
- 600 company records
- 60 warm-up runs and 400 measured runs per query

| Search type | Query | Median time | 95th percentile |
|---|---|---:|---:|
| Exact number | U16488TG1997PTC100685 | 0.042 ms | 0.340 ms |
| Exact name | Manthan Logistics Private Limited | 0.352 ms | 1.597 ms |
| Partial | Manth | 0.170 ms | 1.248 ms |
| Fuzzy | Manthn Logistcs | 0.292 ms | 1.370 ms |
| Fuzzy former | Everlien Foods | 0.387 ms | 1.470 ms |
| Unsuccessful | ZZZZZZZZZ | 0.312 ms | 1.130 ms |

These measurements exclude CSV loading, index construction, DOM updates and debounce time. Performance on your Windows laptop may differ.

### Optimisations implemented

- Build the search index once.
- Precompute normalised company words.
- Check direct matches first.
- Reuse calculated word distances within each search.
- Skip impossible word-length comparisons.
- Stop checking a name when a required word fails.
- Avoid additional CSV requests.

### Time and space complexity

| Operation | Complexity |
|---|---|
| Single edit-distance calculation | O(m × n) time |
| Edit-distance matrix | O(m × n) space |
| Company scan with bounded name lengths | O(N × K), plus distance calculations |
| Result sorting | O(H log H) typical time |

Here, `m` and `n` are word lengths, `N` is the company count, `K` is the number of distinct query words and `H` is the matching result count.

For our dataset, the measured performance supports continuing with vanilla JavaScript.

---

## 8. Testing results

| Test category | Passed |
|---|---:|
| Original CSV and validation tests | 14/14 |
| Basic search and filtering tests | 20/20 |
| Fuzzy search and ranking tests | 21/21 |
| **Total Node.js tests** | **55/55** |
| **Chrome browser checks** | **26/26** |

### Browser verification

| Functionality | Result |
|---|---|
| Fuzzy current-name search | ✅ Passed |
| Fuzzy former-name search | ✅ Passed |
| Relevance ranking | ✅ Passed |
| Incorrect identifier protection | ✅ Passed |
| Combined filters | ✅ Passed |
| Rapid typing and debounce | ✅ Passed |
| Search button and Enter | ✅ Passed |
| Clear search and filters | ✅ Passed |
| Reset all | ✅ Passed |
| Empty-state guidance | ✅ Passed |
| Single CSV request | ✅ Passed |

The previous negative test for `Manthn Logistics` now verifies all seven expected company numbers. The empty-result assertions also verify the new metadata array. No existing ranking-order assertion was weakened.

---

## 9. How to test locally in VS Code

### Step 1 — Start the application

1. Download and extract the ZIP.
2. Open the extracted project folder in VS Code.
3. Right-click `index.html`.
4. Select **Open with Live Server**. ([marketplace.visualstudio.com](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer&utm_source=chatgpt.com))

### Step 2 — Test these searches

| Search | Expected count |
|---|---:|
| Empty search | 600 |
| Manhtan | 33 |
| Manthn Logistcs | 7 |
| Bluepaek | 25 |
| Everlien Foods | 1 |
| XYZABC123 | 0 |

Then search for `Manthn Logistcs` with Telangana and Active selected. You should see **2 companies found**.

### Step 3 — Inspect ranked results

Press **F12 → Console** and execute:

```javascript
const app = await import("./js/app.js")
```

View the matching companies:

```javascript
console.table(app.matchingCompanies)
```

View ranking information:

```javascript
console.table(app.matchDetails)
```

Inspect individual matched words:

```javascript
console.table(app.matchDetails[0]?.matchedWords)
```

Check the count before filters:

```javascript
app.totalBeforeFilters
```

Repeat these expressions after changing your search.

### Step 4 — Verify CSV requests

1. Open **F12 → Network**.
2. Reload the page once.
3. Enter `companies.csv` in the Network filter.
4. Perform multiple searches and resets.

You should continue seeing only one CSV request for that page load. Chrome's Network panel supports filtering requests by their URL. ([developer.chrome.com](https://developer.chrome.com/docs/devtools/network/reference/?utm_source=chatgpt.com))

### Step 5 — Run automated tests

Open the VS Code terminal in the project root.

```powershell
node --test tests/data.test.mjs tests/search.test.mjs tests/fuzzy.test.mjs
```

Run the performance benchmark:

```powershell
node tests/benchmark.mjs
```

Run the threshold experiment:

```powershell
node tests/thresholds.mjs
```

For browser testing, open the browser test page inside the `tests` folder using Live Server.

---

## 10. Important interview questions

### Q1. Why did you choose Damerau–Levenshtein?

It supports insertion, deletion, substitution and adjacent character transposition. Transpositions are common typing mistakes, making it suitable for company-name searching.

### Q2. Why did you use dynamic programming?

It stores answers to smaller comparisons and reuses them, avoiding repeated calculations of the same subproblems.

### Q3. Why avoid fuzzy matching for company numbers?

Company numbers are unique legal identifiers. Even one incorrect digit could refer to a different company, so I only allow literal exact and partial matching.

### Q4. How do you prevent irrelevant results?

I use word-length-based edit limits, require all query words to match within one name and prevent common suffixes from generating fuzzy results independently.

### Q5. How do you prevent duplicate results?

I evaluate each CSV record once and retain its strongest matching reason. Companies with identical names remain separate because they have different company numbers.

### Q6. What is stable sorting?

Stable sorting preserves the original relative order of equally relevant records. I explicitly use the original CSV position as the final tie-breaker.

### Q7. Why didn't you use an external search library?

The dataset contains only 600 records and 40 distinct normalised words. The vanilla JavaScript implementation provides sufficient performance, transparent ranking and complete control over identifier and typo rules.

### Q8. What is the difference between debouncing and search execution time?

Debouncing waits for the user to finish typing. Search execution time measures how long the algorithm takes after it starts running.

Our debounce is 250 milliseconds, while the measured median fuzzy search execution time for `Manthn Logistcs` was 0.292 milliseconds.

---

## 11. Current project progress

| Feature | Status |
|---|---|
| HTML structure | ✅ Complete |
| Desktop CSS | ✅ Complete |
| Responsive design | ✅ Complete |
| CSV loading and validation | ✅ Complete |
| Basic search and filtering | ✅ Complete |
| Fuzzy search | ✅ Complete |
| Relevance ranking | ✅ Complete |
| Match information | ✅ Complete |
| Desktop result rendering | ⏳ Step 9 |
| Mobile company cards | ⏳ Step 9 |
| Pagination | ⏳ Step 9 |
| Search highlighting | ⏳ Step 9 |
| Copy functionality | ⏳ Step 9 |
| CSV download | ⏳ Step 9 |

**Step 8 is complete.** The application currently displays dynamic counts and feedback messages. Ranked company records are available in memory and through Chrome DevTools, ready for the rendering work in Step 9.
