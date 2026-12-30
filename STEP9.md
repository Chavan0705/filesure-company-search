# FileSure · Step 9 | Results and interaction

## Quick demo

Extract the project and open the folder containing `index.html` in VS Code. Right-click that file and choose **Open with Live Server**. Use the main page for this demo. The old `preview.html` contains static design examples.

1. On the first page, check **Showing 1–10 of 600 companies**. The sixth entry is Manthan Logistics Private Limited. Its number is U16488TG1997PTC100685, date is 23 Oct 1997 and capital is ₹4,29,00,000.
2. Go to page 60. The summary should show 591–600 and Next should be disabled. Search for `Bluepeek`. The application returns to page one of three. Page three contains five records. Download CSV here to get all 25 records.
3. Try `Manthn Logistcs`. Look for seven matches with the original words Manthan and Logistics highlighted. Choosing Telangana and Active leaves two. Switch to Delhi to see why the filters exclude the results. Clear filters should return to seven with the typed query intact.
4. Search `Everlien Foods`. Quillon Agro India Private Limited appears because its former name is Everline Foods Pvt Ltd. The highlights explain this below the registered name.
5. Try `100685`. Only the six digits are highlighted. Copy and paste into the search box to confirm the entire original number is copied.
6. Try `XYZABC123`. There should be no old rows, cards or pagination. Download is disabled. Reset restores the initial page.

## Where to read the code

| File | What to look for |
| --- | --- |
| `index.html` | Existing row and card templates, the focusable result summary and the new download control |
| `css/style.css` and `css/responsive.css` | Toolbar wrapping, focus placement, copy guidance and the established table/card breakpoints |
| `js/app.js` | Application state, one-time event listeners, active page, debounce, clipboard requests and loading states |
| `js/ui.js` | Formatting, page boundaries, highlight offsets, template cloning, page controls and copy feedback |
| `js/export.js` | Seven-field export, escaping, spreadsheet precautions and the temporary download URL |
| `js/search.js`, `js/fuzzy.js` and `js/data.js` | Unchanged Step 8 matching, ranking, CSV loading and validation |

### From a search to the screen

**DOM manipulation** means updating the live page through JavaScript. `runSearch` stores the matching original records and their explanations. `showPage` updates the summary and passes the page bounds to the two renderers. The CSV is still fetched once on a successful page load. A new search or filter starts at page one. Normal page changes use the existing results.

**Client-side pagination** divides the in-memory array into small views. For page 3 the start is (3 − 1) × 10 = 20. For 25 matches the end is min(20 + 10, 25) = 25. `slice(20, 25)` returns indexes 20 through 24 and leaves the original array unchanged. For the third record on that page, the detail index is 20 + 2 = 22. This prevents highlights from accidentally using the first page's match information.

**Template cloning** means copying the markup inside each template with `content.cloneNode(true)`, including its nested elements. The same record fills both versions. A **DocumentFragment** holds each group of detached rows or cards until `replaceChildren` inserts them together. For a full page, ten records produce ten rows and ten cards. CSS shows one layout. Changing viewport width needs no extra search, fetch or resize listener.

**Highlighting** uses the field and token positions from the winning match. A fuzzy correction marks the actual source word. A direct fragment marks only the matching section. For an abbreviation the normalised token Private can map to the three source characters Pvt. The implementation sorts and merges overlapping ranges before writing the text. Identifier matches use a separate case-insensitive substring lookup that ignores the same separators as the number search. In Step 8, each distinct query term records its best occurrence in one field. The renderer follows that evidence and leaves other fields alone.

**Safe DOM rendering** means a company name comes into the page as text through `textContent` or `append`. The code creates only the intended `mark` elements. Text resembling a tag stays text. No company field is assigned to `innerHTML`.

**Currency and dates** use reusable formatters. `Intl.NumberFormat` with `en-IN` groups rupees using lakhs and crores, with no fractional digits. A validated ISO date is read at midnight UTC and formatted in UTC, avoiding a shift into the previous date. The `time` element still has the source ISO date in `datetime`. Only the display changes.

**Event delegation** lets the results container listen once for clicks on the copy buttons. `closest` identifies the button that received the click. The pagination container does the same for page controls. Newly created buttons work immediately, and listeners do not accumulate with each render.

**Clipboard API** writes the number element's complete text, including text inside marks. Success temporarily displays Copied. Permission denial or lack of clipboard support selects the visible number and explains manual copying. On a phone, long-press the number. A request counter ignores a late response if the user has already changed pages or started another copy.

**Accessibility** includes text inside every coloured badge, native buttons, descriptive copy labels, a polite result summary, a live copy message, `aria-current="page"` and disabled boundary buttons. Page changes move focus to the summary. Live search leaves focus in the input. Both desktop and mobile use the same reading order.

### Download and spreadsheet handling

A **Blob** holds the encoded CSV in memory. A temporary **object URL** lets an ordinary download link point at that Blob. The code removes the link and revokes its URL after the browser gets a chance to start the download. The data comes from the complete ranked and filtered array.

**CSV escaping** surrounds each cell with double quotes and doubles embedded quotes. For example, `A, "B"` becomes `"A, ""B"""`. This keeps commas, embedded line breaks and quotes inside their field. A UTF-8 byte-order mark helps spreadsheet applications recognise Unicode. Records use CRLF line endings. Only seven named fields are exported. Dates remain ISO dates, capital remains an unformatted whole number and blank former names stay empty.

