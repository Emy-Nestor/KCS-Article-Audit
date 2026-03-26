# KCS Article Audit

![Version](https://img.shields.io/badge/version-0.8.0-blue)
![Platform](https://img.shields.io/badge/platform-Chrome%20Extension-green)
![Status](https://img.shields.io/badge/status-active-success)

Chrome extension that audits **Autodesk Salesforce Knowledge articles** for **KCS compliance**.

The extension scans the currently open Salesforce Knowledge article, opens a floating audit panel inside the page, and highlights potential issues directly in the article content.

---

## Overview

KCS Article Audit helps Knowledge authors review article structure, wording, and publishing checks faster and more consistently.

When the extension runs, it opens a floating panel on the right side of the page and evaluates the current article against the implemented audit rules. Clicking a rule highlights the relevant field or section in the article and scrolls it into view. Some rules also highlight the exact matching text inline. The current implementation targets Autodesk Salesforce Knowledge article record pages under `Knowledge__kav`.

---

## Current Version

**v0.8.0**

Current package metadata and panel header are aligned to version **0.8.0**.

---

## What the Extension Does

- Runs on Autodesk Salesforce Knowledge article pages only
- Injects a floating audit panel directly into the page
- Supports repeated use from the extension button
- Re-runs the scan with the panel refresh button
- Highlights the related field, section, or text when a rule is selected
- Clears previous highlights when switching rules
- Shows a visual summary at the top of the panel with **Passed** and **Warnings** badges
- Keeps the panel fixed on the right side with a maximum height and internal vertical scroll

---

## Features

### In-page audit panel

- Floating panel injected into the Salesforce page
- Header shows **KCS Article Audit v0.8.0**
- Includes **Refresh** and **Close** controls
- Panel stays fixed on the right side of the window
- Uses `max-height: 80vh` with internal scrolling for longer rule sets

### Visual summary

The panel header area includes compact summary badges:

- **Passed** badge in green
- **Warnings** badge in amber

### Interactive highlighting

- Clicking a rule highlights the related field or section
- Matching inline text can be highlighted for specific rules
- Positive inline matches use **green**
- Warning inline matches use **yellow**
- Highlights are cleared when selecting a different rule

### Product-driven validation

Allowed product names are loaded from `product_names.txt`.

Rules using product names rely on matching that is:

- **case-sensitive**
- **whole-word**, as defined in the reusable prompt and current behavior expectations

The latest uploaded product list includes products such as `Revit`, `Advance Steel`, `Autodesk Forma`, `Inventor`, and `Robot Structural Analysis`.

### Salesforce article targeting

The extension is restricted to the Autodesk Salesforce domain and is intended to run on Knowledge article URLs under:

`https://autodesk.lightning.force.com/lightning/r/Knowledge__kav/`

---

## Rule Set (v0.8.0)

The current audit includes **7 rules** in this order.

### 1. Title should include the product name

**Scope:** Information → Title

Checks whether the Title contains at least one allowed product name.

Behavior:
- Clicking the rule highlights the actual Title field
- If a product name is found, the matching product name is highlighted inline
- The full Title is not duplicated in the panel

### 2. Issue includes the Product Name

**Scope:** Information → Issue

Checks whether the Issue field contains at least one allowed product name.

Behavior:
- Clicking the rule highlights the Issue field
- If a product name is found, the matching product name is highlighted inline
- The full Issue content is not duplicated in the panel

### 3. Users reported that

**Scope:**
- Internal Information → Internal Comments
- Information → Issue

Logic:
- If no Jira reference is found in Internal Comments, the rule passes
- If a Jira reference is found, the Issue must start with `Users reported that`

Behavior:
- Clicking the rule highlights the Issue field
- If correct, `Users reported that` is highlighted inline in green

### 4. Images should have ALT text

**Scope:** Images inside the article content in the Information section

Each image is checked for:
- presence of ALT text
- product name match
- ALT text not ending with an image file extension

Diagnostics may include:
- missing ALT
- no product name match
- ends with file extension

### 5. Check for ACC - Forma rebranding

**Scope:** Information section

Searches exact, case-sensitive matches for:
- `ACC`
- `Autodesk Construction Cloud`
- `ACC Docs`

Behavior:
- Clicking the rule highlights the relevant matched section or sections
- Scrolls to the first matched section
- Matching terms are highlighted inline in **yellow** as a warning
- Clicking an individual match in the panel also highlights the exact matched text

Message when matches are found:
- `Double check for Forma rebranding`

### 6. External publication status

**Scope:** Internal Information

Fields used:
- Validation Status
- Public URL

Checks whether the article's validation status and external publication state are consistent.

Examples:
- **Not Validated** with no Public URL → pass
- **Not Validated** with Public URL → warning
- **Validated** with Public URL → pass
- **Validated** with no Public URL → warning

### 7. Header H3 not to be used inside the article body

**Scope:** Information section, including sub-sections of the article body

Checks whether any visible `h3` elements are used inside the article body.

Behavior:
- Offending H3 headings are listed in the panel
- Clicking the rule highlights those headings
- If no H3 is found, selecting the rule does not highlight the whole article or section

---

## Panel Behavior

Current panel behavior includes:

- opens when the extension icon is clicked
- runs the audit automatically
- shows the current version in the header
- keeps summary visible near the top of the panel
- supports refresh without reloading the extension
- clears previous highlights when switching rules
- uses internal scrolling for long result sets

---

## Installation

### Install locally in Chrome

1. Download or extract the extension package.
2. Open Chrome and go to:

```text
chrome://extensions
```

3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the extension folder.

The extension should then appear in the Chrome toolbar. The manifest is configured for Chrome Extension Manifest V3.

---

## Usage

1. Open an Autodesk Salesforce Knowledge article.
2. Click the **KCS Article Audit** extension icon.
3. The panel opens and runs the audit automatically.
4. Review the **Passed** and **Warnings** badges.
5. Click any rule to highlight the related field or section.
6. Use **Refresh** if the article content changed and you want to re-run the checks.

If the current page is not a valid Knowledge article URL, the panel shows a message and does not run the rule set.

---

## Project Structure

```text
KCS_Article_Audit/
├── manifest.json
├── contentScript.js
├── background.js
├── product_names.txt
├── README.md
└── icons/
    ├── icon16.png
    ├── icon32.png
    ├── icon48.png
    └── icon128.png
```

The package uses a dedicated `icons/` folder, and the manifest references icons from that folder.

---

## Technical Notes

- Built as a **Manifest V3** Chrome extension
- Uses a background service worker and an injected content script
- Targets `https://autodesk.lightning.force.com/*`
- Exposes `product_names.txt` as a web-accessible resource for product loading
- Designed to work within Salesforce's SPA-style navigation model

---

## Changelog

### v0.8.0

Included in the current implementation:

- added visual **Passed / Warnings** summary badges at the top of the panel
- added **Check for ACC - Forma rebranding** rule
- added **Header H3 not to be used inside the article body** rule
- aligned ACC warning behavior with section highlighting, scrolling, and yellow inline warning highlights
- moved ACC rule after **Images should have ALT text**
- moved H3 rule to the last position
- added panel `max-height: 80vh` with internal vertical scrolling
- preserved dedicated `icons/` package structure

---

## License

Internal Autodesk tooling — not intended for public distribution.
