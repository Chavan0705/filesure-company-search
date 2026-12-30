# Company Search Analysis · Step 3

[Full transcript](./full-conversation.md) · [Shared conversation](https://chatgpt.com/share/6b351b7e-d150-83ec-ba83-a135491ea87f?ogimg=plain)

## 03 · User

Okay, I like the idea of using a table for desktop and cards for mobile. Let's go with that approach.

Now let's start the actual development.

I am using VS Code on Windows 11. First, guide me through creating the project folder structure and setting up the project locally using Live Server. Then provide the complete index.html file based on the UI we finalised in the previous step.

Please include:

- FileSure branding and sample-data indicator
- Search bar with a clear button
- State and status dropdowns
- Result count and reset button
- Desktop results table
- Mobile company cards container
- Pagination controls
- Loading, error and no-results sections
- Copy company number functionality placeholders

One thing I want to make sure of is that we don't hardcode any company records, states, statuses or result counts in HTML. These should come dynamically from the CSV when we implement JavaScript.

Also use semantic HTML, proper labels, accessible buttons and meaningful IDs and class names.

Keep the HTML structure clean so that we can easily modify the design later without affecting the search logic.

Use relative file paths because I am planning to deploy this project on GitHub Pages.

Also include an ai-chats folder in our project
structure for the original exported conversations as required by FileSure.

For now, only provide the project setup and complete HTML code. We will implement CSS and JavaScript separately.

Explain the important sections briefly and tell me how to verify that everything is set up correctly before moving to the next step.

---

## 03 · ChatGPT

# Step 3 — Project Setup and HTML Development

We will now start developing the FileSure Company Search application using VS Code on Windows 11.

I have prepared the complete starter project with your original CSV, HTML structure and empty files for future development.

### Download project files

- **[filesure-company-search.zip](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search.zip)** — Complete starter project with folder structure and dataset.
- **[index.html](sandbox:/workspace/scratch/fd35bd0d00a9/filesure-company-search/index.html)** — Complete standalone HTML source code.

The HTML has been checked for unique IDs, accessible labels, relative paths and hardcoded company data. CSS and JavaScript files are intentionally empty for now.

---

# 1. Create the project folder

You can either extract the downloaded ZIP or create the project manually to understand the structure.

### Step 1 — Create a folder

1. Open File Explorer.
2. Navigate to your `D:` drive or preferred development directory.
3. Create a folder named `filesure-company-search`.

For example:

```text
D:\Code\filesure-company-search
```

### Step 2 — Open the folder in VS Code

1. Open VS Code.
2. Click **File → Open Folder**.
3. Select `filesure-company-search`.
4. Click **Select Folder**.

### Step 3 — Create the folder structure

Use the New Folder and New File buttons in the VS Code Explorer.

Your final project structure should look like this:

```text
filesure-company-search/
│
├── index.html
│
├── css/
│   ├── style.css
│   └── responsive.css
│
├── js/
│   ├── app.js
│   ├── data.js
│   ├── search.js
│   ├── fuzzy.js
│   └── ui.js
│
├── data/
│   └── companies.csv
│
├── assets/
│   └── .gitkeep
│
├── ai-chats/
│   └── .gitkeep
│
├── .gitignore
├── README.md
├── TESTING.md
└── AI_USAGE.md
```

### File responsibilities

| File | Responsibility |
|---|---|
| `index.html` | Website structure |
| `style.css` | Main website design |
| `responsive.css` | Mobile and tablet design |
| `app.js` | Application control and event handling |
| `data.js` | CSV loading and parsing |
| `search.js` | Search, filtering and ranking |
| `fuzzy.js` | Damerau-Levenshtein algorithm |
| `ui.js` | Displaying results and managing pagination |
| `companies.csv` | Original company dataset |
| `assets/` | Icons and other visual assets |
| `ai-chats/` | Original exported AI conversations |
| `README.md` | Project documentation |
| `TESTING.md` | Test cases and testing results |
| `AI_USAGE.md` | Explanation of AI usage and verification |
| `.gitignore` | Controls which local files Git excludes |

### Important — AI conversations

Since FileSure evaluates how you use AI, preserve the original exported conversations covering:

- Requirement analysis.
- Architecture decisions.
- UI planning.
- HTML development.
- CSS development.
- Search algorithm development.
- Debugging and testing.

The `ai-chats` folder is included in the ZIP. The `.gitkeep` file allows Git to track the empty folder.

I have also configured `.gitignore` to exclude actual conversation exports from accidental public uploads. Keep the original exports in your submission package according to FileSure's instructions.

---

# 2. Add the CSV dataset

Copy your original dataset into:

```text
filesure-company-search/data/companies.csv
```

Make sure the filename is exactly:

```text
companies.csv
```

Avoid filenames such as:

- `companies(1).csv`
- `Companies.csv`
- `companies.csv.csv`

The downloaded starter ZIP already contains your original dataset with the correct filename.

We will access it later using this relative path:

```text
./data/companies.csv
```

Relative paths are particularly useful because GitHub Pages project websites typically run under a repository-specific URL. ([docs.github.com](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages?utm_source=chatgpt.com))

---

# 3. Install Live Server in VS Code

### Step 1 — Install the extension

1. Open VS Code.
2. Press **Ctrl + Shift + X**.
3. Search for **Live Server**.
4. Select the extension by **Ritwick Dey**.
5. Click **Install**.

[Live Server — Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)

### Step 2 — Start Live Server

After adding the HTML code below:

1. Save `index.html` using **Ctrl + S**.
2. Right-click `index.html` in VS Code Explorer.
3. Select **Open with Live Server**.

Alternatively, click **Go Live** in the bottom status bar. The extension launches a local development server and automatically reloads the browser when you save changes. ([marketplace.visualstudio.com](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer&utm_source=chatgpt.com))

Your browser should open an address similar to:

```text
http://127.0.0.1:5500/index.html
```

The port may differ depending on your configuration.

### Why are we using Live Server?

- It provides a local HTTP server.
- It allows us to load the CSV using the Fetch API later.
- It supports JavaScript modules.
- It automatically refreshes the browser when files change.
- It provides an environment similar to static website hosting.

We don't need Node.js, npm, MySQL or a Java backend for this project.

---

# 4. Complete `index.html` code

Open `index.html` and add the following code. If you downloaded the ZIP, this code is already present.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Company search | FileSure</title>

  <link rel="stylesheet" href="./css/style.css">
  <link rel="stylesheet" href="./css/responsive.css">

  <script type="module" src="./js/app.js"></script>
</head>

<body>

  <a class="skip-link" href="#main-content">
    Skip to company search
  </a>

  <header class="site-header">
    <a class="brand" href="./">FileSure</a>
    <span class="sample-label">Sample data</span>
  </header>

  <main id="main-content" data-csv-url="./data/companies.csv">

    <h1>Company search</h1>

    <form id="search-form" role="search"
          aria-label="Find companies">

      <div class="search-field">

        <label for="company-search">
          Company name, former name or company number
        </label>

        <div class="search-input-group">

          <input
            type="search"
            id="company-search"
            name="q"
            placeholder="Search companies"
            autocomplete="off"
            spellcheck="false"
          >

          <button
            type="button"
            id="clear-search"
            aria-label="Clear search"
            disabled
          >
            Clear
          </button>

        </div>
      </div>

      <div class="filters">

        <label for="state-filter">State</label>

        <select id="state-filter" name="state" disabled>
          <option value="">All states</option>
        </select>

        <label for="status-filter">Status</label>

        <select id="status-filter" name="status" disabled>
          <option value="">All statuses</option>
        </select>

      </div>

      <!-- Enable after the CSV loads. Enter submits this form. -->

      <button type="submit" id="submit-search" disabled>
        Search
      </button>

    </form>

    <section id="results" aria-labelledby="results-heading">

      <h2 id="results-heading">Search results</h2>

      <div class="results-toolbar">

        <output
          id="result-count"
          form="search-form"
          aria-live="polite"
        ></output>

        <button
          type="reset"
          form="search-form"
          id="reset-all"
        >
          Reset all
        </button>

      </div>

      <p id="loading-state" role="status" hidden>
        Loading companies…
      </p>

      <div id="error-state" role="alert" hidden>

        <p>
          Could not load company records.
          Check your connection and try again.
        </p>

        <button type="button" id="retry-load">
          Retry
        </button>

      </div>

      <section
        id="empty-state"
        aria-labelledby="empty-heading"
        hidden
      >

        <h3 id="empty-heading">No matching companies</h3>

        <p id="empty-message">
          Check the spelling, try a shorter name
          or use a company number.
        </p>

        <button type="button" id="clear-filters" hidden>
          Clear filters
        </button>

        <button type="reset" form="search-form">
          Reset search and filters
        </button>

      </section>

      <div id="results-content">

        <table
          class="desktop-results"
          aria-labelledby="results-heading"
        >

          <thead>
            <tr>
              <th scope="col">Company and number</th>
              <th scope="col">State</th>
              <th scope="col">Status</th>
              <th scope="col">Incorporated</th>
              <th scope="col">Paid-up capital (INR)</th>
            </tr>
          </thead>

          <tbody id="company-rows"></tbody>

        </table>

        <ul
          id="company-cards"
          class="mobile-results"
          aria-label="Companies"
        ></ul>

      </div>

      <nav
        id="pagination"
        aria-label="Results pages"
        hidden
      >

        <button
          type="button"
          id="previous-page"
          disabled
        >
          Previous
        </button>

        <span id="page-numbers"></span>

        <span id="page-summary"></span>

        <button
          type="button"
          id="next-page"
          disabled
        >
          Next
        </button>

      </nav>

      <p id="copy-feedback" role="status"></p>

    </section>

    <noscript>
      Enable JavaScript to load and search company records.
    </noscript>

  </main>

  <!-- Clone these templates for each company on the current page. -->

  <template id="company-row-template">

    <tr>

      <th scope="row">

        <span class="company-name"></span>

        <div class="company-identity">

          <span class="company-number"></span>

          <button
            type="button"
            class="copy-number"
            aria-label="Copy company number"
          >
            Copy
          </button>

        </div>

        <small class="former-name" hidden>
          Formerly <span class="old-name"></span>
        </small>

      </th>

      <td class="company-state"></td>

      <td>
        <span class="status-badge"></span>
      </td>

      <td>
        <time class="incorporated"></time>
      </td>

      <td class="paid-up-capital"></td>

    </tr>

  </template>

  <template id="company-card-template">

    <li class="company-card">

      <article>

        <h3 class="company-name"></h3>

        <div class="company-identity">

          <span class="company-number"></span>

          <button
            type="button"
            class="copy-number"
            aria-label="Copy company number"
          >
            Copy
          </button>

        </div>

        <p class="former-name" hidden>
          Formerly <span class="old-name"></span>
        </p>

        <dl>

          <dt>State</dt>
          <dd class="company-state"></dd>

          <dt>Status</dt>
          <dd>
            <span class="status-badge"></span>
          </dd>

          <dt>Incorporated</dt>
          <dd>
            <time class="incorporated"></time>
          </dd>

          <dt>Paid-up capital (INR)</dt>
          <dd class="paid-up-capital"></dd>

        </dl>

      </article>

    </li>

  </template>

</body>
</html>
```

---

# 5. Understanding the important HTML sections

## A. Semantic HTML

We are using meaningful HTML elements throughout the application.

| Element | Purpose |
|---|---|
| `<header>` | Website branding |
| `<main>` | Main application content |
| `<form>` | Search input and filters |
| `<section>` | Groups related content |
| `<table>` | Desktop company records |
| `<article>` | Individual mobile company card |
| `<nav>` | Pagination navigation |
| `<template>` | Reusable company structures |
| `<output>` | Dynamic result count |
| `<time>` | Incorporation date |

This improves code readability, accessibility and maintainability.

## B. Dynamic dropdowns

Consider the state dropdown.

```html
<select id="state-filter" name="state" disabled>
  <option value="">All states</option>
</select>
```

We have only included the default option.

Later, JavaScript will:

1. Read the CSV.
2. Extract all state values.
3. Remove duplicates using a Set.
4. Sort them alphabetically.
5. Populate the dropdown.
6. Enable the dropdown.

The same process will apply to company statuses.

**No actual state or status values are hardcoded.**

## C. Dynamic result count

```html
<output
  id="result-count"
  form="search-form"
  aria-live="polite"
></output>
```

This element is currently empty.

JavaScript will calculate the number of matching companies and display the result count.

The `aria-live="polite"` attribute helps screen readers announce updated results.

## D. Desktop table

```html
<tbody id="company-rows"></tbody>
```

The table body is empty because all company records will come from the CSV.

JavaScript will insert the matching company rows dynamically.

## E. Mobile company cards

```html
<ul
  id="company-cards"
  class="mobile-results"
  aria-label="Companies"
></ul>
```

This is the container for mobile search results.

CSS will determine whether the table or cards are visible based on screen size.

## F. HTML templates

This is an important concept for your interview.

```html
<template id="company-row-template">
```

A `<template>` stores reusable HTML content that remains invisible until JavaScript creates a copy.

We have created two templates.

| Template | Purpose |
|---|---|
| `company-row-template` | Desktop results |
| `company-card-template` | Mobile results |

Later, JavaScript will follow this flow.

```mermaid
flowchart TD
    A["Read CSV"] --> B["Create company objects"]
    B --> C["Search and filter"]
    C --> D["Select current page"]
    D --> E["Clone desktop row template"]
    D --> F["Clone mobile card template"]
    E --> G["Populate company details"]
    F --> G
    G --> H["Display responsive results"]
```

This keeps our HTML structure separate from the search algorithm.

## G. Copy company number placeholder

```html
<button
  type="button"
  class="copy-number"
  aria-label="Copy company number"
>
  Copy
</button>
```

Every dynamically generated company will have its own Copy button.

We will use a class because multiple companies can have the same type of button.

An ID must remain unique across the page.

## H. Loading, error and no-results states

We are using the `hidden` attribute.

```html
<p id="loading-state" role="status" hidden>
  Loading companies…
</p>
```

Later, JavaScript will control which section appears.

| Situation | Visible section |
|---|---|
| CSV loading | `loading-state` |
| CSV successfully loaded | `results-content` |
| CSV loading failed | `error-state` |
| No matching companies | `empty-state` |
| Multiple result pages | `pagination` |

This prevents incorrect messages from appearing before the application has loaded.

---

# 6. Why we are using JavaScript modules

Inside the HTML head, you will notice:

```html
<script type="module" src="./js/app.js"></script>
```

We have linked only `app.js`.

Later, `app.js` will import the required functions from our other JavaScript files.

```mermaid
flowchart TD
    A["index.html"] --> B["app.js"]
    B --> C["data.js"]
    B --> D["search.js"]
    B --> E["ui.js"]
    D --> F["fuzzy.js"]
    C --> G["companies.csv"]
```

This approach provides:

- Better code organisation.
- Reusable functions.
- Easier debugging.
- Fewer global variables.
- Clear separation of responsibilities.

We will implement these modules in later steps.

---

# 7. Verify your project setup

After saving the HTML and starting Live Server, the website will appear plain because we haven't implemented CSS yet.

### What you should see

- FileSure branding.
- Sample data indicator.
- Company search heading.
- Search input.
- Clear button.
- State dropdown.
- Status dropdown.
- Search button.
- Reset all button.
- Search results heading.
- Table column headings.

### What you should not see yet

- Company records.
- Actual state options.
- Actual status options.
- Result counts.
- Pagination controls.
- Loading messages.
- Company cards.
- Coloured status badges.

The dropdowns, Search button and Clear button are intentionally disabled until we implement JavaScript.

### Check the browser console

1. Open the website using Live Server.
2. Press **F12**.
3. Select **Console**.
4. Check for errors.
5. Open the **Network** tab.
6. Refresh using **Ctrl + R**.

Verify these files load successfully.

| File | Expected HTTP status |
|---|---|
| `index.html` | 200 |
| `style.css` | 200 |
| `responsive.css` | 200 |
| `app.js` | 200 |

You can also manually open the following URL, adjusting the port if required:

```text
http://127.0.0.1:5500/data/companies.csv
```

The CSV should open or download successfully.

It will not appear automatically in the Network tab until we implement the CSV-loading JavaScript.

### My verification results

I tested the extracted starter project using a local HTTP server.

| Validation | Result |
|---|---|
| Original CSV preserved | ✅ Passed |
| All 600 company records preserved | ✅ Passed |
| Relative file paths | ✅ Passed |
| HTML tag nesting and closing | ✅ Passed |
| 29 unique HTML IDs | ✅ Passed |
| Form label references | ✅ Passed |
| Desktop and mobile templates | ✅ Passed |
| No hardcoded company records | ✅ Passed |
| No hardcoded state or status options | ✅ Passed |
| No hardcoded result counts | ✅ Passed |

I haven't tested it directly on your Windows 11 installation. The local server checks confirm that the supplied project structure and relative paths work.

---

# 8. Interview preparation

**Q1. Why did you use HTML templates?**

HTML templates allow me to define reusable structures for company rows and mobile cards. JavaScript can clone these templates and populate them dynamically using CSV records.

**Q2. Why didn't you hardcode dropdown options?**

I want the application to adapt automatically when the dataset changes. State and status options will be extracted dynamically from the CSV.

**Q3. Why did you use relative paths?**

Relative paths make the project portable across local development environments and static hosting platforms such as GitHub Pages.

**Q4. What is the difference between an ID and a class?**

An ID uniquely identifies an element, while a class can be shared by multiple elements for styling or common functionality.

---

## Project progress

| Step | Task | Status |
|---|---|---|
| 1 | Dataset and requirement analysis | ✅ Completed |
| 2 | UI and architecture planning | ✅ Completed |
| 3 | Project setup and HTML | ✅ Completed |
| 4 | Professional CSS design | Next |
| 5 | Responsive CSS | Pending |
| 6 | CSV loading and parsing | Pending |
| 7 | Search and filtering | Pending |
| 8 | Damerau-Levenshtein and ranking | Pending |
| 9 | Pagination and copy functionality | Pending |
| 10 | Testing, documentation and deployment | Pending |

**Next step — Step 4: Professional CSS design.** We will implement the clean white and navy-blue interface, typography, search bar, dropdowns, table styling, buttons and status badges while keeping the HTML structure intact.
