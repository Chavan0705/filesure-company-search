# FileSure | Step 8 • Typo tolerance and relevance

## What changed

Try **Manthn Logistcs**. Step 7 found zero companies. Step 8 finds seven. Choosing **Telangana** and **Active** leaves two. Switching to **Delhi** leaves zero, with a message explaining that seven matches were filtered out. Clearing the filters restores the seven.

Only the count and existing feedback appear on the page. The ranked records and the reasons for each match are available in memory. Table and card rendering, highlighting, pagination, copy and CSV download remain for a later step.

| File | Responsibility |
| --- | --- |
| `js/data.js` | Existing CSV parsing, validation and loading. Unchanged. |
| `js/fuzzy.js` | Calculate an edit distance and select a per-word tolerance. No browser dependencies. |
| `js/search.js` | Build the index once, evaluate each record, apply filters, order results and describe each hit. |
| `js/app.js` | Run searches after the existing 250 ms pause or immediate actions. Expose the results, details and unfiltered count. |

## Follow one search from input to result

1. After validation, `buildSearchIndex` saves the CSV position, the original record reference, a number key and separate current and former name keys. Each name has normalised words, their lengths and a flag for common terms. An empty former name produces no extra name entry.
2. `prepareQuery` normalises the input once. Unicode compatibility normalisation, lowercasing, punctuation removal, whitespace cleanup and whole-word expansion of Pvt and Ltd keep the existing behaviour. The complete phrase is retained for equality and prefix checks. A Set removes repeated conditions from the list of search terms.
3. `bestMatch` checks the literal identifier and both direct name fields first. A substring is a direct match. A full name can also match all query words in any order. The best direct category wins, even when the other field could match fuzzily.
4. Only when there is no direct hit on that row does `fuzzyName` try each name separately. For each word, `closestWord` first looks for an exact token or a literal fragment. Otherwise it compares whole words within the edit limit. One missing term rejects that name. The other name has to satisfy the entire query independently.
5. Every validated CSV row contributes at most one hit. The company number distinguishes records with identical registered names. The code counts matches before applying state AND status, then sorts the remaining hits. An empty query skips sorting and keeps CSV order. Punctuation alone produces zero.
6. `runSearch` updates the count, guidance and live exports. Immediate actions cancel pending timers. Typing uses the existing debounce. Searches never call the CSV loader.

## What the algorithm measures

Fuzzy search accepts a close spelling when the literal text does not match. **Edit distance** is the minimum number of allowed changes needed to turn one string into another. Every operation costs one.

| Operation | Example | Explanation |
| --- | --- | --- |
| Insert | Manthn → Manthan | Insert a before the last n |
| Delete | Manthaan → Manthan | Remove one a |
| Substitute | Bluepeek → Bluepeak | Replace the second e with a |
| Transpose | Manhtan → Manthan | Swap adjacent h and t |

Standard **Levenshtein** allows the first three. It needs two substitutions for this swap. **Damerau–Levenshtein** also allows adjacent swaps, making the distance one. That matters because seven-letter queries have an allowance of just one.

This is the **full, unrestricted** algorithm. The restricted Optimal String Alignment variant, or OSA, disallows editing the same substring more than once. For `CA → AC → ABC`, full distance is two. OSA gives three because the insertion goes inside the already swapped pair. This distinction has its own test.

### Work through Manhtan → Manthan

Dynamic programming solves small versions of a problem, saves their answers, then builds larger answers from them. Here each cell D(i, j) is the distance between the first i input characters and the first j target characters. The empty prefix is ∅.

| Input ↓ / target → | ∅ | M | a | n | t | h | a | n |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ∅ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| M | 1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| a | 2 | 1 | 0 | 1 | 2 | 3 | 4 | 5 |
| n | 3 | 2 | 1 | **0** | 1 | 2 | 3 | 4 |
| h | 4 | 3 | 2 | 1 | 1 | 1 | 2 | 3 |
| t | 5 | 4 | 3 | 2 | 1 | **1** | 2 | 3 |
| a | 6 | 5 | 4 | 3 | 2 | 2 | **1** | 2 |
| n | 7 | 6 | 5 | 4 | 3 | 3 | 2 | **1** |

