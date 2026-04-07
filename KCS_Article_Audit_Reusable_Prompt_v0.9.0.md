# KCS Article Audit — Reusable Prompt (v0.9.0)

Use this prompt when extending or maintaining the **KCS Article Audit** Chrome extension for Autodesk Salesforce Knowledge articles.

## Product and scope

- Product name: **KCS Article Audit**
- Platform: **Chrome Extension (Manifest V3)**
- Target site: Autodesk Salesforce Knowledge article record pages under:
  - `https://autodesk.lightning.force.com/lightning/r/Knowledge__kav/`
- Main behavior:
  - user clicks the extension icon
  - content script runs on the current article page
  - a floating audit panel appears inside the page
  - rules are evaluated against the current article content
  - clicking a rule highlights the relevant field, section, heading, link, or exact text

## Package structure

Keep this structure:

```text
KCS_Article_Audit/
├── manifest.json
├── contentScript.js
├── background.js
├── product_names.txt
├── README.md
├── KCS_Article_Audit_Reusable_Prompt_v0.9.0.md
└── icons/
    ├── icon16.png
    ├── icon32.png
    ├── icon48.png
    └── icon128.png
```

## Packaging rule

- Provide downloadable files only as **ZIP archives**.

## Versioning rule

- Keep the version consistent across all relevant files.
- When creating a new version, update at least:
  - `manifest.json`
  - `background.js`
  - `contentScript.js` panel header text
  - `README.md`
  - reusable prompt filename and heading, when appropriate

## README maintenance rule

- Update the `README.md` **after** implementing the new rules for the phase, not before.

## Panel behavior

The panel should:

- be fixed on the right side of the page
- use `max-height: 80vh`
- use internal vertical scrolling when content grows
- include **Refresh** and **Close** controls
- clear previous highlights when selecting a different rule
- support repeated runs from the extension button
- show a summary section near the top

## Summary filter behavior

The summary shows two buttons:

- **Passed**
- **Warnings**

Required behavior:

- **Passed** toggles between:
  - all rules
  - passed rules only
- **Warnings** toggles between:
  - all rules
  - non-passing rules only
- only one filter can be active at a time
- clicking the active filter again returns to **all rules**
- refresh resets the filter to **all rules**

## Highlighting rules

- Clicking a rule should highlight the relevant target in the page.
- Inline text highlighting is allowed when it improves clarity.
- Positive inline highlights use **green**.
- Warning inline highlights use **yellow**.
- Reuse shared highlight helpers where possible instead of inventing separate visual systems.
- If a rule is selected and it passes but there is nothing useful to highlight, avoid noisy full-section highlighting.

## Product name matching

- Allowed product names are loaded from `product_names.txt`.
- Matching is currently:
  - **case-sensitive**
  - **substring-based**
- Do not claim whole-word matching unless the code is explicitly changed to implement it.

## Current rule order (v0.9.0)

1. **Title should include the product name**
2. **Issue includes the Product Name**
3. **Users reported that**
4. **Images should have ALT text**
5. **Environment - No obsolete note about Product Support Lifecycle**
6. **Check for ACC - Forma rebranding**
7. **External publication status**
8. **Header H3 not to be used inside the article body**
9. **All links should open in a new tab**

## Rule definitions and expectations

### 1. Title should include the product name
- Scope: **Information → Title**
- Pass when at least one allowed product name is found.
- Clicking the rule highlights the Title field.
- If matched, highlight the matched product name inline.
- Do not duplicate the full Title text in the panel.

### 2. Issue includes the Product Name
- Scope: **Information → Issue**
- Pass when at least one allowed product name is found.
- Clicking the rule highlights the Issue field.
- If matched, highlight the matched product name inline.
- Do not duplicate the full Issue text in the panel.

### 3. Users reported that
- Scope:
  - **Internal Information → Internal Comments**
  - **Information → Issue**
- Logic:
  - if no Jira reference is found in Internal Comments, pass
  - if a Jira reference is found, Issue must start with `Users reported that`
- Clicking the rule highlights the Issue field.
- If correct, highlight `Users reported that` inline in green.

### 4. Images should have ALT text
- Scope: images inside article content in the **Information** section
- Each image is checked for:
  - ALT text present
  - product name match
  - ALT not ending with an image extension
- Diagnostics may mention:
  - missing ALT
  - no product name match
  - ends with file extension

### 5. Environment - No obsolete note about Product Support Lifecycle
- Scope: **Information → Environment**
- Trigger on this exact text:
  - `This article applies to the operating systems listed. If your operating system is not shown, it may be because it is not supported or because support information is not yet available. For details on operating systems no longer supported by the vendor, see Product Support Lifecycle.`
- If found, show this warning:
  - `This note is obsolete and it should be removed`
- The last phrase, `Product Support Lifecycle`, may be a link. This is expected and does not prevent matching.
- Clicking the rule highlights the Environment field and the exact obsolete note inline in yellow.

### 6. Check for ACC - Forma rebranding
- Scope: **Information** section
- Search exact, case-sensitive matches for:
  - `ACC`
  - `Autodesk Construction Cloud`
  - `ACC Docs`
- If matches are found, show:
  - `Double check for Forma rebranding`
- Clicking the rule highlights the relevant section(s).
- Matching warning terms are highlighted inline in yellow.
- Clicking an individual match in the panel highlights that exact match.

### 7. External publication status
- Scope: **Internal Information**
- Fields used:
  - `Validation Status`
  - `Public URL`
- Expected logic:
  - `Not Validated` + no Public URL → pass
  - `Not Validated` + Public URL → warning
  - `Validated` + Public URL → pass
  - `Validated` + no Public URL → warning

### 8. Header H3 not to be used inside the article body
- Scope: **Information** section, including article body sub-sections
- Warn if visible `h3` elements exist inside the article body.
- List offending headings in the panel.
- Clicking the rule highlights those headings.
- If no H3 is found, do not highlight the entire article body.

### 9. All links should open in a new tab
- Scope: **Information** and **Internal Information**
- Requirement: all checked links must open in a new tab using `target="_blank"`
- Excluded fields:
  - `Public URL`
  - `Edit with Acrolinx (Lightning)`
- If the rule passes, panel details should show only the **visible link text**.
- If at least one link fails, show exactly:
  - `Do you really want to let the link open in the same window? It is annoying`
- Clicking the rule highlights the offending link or links.
- This rule must remain **last** in the rule order unless a new decision explicitly changes it.

## Implementation style guidance

- Prefer adding small reusable helpers instead of duplicating DOM traversal or highlight logic.
- When rule details are shown in the panel, keep them concise and actionable.
- For links, prefer visible text over verbose URL-heavy diagnostics unless a later decision changes that.
- Preserve existing user-facing wording exactly when the project has explicitly approved it.

## Release checklist

Before packaging a new release:

1. update version across package files
2. verify rule order
3. verify summary button behavior
4. verify README reflects the real current implementation
5. include the reusable prompt updated for the new decisions
6. package the deliverable as a ZIP archive
