# Company Search Analysis · Step 4

[Full transcript](./full-conversation.md) · [Shared conversation](https://chatgpt.com/share/6b351b7e-d150-83ec-ba83-a135491ea87f?ogimg=plain)

## 04 · User

Okay, let's move forward with the CSS design.

I want the website to look like a professional
business intelligence platform that CAs, lawyers
and business owners would actually use.

Let's follow the colour palette and typography
we discussed earlier.

My design preferences are:

- Clean white background with navy blue branding.
- Professional and readable typography.
- Prominent search bar with a search icon.
- Properly aligned state and status dropdowns.
- Consistent spacing and padding.
- Subtle borders and minimal shadows.
- Clean table with a sticky header.
- Colour-coded status badges.
- Clear hover and keyboard focus effects.
- Professional pagination buttons.
- Highlighted matching search text.
- Well-designed loading, error and empty states.
- Clear visual feedback for the copy button.

I don't want the website to look like a generic
AI-generated template. Avoid unnecessary gradients,
oversized headings, excessive animations and
decorative elements.

Please use CSS variables for colours, spacing and
border radius so that I can easily modify the
design later.

Before writing the CSS, review our existing
index.html and make sure all CSS selectors match
the current IDs and classes.

Keep the existing HTML structure wherever possible.
If any HTML changes are necessary, explain why.

Also make sure the CSS respects the hidden
attribute because we will control these elements
using JavaScript later.

For this step, provide the complete style.css file.
We will handle responsive.css separately in the
next step.

Since we haven't implemented CSV loading yet,
provide a temporary preview using a few actual
company records so I can evaluate the design
without hardcoding data into the final application.

Please provide the updated downloadable project
and explain how I can verify the design locally.

Don't implement the JavaScript functionality yet.

---

## 04 · ChatGPT

# Step 4 — Professional Desktop CSS Design

The desktop stylesheet is complete. I've followed our agreed design direction with white backgrounds, navy branding, readable typography and restrained visual styling.

**Your existing `index.html` remains unchanged.** All CSS selectors were checked against its existing IDs and classes.

## 1. Download the updated project

| File | Description |
|---|---|
| **[filesure-company-search.zip](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search.zip)** | Complete updated project with CSS, original CSV, fonts and temporary preview |
| **[style.css](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/css/style.css)** | Complete desktop stylesheet |
| **[FileSure-Desktop-Preview.html](sandbox:/workspace/scratch/fd35bd0d00a9/FileSure-Desktop-Preview.html)** | Standalone design preview with actual company records |

**Open the standalone preview first** to evaluate the design without setting up Live Server.

## 2. Design features implemented

| Feature | Implementation |
|---|---|
| Branding | Navy FileSure wordmark and document icon |
| Typography | Locally bundled Inter font |
| Background | Clean white |
| Search bar | Search icon, clear button and focus ring |
| Dropdowns | Aligned state and status filters |
| Results table | Sticky header and subtle row separators |
| Company numbers | Monospace typography |
| Financial values | Right-aligned with consistent numeric spacing |
| Status badges | Four colour-coded variations |
| Search highlighting | Soft yellow background |
| Pagination | Previous, Next and numbered buttons |
| Copy button | Default, success and failure styles |
| Accessibility | Keyboard focus indicators and skip link |
| Feedback states | Loading, error and no-results designs |

There are no gradients, unnecessary animations or external CSS frameworks.

---

## 3. Temporary design preview

I created a separate `preview.html` inside your project using ten actual records from your uploaded CSV.

The preview demonstrates a search for **Manthan**, which appears in 33 current or former company-name records.

Some of the preview records include:

| Company | State | Status |
|---|---|---|
| Manthan Logistics Private Limited | Telangana | 🟢 Active |
| Manthan Logistics Private Limited | Telangana | 🟢 Active |
| Manthan Logistics Private Limited | Maharashtra | 🔵 Amalgamated |
| Manthan Trading Private Limited | West Bengal | 🔴 Strike Off |
| Manthan Steels India Limited | Karnataka | 🟠 Under Liquidation |

The preview also demonstrates:

- Highlighted matching words.
- Former company names.
- Identical companies with different company numbers.
- Copy success and failure appearances.
- Pagination.
- Loading, error and empty states at the bottom.

The preview is static. Search, filtering, pagination and clipboard operations will be connected during the JavaScript development stage.

**No company records have been added to the main application HTML.**

---

## 4. Updated project structure

The following files are new or updated.

```text
filesure-company-search/
│
├── index.html                 Unchanged
├── preview.html               NEW
│
├── css/
│   ├── style.css              UPDATED
│   └── responsive.css         Empty
│
├── js/
│   ├── app.js                 Empty
│   ├── data.js                Empty
│   ├── search.js              Empty
│   ├── fuzzy.js               Empty
│   └── ui.js                  Empty
│
├── assets/
│   └── fonts/
│       ├── Inter_400Regular.ttf
│       ├── Inter_700Bold.ttf
│       └── OFL.txt
│
├── data/
│   └── companies.csv          Original
│
├── ai-chats/
├── .gitignore
├── README.md
├── TESTING.md
└── AI_USAGE.md
```

I bundled the Inter font locally so it works without an internet connection or external font service.

---

# 5. Understanding the important CSS concepts

## A. CSS variables

The complete stylesheet uses variables defined inside `:root`.

For example:

```css
:root {
  --navy: #102f54;
  --blue: #1859a9;
  --ink: #1e293b;
  --muted: #52647a;
  --surface: #ffffff;
  --line: #d8e0ea;

  --space-2: 0.5rem;
  --space-4: 1rem;
  --space-6: 1.5rem;

  --radius-sm: 4px;
  --radius: 6px;
  --radius-lg: 8px;
}
```

These variables make the design easier to maintain.

For example, changing the primary navy colour requires updating a single variable.

```css
--navy: #102f54;
```

Every component using that variable will automatically receive the new colour.

## B. Preserving the hidden attribute

This is an important rule in our stylesheet.

```css
[hidden] {
  display: none !important;
}
```

Some elements use CSS Grid or Flexbox, which can otherwise override the browser's default hidden behaviour.

This rule ensures JavaScript can reliably control the visibility of:

- Loading messages.
- Error messages.
- Empty results.
- Pagination.
- Former company names.

## C. Sticky table header

```css
.desktop-results thead th {
  position: sticky;
  top: 0;
  z-index: 2;
  background: var(--subtle);
}
```

When users scroll through company records, the column headings remain visible.

This makes it easier to compare incorporation dates, statuses and financial information.

## D. Colour-coded status badges

We will use a `data-status` attribute when JavaScript generates company records.

For example:

```css
.status-badge[data-status="Active"] {
  color: var(--active);
  background: var(--active-bg);
}
```

| Status | Text | Background |
|---|---|---|
| Active | `#106440` | `#E4F5EC` |
| Strike Off | `#B42318` | `#FEE4E2` |
| Amalgamated | `#224E91` | `#EAF1FC` |
| Under Liquidation | `#92400E` | `#FEF3C7` |

The status values are still obtained from the CSV. CSS simply determines their visual appearance.

## E. Search highlighting

```css
mark {
  background: var(--highlight);
  color: inherit;
  border-radius: var(--radius-xs);
}
```

Later, JavaScript will wrap matching words inside the HTML `<mark>` element.

For example, searching for `Manthan` will highlight that word inside each matching company name.

## F. Copy button feedback

The stylesheet supports three appearances.

| State | Appearance |
|---|---|
| Default | Blue Copy button |
| Success | Green Copied button with a checkmark |
| Failure | Red Copy failed button |

During JavaScript development, we will update the button's `data-copy-state` attribute according to the clipboard operation's result.

## G. Keyboard accessibility

```css
:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}
```

Users navigating the application using the Tab key will have a visible indication of the currently focused control.

---

# 6. How to run and verify the design in VS Code

### Option 1 — Use the updated ZIP

1. Download the updated ZIP.
2. Extract it into your development directory.
3. Open the extracted project folder in VS Code.
4. Right-click `preview.html`.
5. Select **Open with Live Server**.

Your browser should open an address similar to:

```text
http://127.0.0.1:5500/preview.html
```

### Option 2 — Update your existing project

If you have already created the project locally, copy these items from the updated ZIP into your existing project:

- `css/style.css`
- `assets/fonts/`
- `preview.html`

You can preserve your existing `index.html` and other files.

### Understand the difference between the two pages

| Page | Purpose |
|---|---|
| `index.html` | Main application with empty dynamic containers |
| `preview.html` | Temporary design testing with sample records |

Use `preview.html` to evaluate the design during this stage.

---

# 7. Design verification checklist

Open the preview on your laptop at 100% browser zoom.

| Test | Expected behaviour |
|---|---|
| Search bar | Prominent with a search icon |
| Dropdowns | Aligned horizontally |
| Table header | Remains visible while scrolling through the table |
| Row hover | Subtle blue background |
| Tab key | Visible keyboard focus |
| Company numbers | Fully readable |
| Status badges | Four distinct colours |
| Company names | Navy and readable |
| Capital amounts | Right-aligned with Indian currency formatting |
| Matching words | Soft yellow highlighting |
| Pagination | Page 1 appears selected |
| Feedback states | Visible at the bottom of the preview |

### Checks I completed

- ✅ Existing HTML selectors matched.
- ✅ Original HTML and all 600 CSV records preserved.
- ✅ All ten preview records verified against the CSV.
- ✅ CSS variables and relative asset paths checked.
- ✅ All four status badge text/background contrast ratios exceed 4.5:1.
- ✅ JavaScript files remain empty.
- ✅ Responsive stylesheet remains empty.
- ✅ ZIP integrity verified.

The browser environment couldn't connect to the local preview server, so I couldn't visually verify the rendered page or sticky scrolling behaviour directly. The standalone preview is included for that visual review.

---

## 8. Interview preparation

**Q. Why did you use CSS variables?**

CSS variables centralise colours, spacing and border radius values, making the design consistent and easier to maintain.

**Q. Why did you create a separate preview page?**

I wanted to evaluate the interface using realistic company records before implementing the data-loading logic. Keeping the preview separate prevents temporary records from entering the main application.

**Q. Why did you use CSS Grid and Flexbox?**

I used Grid for aligning the search bar, filters and results layout. Flexbox handles smaller components such as company numbers, copy buttons and pagination controls.

---

## Project progress

| Step | Task | Status |
|---|---|---|
| 1 | Dataset analysis | ✅ Completed |
| 2 | UI and architecture planning | ✅ Completed |
| 3 | HTML structure | ✅ Completed |
| 4 | Desktop CSS design | ✅ Implemented |
| 5 | Responsive CSS | Next |
| 6 | CSV loading and parsing | Pending |
| 7 | Search and filtering | Pending |
| 8 | Fuzzy search and ranking | Pending |
| 9 | Pagination and clipboard functionality | Pending |
| 10 | Testing, documentation and deployment | Pending |

**Next step — Step 5: Responsive CSS.** We will implement mobile company cards, tablet layouts, touch-friendly controls and responsive pagination while preserving the desktop design.