1. From the empty string to a prefix of length j takes j insertions. This fills the top row. Deletions fill the first column.
2. Matching M, a, n keeps the diagonal at zero. D(3, 3) is zero.
3. At D(4, 4), h and t differ. A substitution would cost one.
4. At D(5, 5), compare `Manht` and `Manth`. Deletion costs 1 + 1, insertion costs 1 + 1 and substitution costs 1 + 1. Swapping the crossed pair costs D(3, 3) + 1 = 1. Take the minimum.
5. The last a and n match. The final diagonal carries one through D(6, 6) to D(7, 7). **The distance is one.**

In the implementation, one additional row and column hold a large value to rule out impossible swaps. This shifts D(i, j) to `d[i + 1][j + 1]`. The map `lastRow` remembers where a target character last appeared in the input. `lastColumn` remembers the previous matching target position in this row. These allow the algorithm to look back beyond the previous two rows. The general swap candidate pays for deleting intervening source characters, swapping, then inserting intervening target characters. For adjacent characters those extra costs are zero.

## Tuning the amount of correction

| Length of a normalised query word | Maximum edits | Example |
| --- | ---: | --- |
| 1–3 | 0 | Man remains a direct fragment |
| 4–7 | 1 | Manhtan matches Manthan |
| 8 or more | 2 | Bluepexx matches Bluepeak |

The suggested thresholds are unchanged. Each word has its own budget. `Manthn Logistcs` spends one on each word. A short word cannot borrow unused edits from another word. A literal substring always remains eligible, including a correctly typed fragment in a mixed query. A partial hit costs zero because it needs no correction. Its category describes the kind of match.

**One safeguard for common terms.** A fuzzy result must have some evidence from a word other than Private, Limited or India. A corrected distinctive word, complete distinctive word or a distinctive literal fragment of at least four characters is sufficient. A term recognised as common on either side of a comparison carries less weight. This still allows `Manthan Privte` to match 30 records. Literal queries for Private, Limited and India still find 506, 600 and 211 records respectively.

| Input | Companies within the basic distance limit alone | With the safeguard |
| --- | ---: | ---: |
| Privte | 506 | 0 |
| Limtied | 600 | 0 |
| Indai | 211 | 0 |

The data contains 600 current names, 90 nonempty former names, 40 distinct normalised words and 37 after excluding the three common terms. The experiment in `tests/thresholds.mjs` changes one character near the start of each distinctive word using insertion, deletion, replacement and an adjacent swap. Swapping two identical letters was skipped. For **146 of 147** changed queries the result set equalled all companies containing the intended whole token. This is a controlled experiment on a small vocabulary. It does not estimate real-world search accuracy.

The exception was `agro → aro`. Three letters allow only direct matches. Of 59 intended Agro records, four also had the fragment aro. The search missed 55 and found 15 other records with that literal fragment. For the assumed intent these are false negatives (wanted but missed) and false positives (returned but unwanted). Keeping the threshold protects short partial searches. Another deliberate trade-off is that a misspelled suffix by itself returns nothing. Adding a distinctive word helps. Spelling correction operates on whole tokens, so a misspelled fragment may be too far from the full word.

Company numbers are compared as uppercase strings after the existing separator cleanup. Leading zeros survive. Equality and contiguous substring checks are the only ways to match the company number. Terms containing digits receive no word correction either. State and status always use equality against the selected values.

## How the ranking works

| Rank | Type | Rule |
| ---: | --- | --- |
| 1 | exactNumber | Full identifier |
| 2 | exactCurrent | Full normalised registered name |
| 3 | exactFormer | Full normalised former name |
| 4 | prefixCurrent | Current name starts with the normalised phrase |
| 5 | prefixFormer | Former name starts with the normalised phrase |
| 6 | partialNumber | Contiguous identifier fragment |
| 7 | direct | Remaining direct phrase or all terms present in one name |
| 8 | fuzzyCurrent | Current name needs correction |
| 9 | fuzzyFormer | Former name needs correction |

Lower ranks win. Rank 0 labels a blank query and bypasses the sort. A full company number is the strongest possible evidence. Exact names are stronger than prefixes. All literal hits beat corrected ones. Within ranks 8 and 9, prefer fewer total edits. When totals tie, prefer fewer edits to distinctive words. For example, a one-edit suffix error ranks ahead of a one-edit brand error. Field priority comes first, so a two-edit current hit precedes a one-edit former hit.

Stable sorting preserves input order for equal keys. The comparator explicitly uses the original CSV position as the last key to make ties predictable. Sorting a temporary hit list protects both the original array and the reusable index. No score is presented as a confidence percentage.

## Step 7 and Step 8 on the original CSV