**Formula precautions** deserve a separate rule. Quotes alone can still leave a spreadsheet interpreting a cell as a formula. The export adds an apostrophe ahead of potentially dangerous signs, leading control characters and selected full-width equivalents. That deliberate text prefix can change those particular exported values. No field in the original 600-company dataset required that change. Spreadsheet import and re-save behaviour varies. Treat untrusted exports as text when importing them, especially before saving them again. See [OWASP CSV Injection](https://owasp.org/www-community/attacks/CSV_Injection).

## Test evidence

| Suite | Observed result |
| --- | --- |
| Existing data, search and fuzzy tests | 55 passed |
| New Node UI and export tests | 13 passed |
| Chrome search regression checks | 26 passed |
| Chrome integration checks | 44 passed |
| Successful application load | One source CSV request during the integration run |
| Retry fixture | Separate intentional missing-file request, visible error, successful retry and unique options |

The existing browser tests now read the total after “of” in the range summary, and expect “Showing 1–1 of 1 company” for the singular case. Both changes keep the previous assertions meaningful. No earlier Node test was removed or edited.

### Layout checks in Chrome

The integration harness opens the actual main application in an iframe and changes its CSS viewport width. It traverses all 60 unfiltered pages at each width, compares both sets of numbers against the source order, measures visible controls and record fields for clipping and overlap, and checks sample highlights. All 480 page and width combinations passed the geometry and order checks. The screenshots are viewport captures of the actual application. Some show the upper part of the results.

| Width in CSS pixels | Active layout | Navigation | Result |
| ---: | --- | --- | --- |
| 320 | Single card column | Previous, summary, Next | Pass |
| 360 | Single card column | Previous, summary, Next | Pass |
| 390 | Single card column | Previous, summary, Next | Pass |
| 430 | Single card column | Previous, summary, Next | Pass |
| 768 | Two card columns | Numbered pages | Pass |
| 1024 | Desktop table | Numbered pages | Pass |
| 1366 | Desktop table | Numbered pages | Pass |
| 1440 | Desktop table | Numbered pages | Pass |

Manual Chrome checks confirmed that Enter on page 2 moves focus to the summary for 11–20. Tab advances to Reset all. Both had a visible 3 px focus outline. The actual Copy control followed by Ctrl+V pasted U63241UP2023PTC100000 and found one company. Automated clipboard stand-ins also verified success, the two-second reset, rejection, selection fallback and late completion after navigation.

### Export verification

| Browser case | Rows | Verification |
| --- | ---: | --- |
| All companies | 600 | Chrome download parsed and compared by field and order with the original CSV |
| Telangana and Active, clicked from page 2 | 24 | Chrome download parsed and compared with the full filtered result |
| Bluepeek, clicked from page 3 | 25 | Browser captured and parsed the actual download Blob before saving |
| Bluepeek with Active | 13 | Browser captured and parsed the actual download Blob before saving |

The automated harness cancels the final save after reading the Blob, so rerunning it will not create a pile of files. The two separate Chrome downloads above completed normally. Testing used Chrome in a controlled environment with CSS-sized viewports. Physical devices, assistive technology, other browser engines and the Microsoft Excel desktop application were not tested.

### Reproduce the tests

In the VS Code terminal with Node 24 installed, run the following from the folder containing `index.html`.

```powershell
node --test tests/data.test.mjs tests/search.test.mjs tests/fuzzy.test.mjs tests/ui.test.mjs
```

Open `tests/search.browser.html` and `tests/ui.browser.html` separately through Live Server. Keep each tab in the foreground while it runs. The second suite deliberately tests a failed load in a separate frame. Its expected error can appear in the console. The test harness may itself be wider than a phone because it contains the desktop test frame. Evaluate the actual application page for manual responsive checks.

On the main page open Chrome DevTools, select Network and filter by `companies.csv`. Reload once and then search, paginate, copy and export. The initial request should be the only data request. Toggle the device toolbar with Ctrl+Shift+M and enter the widths above. In the Console, these expressions show the state used to produce the screen.

```js
const app = await import("./js/app.js")
app.matchingCompanies.length
app.totalBeforeFilters
console.table(app.matchDetails.slice(0, 10))
```

## Interview practice

**1. Why keep rendering separate from search?**  
Search returns records and explanations. The view can change without changing how companies are ranked. The search engine can also run under Node without a browser.

**2. How do you keep both layouts identical?**  
I slice the ranked results once and pass the same record and highlight ranges into both existing templates. CSS chooses the visible layout.

**3. What is the difference between slice and splice?**  
Slice returns a portion of an array without modifying the source. Splice edits the source array and could remove companies from subsequent pages or downloads.

**4. Why use a DocumentFragment?**  
I can populate and group an entire page away from the live document. Replacing each container once keeps DOM updates predictable.

**5. How do you handle a mistyped former name?**  
I check the winning match field. For Everlien Foods the matching tokens belong to the old name, so the current name stays unchanged and the Formerly line explains the result.

**6. Why copy textContent instead of the highlighted HTML?**  
It includes both the plain and marked digits without any HTML. The clipboard receives the complete legal identifier.

**7. What happens if a permission prompt takes several seconds?**  
Each attempt has an identity. If the page changed or another copy began, a stale completion cannot update the current record.

**8. How do you export 600 records while rendering only 10?**  
The display uses the page slice. The download uses the complete filtered array before slicing. Both preserve ranking.

**9. How do you handle untrusted data?**  
I create text nodes for the page. For CSV I escape fields and prefix potentially formula-like cells. The two output formats have different risks.

**10. Why use UTC for an incorporation date?**  
An incorporation date describes a calendar day. Reading and formatting in the same time zone keeps the date stable across different devices.

**11. How do you keep pagination accessible?**  
Native buttons support keyboards. The selected page has an accessible current-page marker. Focus moves to the updated summary so the user can begin reading the new page.

**12. What is the rendering cost?**  
For page size P and bounded field lengths, rendering both templates is proportional to P. The link builder inspects the available page numbers and creates a small visible subset. Export work and output size scale with the total text in all matching records.
