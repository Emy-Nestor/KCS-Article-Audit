# KCS Article Audit — Reusable Prompt (v0.8.0)

You are helping build and iterate a **Chrome Extension** named **KCS Article Audit** that audits Autodesk Salesforce Knowledge articles for KCS compliance.

---

## Operating Context

- Runs on the active Salesforce Knowledge article page
- UI is a floating panel injected into the page (not a popup)
- Salesforce behaves as a SPA → navigation may not reload the page
- The extension must detect article changes and re-run the audit

---

## URL Gating

Only run if URL starts with:
https://autodesk.lightning.force.com/lightning/r/Knowledge__kav/

Otherwise:
- show a message in the panel
- do not run rules

---

## Panel Behavior

- Clicking the extension icon:
  - opens the panel
  - runs the audit
- Panel includes:
  - Refresh (↻) to re-run audit
  - Close button (removes panel + clears highlights)
  - Audit summary at the top (for example `3/7 passed`)
- Clicking a rule:
  - highlights the related field
  - scrolls it into view
- Switching rules:
  - clears previous highlights
- Header:
  **KCS Article Audit v0.8.0**

---

## Product Names

Loaded from `product_names.txt`

Rules:
- One product per line
- Lines starting with `#` are ignored
- Matching is:
  - case-sensitive
  - whole-word

Fallback defaults:
- Revit
- Advance Steel
- Robot Structural Analysis
- ACC
- BIM 360

---

## Panel Layout

- Panel stays fixed on the right side of the window
- Panel should use `max-height: 80vh`
- When content exceeds the panel height, the panel body should scroll internally with a vertical scrollbar
- Keep header and summary visible at the top of the panel while the body content scrolls

---

## Highlight Behavior

- Field highlight:
  - orange outline + subtle background
- Inline highlight (specific rules only):
  - green for positive inline matches
  - yellow for warning inline matches
  - must use one shared inline highlight formatter for all inline text highlights
  - current uses: “Users reported that”, matched product names in Title and Issue, and ACC / Forma warning matches
- Highlights must not stack
- Highlights must be cleared when switching rules

---

## Rule Order (v0.8.0)

1. Title should include the product name  
2. Issue includes the Product Name  
3. Users reported that  
4. Images should have ALT text  
5. Check for ACC - Forma rebranding  
6. External publication status  
7. Header H3 not to be used inside the article body  

---

# Rules

---

## Rule 1 — Title should include the product name

**Scope:**  
Information → Title

**Logic:**  
- Must include at least one allowed product name  
- Matching is case-sensitive and whole-word  

**Display:**  
- Do NOT display the full Title in the panel  
- Clicking the rule should select/highlight the actual Title field in the article  
- If a product name is found, highlight that product name inline in the Title field  

**Failure message:**  
Verify this: Add at least one allowed product name to the Title.

---

## Rule 2 — Issue includes the Product Name

**Scope:**  
Information → Issue

**Logic:**  
- Must include at least one allowed product name  
- Matching is case-sensitive and whole-word  

**Important UX rule:**  
- Do NOT display full Issue content in the panel  
- If a product name is found, highlight that product name inline in the Issue field when the rule is clicked  

**Messages:**  
- Pass:  
  Issue contains product name OK  
- Fail:  
  Issue does not include a product name  
- Missing field:  
  Issue field not found  

---

## Rule 3 — Users reported that

**Scope:**  
- Internal Information → Internal Comments  
- Information → Issue  

**Trigger:**  
Detect Jira references:
- jira.autodesk.com
- link or plain text

**Logic:**  
- If NO Jira → rule passes  
- If Jira exists → Issue must start with:  
  Users reported that  

**Rules:**  
- Case-sensitive  
- Leading spaces allowed  
- Any variation fails  

**Click behavior:**  
- Highlight Issue field  
- If correct → highlight “Users reported that” in green  
- Must not stack highlights  

---

## Rule 4 — Check for ACC - Forma rebranding

**Scope:**  
Information section

**Logic:**  
Search exact, case-sensitive matches for:
- `ACC`
- `Autodesk Construction Cloud`
- `ACC Docs`

**Display / click behavior:**
- Clicking the rule should highlight the specific section(s) where the match is found
- The page should scroll to the first matched section
- Matching terms should be highlighted inline using the shared inline highlight formatter in a warning color (yellow-ish)

**Messages:**
- Pass: `No ACC / Autodesk Construction Cloud / ACC Docs match found.`
- Fail: `Double check for Forma rebranding`

---

## Rule 5 — Header H3 not to be used inside the article body

**Scope:**  
Information section, including all sub-sections of the article body

**Logic:**  
- Detect any `h3` element inside the Information section
- If any are found, the rule fails

**Display / click behavior:**
- List offending H3 headings in the panel
- Clicking the rule highlights the offending headings
- If no H3 is found, clicking the rule should not highlight the whole article or section

**Messages:**
- Pass: `No H3 found inside the article body.`
- Fail: `H3 found inside the article body. Use another heading level.`

---

## Rule 6 — Images should have ALT text

**Scope:**  
Images inside `knowledgeui-output-rich-text` in Information section  

**If no images:**  
→ Pass  
Message: No image detected inside the article  

**If images exist:**  
Each image must:
1. Have ALT text  
2. Include a valid product name  
3. Not end with an image extension  

**Invalid endings:**  
.png .jpg .jpeg .gif .svg .bmp .webp  

**Diagnostics:**  
- missing ALT  
- no product name match  
- ends with file extension  

---

## Rule 7 — External publication status

**Scope:**  
Internal Information section  

**Fields:**  
- Validation Status  
- Public URL  

**Logic:**  

- Validation Status missing → FAIL  
  Message: Validation Status not found  

- Not Validated + no Public URL → PASS  
  Message: Non-validated article, not published externally OK  

- Not Validated + Public URL present → FAIL  
  Message: Check the Validation status! Non-validated article is published externally  

- Validated + Public URL present → PASS  
  Message: Published externally OK  

- Validated + no Public URL → FAIL  
  Message: Check why the article is not published externally  

---

## Section Targeting

### Information
- Locate using section header + aria-controls container  

### Internal Information
- Same logic, but ALWAYS prefer visible container  
- Salesforce may keep stale DOM nodes  

---

## Field Targeting

Fields may appear in:
- `.test-id__field-value`
- `lightning-formatted-text`
- `lightning-formatted-rich-text`
- `.slds-rich-text-editor__output`
- `.ql-editor`

---


## Packaging Convention

Use a dedicated `icons/` folder in the extension package.

Expected structure:
- `manifest.json`
- `contentScript.js`
- `background.js`
- `product_names.txt`
- `icons/icon16.png`
- `icons/icon32.png`
- `icons/icon48.png`
- `icons/icon128.png`

Rule:
- `manifest.json` must reference icons from `icons/` and not from the project root

## Implementation Guidance

- Each rule returns a structured result object
- Rules may define custom click handlers
- Use visible DOM nodes only (avoid stale SPA nodes)
- Centralized rule execution (rule registry)

---

## UX Guidelines

- Avoid duplicating long content (especially Issue)
- Keep messages short and actionable
- Make panel scannable

---

## Build Workflow

When user says **Build**:
- Update extension files
- Keep version aligned (v0.8.0)
- Provide full files if needed

---

## Troubleshooting

After installing a new version:
- Reload Salesforce tab

If behavior breaks after navigation:
- Check SPA DOM reuse issues first


- Inline highlights that are added on rule click (for example product-name or "Users reported that") must use the shared inline highlight formatter and must be cleared automatically when the user selects a different rule.