The comparison ran the saved Step 7 module and the updated module on the same validated objects. For 600 current names, 90 former names and 600 full numbers, all 2,335 prior direct matches survived across 1,290 searches, including repeated titles.

| Search | Step 7 | Step 8 | Best match type |
| --- | ---: | ---: | --- |
| Manthan | 33 | 33 | prefixCurrent |
| Manthan Logistics | 7 | 7 | prefixCurrent |
| Manthan Logistics Private Limited | 6 | 6 | exactCurrent |
| Manthan Logistics Pvt Ltd | 6 | 6 | exactCurrent |
| Bluepeak | 25 | 25 | prefixCurrent |
| Everline Foods | 1 | 1 | prefixFormer |
| Harbourly Electricals Private Limited | 4 | 4 | exactCurrent |
| Manthn | 0 | 33 | fuzzyCurrent |
| Manhtan | 0 | 33 | fuzzyCurrent |
| Manthaan | 0 | 33 | fuzzyCurrent |
| Manthn Logistcs | 0 | 7 | fuzzyCurrent |
| Bluepeek | 0 | 25 | fuzzyCurrent |
| Bluepaek | 0 | 25 | fuzzyCurrent |
| Everlien Foods | 0 | 1 | fuzzyFormer |
| Manthan Logistcis | 0 | 7 | fuzzyCurrent |
| U16488TG1997PTC100685 | 1 | 1 | exactNumber |
| 100685 | 1 | 1 | partialNumber |
| TG1997PTC | 3 | 3 | partialNumber |
| U16488TG1997PTC100686 | 0 | 0 | — |
| XYZABC123 | 0 | 0 | — |
| ZZZZZZZZZ | 0 | 0 | — |
| ... | 0 | 0 | — |

### Manthan Logistics Private Limited

| Place | Company number | Registered name | Matched through | Rank | Edits |
| ---: | --- | --- | --- | ---: | ---: |
| 1 | U16488TG1997PTC100685 | Manthan Logistics Private Limited | exactCurrent | 2 | 0 |
| 2 | U41667KA1994PTC104110 | Manthan Logistics Private Limited | exactCurrent | 2 | 0 |
| 3 | U36240MH2012PTC125756 | Manthan Logistics Private Limited | exactCurrent | 2 | 0 |
| 4 | U10578RJ2006PTC147813 | Manthan Logistics Private Limited | exactCurrent | 2 | 0 |
| 5 | U98736TG2000PTC157129 | Manthan Logistics Private Limited | exactCurrent | 2 | 0 |
| 6 | U42931RJ2008PTC175761 | Manthan Logistics India Private Limited | direct | 7 | 0 |

### Harbourly Electricals Private Limited

The exact registered company moved from third to first. The former names describe why two different current companies appear.

| Place | Company number | Registered name | Matched through | Rank | Edits |
| ---: | --- | --- | --- | ---: | ---: |
| 1 | U78609RJ2019PTC145210 | Harbourly Electricals Private Limited | exactCurrent | 2 | 0 |
| 2 | U16488TG1997PTC100685 | Manthan Logistics Private Limited | Harbourly Electricals Private Limited | 3 | 0 |
| 3 | U80635KL2019PTC169733 | Vasundhra Healthcare Private Limited | Harbourly Electricals Pvt Ltd | 3 | 0 |
| 4 | U35672MH2006PTC114659 | Harbourly Electricals India Private Limited | direct | 7 | 0 |

### Manthn Logistcs

| Place | Company number | Registered name | Matched through | Rank | Edits |
| ---: | --- | --- | --- | ---: | ---: |
| 1 | U16488TG1997PTC100685 | Manthan Logistics Private Limited | fuzzyCurrent | 8 | 2 |
| 2 | U41667KA1994PTC104110 | Manthan Logistics Private Limited | fuzzyCurrent | 8 | 2 |
| 3 | U36240MH2012PTC125756 | Manthan Logistics Private Limited | fuzzyCurrent | 8 | 2 |
| 4 | U10105KL2018PLC137675 | Manthan Logistics Limited | fuzzyCurrent | 8 | 2 |
| 5 | U10578RJ2006PTC147813 | Manthan Logistics Private Limited | fuzzyCurrent | 8 | 2 |
| 6 | U98736TG2000PTC157129 | Manthan Logistics Private Limited | fuzzyCurrent | 8 | 2 |
| 7 | U42931RJ2008PTC175761 | Manthan Logistics India Private Limited | fuzzyCurrent | 8 | 2 |

### Everlien Foods

