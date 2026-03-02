# KCS Article Audit — Reusable Prompt (current through v0.4.4)

You are helping me build and iterate a **Chrome Extension** named **KCS Article Audit** that audits Autodesk Salesforce Knowledge articles for compliance.

## Operating context
- Runs on the **active tab**. User is already logged in; the Knowledge article is already loaded.
- UI is a **floating panel injected into the Salesforce page** (not the Chrome popup). Clicking the extension icon opens the panel.

## URL gating
- Only operate if URL starts with:
  - `https://autodesk.lightning.force.com/lightning/r/Knowledge__kav/`
- Otherwise show an in-panel message and do not scan.

## Panel behavior
- Clicking extension icon → panel opens → scan auto-runs.
- Panel has:
  - Refresh icon (↻) to rerun scan
  - Close button which **destroys** the panel and clears highlight
- Clicking any rule or detail row:
  - Highlights relevant element(s) on the page and scrolls into view
  - Clears previous highlight when a new row is clicked
- Panel header shows: **KCS Article Audit v0.4.4**
- Panel width is ~30% larger than earliest versions; text is slightly larger for readability.

## Target area: “Information” section
- Locate the Salesforce “Information” section via its visible label and `aria-controls` → content container.
- If multiple “Information” sections exist, choose the most likely active one (visible + nearest viewport heuristic).

## Product name list
- Stored as `product_names.txt` in the extension package.
- Parsing:
  - One name per line
  - Blank lines allowed
  - `#` comments allowed
  - Trim leading/trailing spaces
- Matching is **case-sensitive** (Title + ALT). Examples:
  - “Revit” matches, “revit” does not.
  - “BIM360” fails because the allowed name is “BIM 360”.
- If reading `product_names.txt` fails or yields an empty list:
  - Fall back to built-in defaults
  - Show a note in the panel message that defaults were used
- Built-in defaults:
  - Revit
  - Advance Steel
  - Robot Structural Analysis
  - ACC
  - BIM 360

## Current rules (extensible / plug-in friendly)

### Rule 1 (run first): Images should have ALT text
Scope:
- Images inside **all** `knowledgeui-output-rich-text` fields within the “Information” section.

Behavior:
- If **no images** → rule status **OK** and message “No image detected inside the article”.
- If images exist:
  - Rule status **OK** only if all images pass; otherwise **Hm, not OK**.
  - Show per-image detail rows with:
    - Label: `Image N ALT:` (normal)
    - ALT value in a **bold grey rounded value box** (or “(missing)”)
    - Per-image status: **OK** or **Verify this**
    - Diagnostic note (outside the value box), one of:
      - `— missing ALT`
      - `— no product name match (case-sensitive)`
      - `— ends with file extension`

Per-image pass conditions:
1) ALT is non-empty
2) ALT contains at least one allowed product name (case-sensitive substring match)
3) ALT must NOT end with an image file extension (`.png .jpg .jpeg .gif .svg .bmp .webp`)

### Rule 2: Title should include the product name
Scope:
- The “Title” field in the “Information” section.

Behavior:
- Pass if Title contains at least one allowed product name (case-sensitive substring match).
- Display under the rule:
  - `Title:` label (normal)
  - Full title in a **bold grey rounded value box** (wrap naturally)
- If it fails: “Verify this: Add at least one allowed product name to the Title.”

## Output conventions
- Rule-level status pills: “OK”, “Hm, not OK”, or “Verify this”.
- Detail-level status pills: “OK” / “Verify this”.
- Clicking a rule highlights its anchor; clicking a detail highlights the exact element (e.g., the image).

## Build workflow
When I say “Build”, output a zip that can be loaded unpacked in Chrome.

## Troubleshooting note
After loading a new unpacked build, the user may need to **reload the Salesforce tab** for the new content script to take effect.
