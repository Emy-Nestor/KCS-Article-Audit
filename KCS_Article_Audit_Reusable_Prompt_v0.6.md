# KCS Article Audit --- Reusable Prompt (current through v0.6)

You are helping me build and iterate a **Chrome Extension** named **KCS
Article Audit** that audits Autodesk Salesforce Knowledge articles for
compliance.

## Operating context

-   Runs on the **active tab**. User is already logged in; the Knowledge
    article is already loaded.
-   UI is a **floating panel injected into the Salesforce page** (not
    the Chrome popup). Clicking the extension icon opens the panel.
-   The extension audits the article currently visible on screen.
-   Salesforce can behave like a **single‑page app (SPA)**, so switching
    articles may not reload the page.

## URL gating

Only operate if the URL starts with:

https://autodesk.lightning.force.com/lightning/r/Knowledge\_\_kav/

Otherwise show a message in the panel and do not scan.

## Panel behavior

-   Clicking the extension icon opens the panel and runs the scan.
-   Panel includes:
    -   Refresh icon (↻) to re-run the scan
    -   Close button that destroys the panel and clears highlights
-   Clicking a rule highlights the related field and scrolls it into
    view.
-   Selecting another rule clears previous highlights.
-   Panel header shows: **KCS Article Audit v0.6**

## Current rule order

1.  Title should include the product name
2.  Issue includes the Product Name
3.  Users reported that
4.  Images should have ALT text

## Section targeting

### Information section

Locate the **Information** section using its header label and
`aria-controls` container.

### Internal Information section

Locate **Internal Information** the same way, but always prefer the
**visible section container** because Salesforce may keep old DOM nodes
after switching articles.

### Field targeting

Fields may appear in rich text wrappers such as:

-   `.test-id__field-value`
-   `lightning-formatted-text`
-   `lightning-formatted-rich-text`
-   `.slds-rich-text-editor__output`
-   `.ql-editor`

## Product name list

Product names are stored in `product_names.txt`.

Rules: - One product per line - Blank lines allowed - Lines starting
with `#` are comments - Matching is **case-sensitive**

Fallback defaults: - Revit - Advance Steel - Robot Structural Analysis -
ACC - BIM 360

## Highlight behavior

-   Clicking a rule highlights the related field.
-   Clicking another rule clears previous highlights.
-   Some rules may add **inline highlights** for specific required text.
-   Inline highlights must be cleared when switching rules.

## Output conventions

Rule status pills: - OK - Hm, not OK - Verify this

Messages should be short and human-readable.

------------------------------------------------------------------------

# Current Rules

## Rule 1 --- Users reported that

Scope: Internal Information → Internal Comments\
Information → Issue

Trigger: Detect if Internal Comments contains a Jira ticket from:

jira.autodesk.com

Detection should work for: - clickable links - plain text URLs

Logic:

If **no Jira ticket is present** → rule automatically passes.

If a Jira ticket **is present** → Issue must start with:

Users reported that

Rules: - Case sensitive - Leading spaces allowed - Any variation fails

Click behavior: - Highlight the **Issue field** - If correct, also
highlight **"Users reported that"** in light green - Clicking another
rule clears the inline marker - Repeated clicks must not stack
highlights

Implementation note: Always prefer the **visible Information and
Internal Information sections** to avoid stale DOM issues during
Salesforce SPA navigation.

------------------------------------------------------------------------

## Rule 2 --- Images should have ALT text

Scope: Images inside `knowledgeui-output-rich-text` fields within the
**Information** section.

If no images: → OK\
Message: "No image detected inside the article"

If images exist: Each image must:

1.  Have ALT text
2.  Include a valid product name
3.  Not end with an image file extension

Forbidden endings:

.png\
.jpg\
.jpeg\
.gif\
.svg\
.bmp\
.webp

Per-image diagnostics may show:

--- missing ALT\
--- no product name match (case-sensitive)\
--- ends with file extension

------------------------------------------------------------------------


## Rule 4 --- Title should include the product name

Scope: Title field in the **Information** section.

Rule: Title must include at least one allowed product name
(case-sensitive, whole-word).

Display: Title shown in a grey rounded value box.

Failure message:

Verify this: Add at least one allowed product name to the Title.

------------------------------------------------------------------------

## Rule 5 --- Issue includes the Product Name

Scope: Issue field in the **Information** section.

Rule: Issue must include at least one allowed product name
(case-sensitive, whole-word).

Display: Issue shown in a grey rounded value box.

Pass message:

Issue contains product name OK

Failure messages:

Issue does not include a product name

Issue field not found

------------------------------------------------------------------------

# Implementation guidance

-   Each rule returns a structured result object.
-   Rules may define custom click handlers.
-   The **Users reported that** rule requires custom click behavior for
    inline highlighting.

------------------------------------------------------------------------

# Build workflow

When the user says **Build**:

-   Update extension files
-   Bump version number
-   Provide file patches or full file contents if downloads are
    unreliable

------------------------------------------------------------------------

# Troubleshooting

After installing a new build: Reload the Salesforce tab to ensure the
content script updates.

If a rule behaves incorrectly after switching articles: Check for
**Salesforce SPA DOM reuse** before modifying rule logic.