| Place | Company number | Registered name | Matched through | Rank | Edits |
| ---: | --- | --- | --- | ---: | ---: |
| 1 | U91543WB1991PTC100411 | Quillon Agro India Private Limited | Everline Foods Pvt Ltd | 9 | 1 |

## Timing and complexity

The benchmark ran on Node.js 24.24.0, Linux x64, AMD EPYC 9V74 80-Core Processor, against 600 validated rows. The index was built once before timing. Each query ran 60 warm-ups followed by 400 timed samples, rotating among queries. The timer covered the complete `searchCompanies` call, including preparation, comparison, filters, ranking and metadata. It excluded disk and network access, index construction, browser rendering and the 250 ms debounce.

| Query | Matches | Median ms | 95th percentile ms |
| --- | ---: | ---: | ---: |
| U16488TG1997PTC100685 | 1 | 0.042 | 0.340 |
| Manthan Logistics Private Limited | 6 | 0.352 | 1.597 |
| Manth | 33 | 0.170 | 1.248 |
| Manthn Logistcs | 7 | 0.292 | 1.370 |
| Everlien Foods | 1 | 0.387 | 1.470 |
| ZZZZZZZZZ | 0 | 0.312 | 1.130 |

The median is the middle timing. The 95th percentile is a time at or below which at least 95% of the samples finished. Browser and laptop timings can differ. A miss can cost as much as a successful search because every record may need checking.

- **Building the index** takes time and memory proportional to the total normalised text and token count. The original records are referenced, never copied into an edited dataset.
- **Comparing two words** of lengths m and n uses O(mn) time and O(mn) matrix space for nonempty words, plus input character arrays and a last-seen map. Empty or identical inputs exit early. The unrestricted algorithm can refer to older rows, so a simple two-row implementation would lose information.
- **Scanning the records** takes one pass over N records. Each field can require K unique query terms to be checked against its text and tokens. With bounded word and name lengths this is O(NK) plus distance calculations and sorting. For longer fields, literal substring searches also depend on the lengths of the field and query.
- **Caching** limits the number of different distance calculations to at most K × V, where V is the number of distinct name tokens. Each is computed only if needed. With longest compared word length L, the distance work is bounded by O(KVL²). Only the current matrix is needed at a time. Caches store numbers and are released after each search.
- **Sorting and output** typically take O(H log H) sorting time and O(HK + H) space for H filtered hits including their match information. Sorting is skipped for an empty query. The index and original array stay in CSV order.

Three safe shortcuts help. A length gap greater than the budget cannot be repaired. A one-edit candidate is already optimal once all zero-cost hits were checked. A name missing a required term cannot qualify. The implementation avoids a speculative matrix cutoff that might discard a future transposition. Whole names are never passed to the distance routine by the search engine. For example, a 50,000-character word is rejected by length against the short CSV tokens before a matrix can be allocated. Calling the standalone distance function on two very long inputs would still have quadratic cost.

There are just 40 distinct words to compare here. Plain JavaScript Maps, Sets and arrays make the rules easy to inspect. The measured times support keeping this implementation small and dependency-free. For a much larger collection, first measure where time is going. A token-to-record index or server-side candidate selection can reduce work before scoring.

## Verify on Windows 11

1. Extract the ZIP. In VS Code open the folder containing `index.html`, `js` and `data`. Right-click `index.html` and choose **Open with Live Server**. The static `preview.html` is only for checking layouts.
2. In Chrome press **F12**, select **Network**, turn off **Preserve log**, then reload once. Filter the list by `companies.csv`. Try several searches, change filters and reset. The initial request should remain the only CSV request during this page load.
3. Search for `Manthn Logistcs` and press Enter. Expect seven. In the Console for the main page run the following. Importing the same module URL in the same document uses the already loaded module.

```js
const app = await import("./js/app.js")
app.totalBeforeFilters
console.table(app.matchingCompanies.map((c, i) => ({
  number: c.company_number, name: c.name, former: c.old_name,
  type: app.matchDetails[i].type, field: app.matchDetails[i].field,
  rank: app.matchDetails[i].rank, edits: app.matchDetails[i].editDistance
})))
console.table(app.matchDetails[0]?.matchedWords ?? [])
```

