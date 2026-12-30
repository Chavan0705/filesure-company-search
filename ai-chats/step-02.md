# Company Search Analysis · Step 2

[Full transcript](./full-conversation.md) · [Shared conversation](https://chatgpt.com/share/6b351b7e-d150-83ec-ba83-a135491ea87f?ogimg=plain)

## 02 · User

Okay, let's move to the next step.

I agree with the frontend-only architecture and
using Damerau-Levenshtein for spelling mistakes.

Before starting the coding, I want to plan the UI
and project structure properly.

Since this website will be used by CAs, lawyers
and business owners, I want the design to look
professional, simple and trustworthy.

I am thinking of the following layout:

- A simple navbar with FileSure branding.
- A prominent company search bar.
- State and status dropdown filters.
- Total search result count.
- Company details with coloured status badges.
- Copy company number button.
- Pagination.
- Helpful messages when no results are found.

I prefer a clean white background with navy blue
and subtle accent colours. Avoid unnecessary
animations, gradients and decorative elements.

One thing I am confused about is whether we should
use a table layout or company cards because users
may need to compare similar companies.

Can you compare both approaches and suggest which
would work better for desktop and mobile?

Also explain:

1. How the complete page layout should look.
2. What information should be visible first.
3. How to make the design responsive.
4. What the initial screen should display.
5. How we should handle loading and empty states.
6. The final project folder structure and the
   responsibility of each file.

Give me a simple visual wireframe so I can
understand the layout before implementation.

Keep the design realistic and suitable for a
production company search website.

Don't generate the implementation code yet.
Let's finalise the UI and structure first.

---

## 02 · ChatGPT

# Step 2 — UI Design and Project Structure

For FileSure, I recommend a **professional, search-first interface** designed for people who need to identify and compare companies quickly.

Our main design priorities will be readability, accuracy, trust and ease of use.

## 1. Table layout vs company cards

Both approaches have advantages depending on the device and the user's objective.

| Feature | Table layout | Company cards |
|---|---|---|
| Comparing companies | Excellent | Moderate |
| Information density | High | Moderate |
| Desktop experience | Excellent | Good |
| Mobile experience | Difficult with many columns | Excellent |
| Scanning multiple results | Fast | Requires more scrolling |
| Long company names | Requires wrapping | Easy to accommodate |
| Space utilisation | Efficient | Requires more space |
| Professional financial interface | Excellent | Good |

### My recommendation — Responsive hybrid layout

- **Desktop:** Table layout.
- **Tablet:** Compact table or cards, depending on available width.
- **Mobile:** Company cards.

This gives users the advantages of both approaches while keeping the search logic identical.

We won't need separate search engines or datasets for desktop and mobile.

---

## 2. Proposed visual wireframe

I've prepared two visual wireframes using actual company records from your CSV. You can switch between the **Desktop table** and **Mobile cards** views below.

The desktop example shows seven Manthan Logistics companies. The mobile example applies Telangana and Active filters to demonstrate how we can distinguish two nearly identical companies.



These are design previews. The search, filters and copy functionality will be implemented in the coding stage.

---

## 3. Complete page layout

The website will consist of five main sections.

### Section A — Navigation bar

A simple navigation bar containing:

- FileSure branding on the left.
- A small sample-data indicator, since the assignment uses fictional companies.
- A subtle bottom border.

**Recommended height:** 64px.

We can avoid unnecessary navigation links, login buttons and menus because this is a dedicated company search application.

### Section B — Search and filters

The most prominent section of the page.

**Heading:** Company Search

**Search placeholder:**

> Search by company name, former name or company number

The search area will contain:

| Component | Purpose |
|---|---|
| Search icon | Identifies the search input |
| Search bar | Accepts company details |
| Clear icon | Removes the search text |
| State dropdown | Filters by state |
| Status dropdown | Filters by status |

Search results will update automatically after the user pauses typing for approximately 200 milliseconds.

Pressing Enter will immediately perform the search.

#### State dropdown

- All states
- Delhi
- Gujarat
- Karnataka
- Kerala
- Maharashtra
- Rajasthan
- Tamil Nadu
- Telangana
- Uttar Pradesh
- West Bengal

#### Status dropdown

- All statuses
- Active
- Amalgamated
- Strike Off
- Under Liquidation

We will populate both dropdowns dynamically from the CSV so that future dataset changes require fewer manual changes.

### Section C — Result summary

This section appears immediately above the results.

| Left side | Right side |
|---|---|
| Showing 1–10 of 600 companies | Reset all |

After searching, it might display:

> **7 companies found** for “Manthan Logistics”

After applying filters:

> **2 companies found** in Telangana with Active status

The result count should represent all matching companies across every page.

### Section D — Company results

The desktop table will contain five columns.

| Column | Information displayed |
|---|---|
| Company details | Registered name, company number, copy button and former name |
| State | Registered state |
| Status | Coloured status badge |
| Incorporated | Formatted incorporation date |
| Paid-up capital | Indian currency format |

Combining the name and company number into one column saves horizontal space and keeps related information together.

We will also include:

- Subtle row separators.
- A light hover background.
- A sticky table header when scrolling through long results.
- Highlighted matching words.
- Full company names without unnecessary truncation.
- Right-aligned financial values.

### Section E — Pagination

I recommend **10 companies per page** initially.

With 600 companies, we will have 60 pages before filtering.

Desktop pagination should look like this:

| Showing 1–10 of 600 | Previous | **1** | 2 | 3 | … | 60 | Next |
|---|---|---|---|---|---|---|---|

Mobile pagination can be simpler.

| Previous | Page 1 of 60 | Next |
|---|---|---|

Pagination behaviour:

- Return to page 1 whenever the search or filters change.
- Disable Previous on the first page.
- Disable Next on the last page.
- Hide pagination when all results fit on one page.
- Preserve the selected filters when changing pages.

---

## 4. What information should be visible first?

We should establish a clear visual hierarchy.

| Priority | Information | Presentation |
|---|---|---|
| 1 | Company name | Bold navy text |
| 2 | Company number | Monospace text with Copy button |
| 3 | Company status | Coloured badge |
| 4 | State | Normal text |
| 5 | Former name | Smaller secondary text |
| 6 | Incorporation date | Formatted date |
| 7 | Paid-up capital | Formatted currency |

When a user searches using an old company name, the former name becomes especially important. We should highlight it and explain why the company appeared.

For example:

> **Quillon Agro India Private Limited**  
> U91543WB1991PTC100411 · Copy  
> Matched former name — **Everline Foods Pvt Ltd**  
> Active · West Bengal

### Copy company number functionality

When someone clicks Copy:

1. Copy the complete company number to the clipboard.
2. Change the button text to **Copied ✓**.
3. Restore the Copy label after two seconds.
4. If clipboard access fails, allow the user to select and copy the number manually.

This is particularly useful for CAs and lawyers who may need to paste company numbers into other documents or systems.

---

## 5. Colour palette and design system

I recommend the following colour palette.

| Element | Colour | Hex code |
|---|---|---|
| Primary navy | Dark navy blue | `#102F54` |
| Interactive elements | Professional blue | `#1859A9` |
| Main background | White | `#FFFFFF` |
| Table header | Light blue-grey | `#F2F6FA` |
| Primary text | Dark slate | `#1E293B` |
| Secondary text | Slate grey | `#52647A` |
| Borders | Light grey | `#D8E0EA` |
| Row hover | Subtle blue | `#F5F9FF` |
| Search highlighting | Soft yellow | `#FEF3C7` |

### Status badge colours

| Status | Text colour | Background |
|---|---|---|
| 🟢 Active | `#106440` | `#E4F5EC` |
| 🔴 Strike Off | `#B42318` | `#FEE4E2` |
| 🔵 Amalgamated | `#224E91` | `#EAF1FC` |
| 🟠 Under Liquidation | `#92400E` | `#FEF3C7` |

Every badge will contain readable text so users do not have to rely on colour alone.

### Typography

I recommend **Inter** with a system font fallback.

| Element | Font size | Weight |
|---|---:|---|
| FileSure branding | 24px | Bold |
| Page heading | 28px | Semi-bold |
| Search input | 16px | Regular |
| Company name | 15px | Semi-bold |
| Table heading | 13px | Semi-bold |
| Company details | 14px | Regular |
| Company number | 13px | Monospace |
| Status badge | 12px | Medium |

### General design rules

- Maximum content width of 1200px.
- Consistent spacing using multiples of 8px.
- Border radius of 6–8px.
- White backgrounds and subtle borders.
- Minimal shadows.
- No gradients.
- No decorative illustrations.
- No unnecessary animations.
- Clear keyboard focus indicators.

---

## 6. How to make the design responsive

We will use CSS media queries and flexible layouts.

| Screen size | Device | Layout |
|---|---|---|
| 1024px and above | Desktop and laptop | Full table |
| 768–1023px | Tablet | Compact table where space permits |
| Below 768px | Mobile | Company cards |

These breakpoints are starting points. We will adjust them during testing if the dataset's longer names cause layout problems.

### Desktop

- Search bar and both filters in one row.
- Full company table.
- All important information visible.
- Numbered pagination.

### Tablet

- Search bar occupies the full width.
- Filters appear directly below it.
- Reduced table spacing.
- Switch to cards if columns become difficult to read.

### Mobile

- Full-width search input.
- State and status dropdowns side by side.
- One company card per row.
- Full company numbers with a Copy button.
- Simplified pagination.
- Touch targets of approximately 44px.
- No horizontal page scrolling.

Changing the screen size should preserve the current search, filters and pagination.

---

## 7. What should the initial screen display?

There are two possible approaches.

| Approach | Advantage | Disadvantage |
|---|---|---|
| Empty search screen | Extremely minimal | Users cannot immediately explore the dataset |
| Show all companies | Immediately useful and discoverable | Requires pagination |

**I recommend showing all companies initially.**

When users open the website, they should see:

| Component | Default value |
|---|---|
| Search bar | Empty |
| State | All states |
| Status | All statuses |
| Result count | 600 companies |
| Sorting | Company name A–Z |
| Current page | 1 |
| Results per page | 10 |
| Total pages | 60 |

Once the user starts searching, sorting automatically changes to relevance.

Companies with equal relevance should have a consistent secondary ordering using their names and company numbers.

---

## 8. Loading, empty and error states

A production-quality application should handle unsuccessful situations as carefully as successful searches.

### A. Loading state

While reading the CSV:

> **Loading companies…**  
> Preparing company records for search.

We can display a few static placeholder rows and temporarily disable the filters.

Since the dataset is small, we should avoid introducing artificial loading delays.

### B. No matching companies

When the search query has no relevant matches:

> ### No companies found
>
> We couldn't find any companies matching “XYZ Technologies”.
>
> - Check the spelling.
> - Try a shorter company name.
> - Search using a company number.
>
> **Clear search**

### C. Filters exclude matching companies

When the search itself has results but the selected filters exclude them:

> ### No companies match your filters
>
> We found 7 companies matching “Manthan Logistics” in other states or statuses.
>
> **Clear filters**

This action should preserve the search query.

### D. Spelling mistake detected

When a close match is available:

> Showing possible matches for **“Manthn Logistics”**
>
> Did you mean **Manthan Logistics**?

We should preserve the original search input and give users control over accepting the suggestion.

### E. CSV loading failure

If the application cannot load or parse the dataset:

> ### Unable to load company records
>
> Please check your connection and try again.
>
> **Retry**

A loading failure must never appear as zero search results.

---

# 9. Final project folder structure

I recommend naming the project **filesure-company-search**.

We will keep the project modular and easy to explain during your interview.

| Folder | File | Responsibility |
|---|---|---|
| Root | `index.html` | Main page structure and accessibility |
| `css/` | `style.css` | Colours, typography, navbar, search, table and cards |
| `css/` | `responsive.css` | Mobile and tablet layouts |
| `js/` | `app.js` | Application initialisation, events and shared state |
| `js/` | `data.js` | Load, parse and validate CSV records |
| `js/` | `search.js` | Normalisation, matching and relevance ranking |
| `js/` | `fuzzy.js` | Damerau-Levenshtein algorithm and typo thresholds |
| `js/` | `ui.js` | Render results, pagination, badges and messages |
| `data/` | `companies.csv` | Original dataset |
| `assets/` | `favicon.svg` | Browser tab icon |
| Root | `README.md` | Setup, architecture and design decisions |
| Root | `TESTING.md` | Test cases and actual results |
| Root | `AI_USAGE.md` | AI prompts, verification and improvements |

### How these files work together

```mermaid
flowchart TD
    A["index.html"] --> B["app.js"]
    A --> C["style.css"]
    A --> D["responsive.css"]
    B --> E["data.js"]
    E --> F["companies.csv"]
    B --> G["search.js"]
    G --> H["fuzzy.js"]
    B --> I["ui.js"]
    I --> J["Desktop table"]
    I --> K["Mobile cards"]
    I --> L["Pagination and messages"]
```

### Why separate JavaScript files?

Suppose we want to improve spelling mistake handling later.

We can modify `fuzzy.js` without rewriting the UI or CSV-loading functionality.

Similarly, if we decide to redesign the results table, we can primarily work inside `ui.js` and the CSS files.

This programming principle is called **Separation of Concerns (SoC)**. It is a useful concept to explain during your interview.

---

# 10. Finalised design decisions

| Decision | Selected approach |
|---|---|
| Website style | Professional corporate search interface |
| Primary colour | Navy blue |
| Background | White |
| Font | Inter |
| Desktop results | Table |
| Mobile results | Cards |
| Initial display | All 600 companies |
| Search | Real-time with 200ms debounce |
| Spelling correction | Damerau-Levenshtein |
| Default sorting | Alphabetical |
| Search sorting | Relevance |
| Filters | State and status |
| Pagination | 10 companies per page |
| Data source | CSV |
| Frontend | HTML, CSS and vanilla JavaScript |
| Backend | Not required |
| Database | Not required |

## Interview preparation

**Interviewer: Why did you choose a table for desktop and cards for mobile?**

> The application is designed for professionals who frequently compare companies with similar registered names. A table allows users to compare company numbers, states, incorporation dates and financial information across multiple records efficiently. On smaller screens, displaying all these columns would reduce readability, so I chose a responsive card layout that preserves the same information without horizontal scrolling. Both layouts share the same search and filtering logic.

---

**Step 2 is complete.** We have finalised the proposed UI, responsive behaviour, information hierarchy and project architecture.

**Next step — Step 3: Project setup and HTML structure.** We will create the project folders and build the semantic HTML structure first, explaining each section before moving to CSS and JavaScript.