4. Each result and its explanation share the same index. For the first hit the field is `name`, rank 8, with `manthn → manthan` and `logistcs → logistics` each costing one. `tokenIndex` is the zero-based position within the normalised field. It is not a raw character offset. When highlighting later, map these positions back to the original words, including abbreviation spelling and punctuation. Identifier hits have field `company_number` and an empty word list.
5. Select **Telangana** and **Active**. Re-run the expressions after the import. `app.matchingCompanies.length` is 2 and `app.totalBeforeFilters` is 7. Choose Delhi to test guidance. Clear filters, then try `Everlien Foods`. Expect `old_name`, rank 9 and one correction. Reset all to recover 600.
6. To follow the algorithm, open **Sources**, find `js/search.js`, and place a breakpoint inside `bestMatch`. Inspect the current entry and query. To see the distance matrix, pause at the final return in `js/fuzzy.js`. Disable the breakpoints before timing anything.
7. Open `tests/search.browser.html` separately with Live Server and keep it in the foreground. It exercises the real page in a frame. The test-only module reads the frame's existing app exports. The last PASS checks one CSV request and no navigation. Each new page load gets its own initial request.

### Run the Node checks

From the VS Code terminal at the project root, use a recent Node version such as the tested Node 24. No package install is needed.

```powershell
node --test tests/data.test.mjs tests/search.test.mjs tests/fuzzy.test.mjs
node tests/thresholds.mjs
node tests/benchmark.mjs
```

All 55 Node tests passed, including 14 original data tests, 20 basic search checks and 21 fuzzy and ranking tests. The tests cover every current and former title. Small artificial examples exercise ordering collisions absent from the CSV. The Chrome run passed all 26 checks, including rapid typing, cancellation, reset, filter interactions, match details, former titles, number protection and one CSV load. An additional keyboard check confirmed Enter retained seven matches for the two-error example.

**Changes to Step 7 assertions.** The old negative example `Manthn Logistics` now has a separate assertion for all seven expected numbers. An unrelated input, `ZZZZZZZZZ`, keeps the negative group meaningful. The two empty-result comparisons still check the exact record array and count, and also require an empty `matchDetails` array. The six-ID abbreviation expectation already had the correct ranked order. Only its test label changed. No prior order assertion was relaxed.

## Interview practice

**1. Why choose full Damerau–Levenshtein?**  
It models common typing errors, including swapped neighbours. A swap costs one, so a seven-letter typo like Manhtan stays within its allowed distance. The unrestricted version also handles a later edit inside a swapped pair.

**2. Why compare individual words?**  
A long legal suffix should not increase the correction budget for a short brand. Each query word gets its own limit, so two different words can have one error each.

**3. Why can the query Manthn Logistcs return seven companies while the full correct registered name returns six?**  
The shorter query does not require Private. One of the seven is Manthan Logistics Limited. The complete query requires Private and therefore excludes it.

**4. How do you prevent incorrect identifiers?**  
I preserve identifiers as strings and check only equality or a literal contiguous fragment after separator cleanup. A final digit changed from 5 to 6 does not trigger correction.

**5. How do you prevent duplicate companies?**  
Each validated CSV row is evaluated once. I keep the strongest reason that row qualifies. I never deduplicate by name, because five different numbers have the same registered name.

**6. Can a current-name word match together with a former-name word?**  
No. Every term must be found in one complete field. This avoids inventing a company name from two points in its history.

**7. Why prefer ranking categories over a weighted score?**  
The business order is explicit and easy to test. No collection of close spellings can accidentally outrank an exact identifier. Distances and original positions only resolve ties within a category.

**8. What is the purpose of totalBeforeFilters?**  
It distinguishes a query with no matches from a valid query hidden by filters. The second case can offer a useful Clear filters action without erasing the query.

**9. What do you cache, and for how long?**  
The index lives for the loaded dataset. Each search uses a fresh map per distinct query word to reuse distances across repeated company tokens. Previous queries do not accumulate in memory.

**10. How do you know the thresholds are sensible?**  
I compared controlled edits against the actual vocabulary, tested short and unrelated inputs and checked suffix-only errors. I would also review real unsuccessful searches and user feedback before claiming production accuracy.

**11. Is a 250 ms debounce the same thing as a 250 ms search?**  
No. The delay lets a person finish typing. The benchmark starts when the search function is called. Search, Enter and filter changes run immediately and cancel the pending timer.

**12. How would you extend this in Step 9?**  
Render the company and read the corresponding match detail. For former names, show the former title alongside the current one. Use the original fields for display and the matched tokens for explanation. Keep search independent of the DOM.

## Tool references

- [Chrome DevTools Network panel](https://developer.chrome.com/docs/devtools/network/reference/#filter)
- [Live Server for VS Code](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
