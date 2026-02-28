# KCS Article Audit V0.1 -- MVP Build Specification

## 1. Extension Overview

**Extension Name:** KCS Article Audit V0.1

This Chrome extension audits Salesforce Knowledge articles against
defined compliance rules.

The current document defines the complete MVP specification.

------------------------------------------------------------------------

## 2. Execution Context

-   The extension runs **on demand**.
-   Trigger: User clicks the extension icon → scan current active tab.
-   The user is already logged into Salesforce.
-   The Knowledge article is fully loaded in the page.
-   The extension operates only on the active tab.

------------------------------------------------------------------------

## 3. URL Validation Rule

The extension must only run if the current tab URL starts with:

https://autodesk.lightning.force.com/lightning/r/Knowledge\_\_kav/

If the URL does not match this prefix: - Do not run any checks. -
Display a message inside the popup indicating that this is not a valid
Knowledge article page.

No additional URL validation is required.

------------------------------------------------------------------------

## 4. UI Requirements

-   The extension uses a standard Chrome **popup**.
-   All output appears inside the popup.
-   No Chrome notifications.
-   No injected page modals.

The popup must display: - A list of performed checks - For each check: -
Check name - Result: **OK** or **Verify this** - Short description -
Expandable details section (for failures)

### Highlight Behavior

Clicking any check (pass or fail): - Clears any previous highlight -
Scrolls to the relevant section on the page - Highlights the relevant
DOM element(s)

------------------------------------------------------------------------

## 5. Scope: Information Section Only

Salesforce Knowledge articles contain a collapsible section labeled:

Information

The section header contains:

[Information]{.test-id__section-header-title}

The header button includes:

aria-controls="sectionContent-XXXX"

The corresponding content container:

```{=html}
<div id="sectionContent-XXXX" class="test-id__section-content">
```
All checks must be scoped exclusively to this Information section.

------------------------------------------------------------------------

## 6. Article Structure

Inside the Information section, fields appear as:

-   Title
-   URL Name
-   Summary
-   Issue
-   Environment
-   Cause
-   Solution
-   See Also

Each field appears as:

records-record-layout-item field-label="FieldName"

Rich text content appears inside:

knowledgeui-output-rich-text

Images within the article body are `<img>` elements inside
`knowledgeui-output-rich-text`.

------------------------------------------------------------------------

## 7. Allowed Product Name List (Hardcoded for MVP)

Initial allowed product names:

-   Revit
-   Advance Steel
-   Robot Structural Analysis
-   ACC
-   BIM 360

### Matching Rules

-   Case-insensitive
-   Exact phrase match required
-   Titles may include additional words before/after the product name
-   Variants not in the list must fail (e.g., "BIM360" fails)
-   Generic "Autodesk Product" does not count unless explicitly added to
    the list

The product list is stored in source code for MVP. An Options page may
be introduced in a later version.

------------------------------------------------------------------------

## 8. Rule 1 -- Title Must Include Product Name

-   Locate the Title field under the Information section.
-   Extract its value.
-   Pass if the title contains at least one allowed product name.
-   Fail otherwise.

------------------------------------------------------------------------

## 9. Rule 2 -- Image ALT Text Compliance

Scope: - All `<img>` elements inside any `knowledgeui-output-rich-text`
within the Information section.

For each image: - `alt` must be non-empty - `alt` must contain at least
one allowed product name (case-insensitive exact phrase match)

If any image fails: - The check fails - The report lists offending
images (src + alt text)

------------------------------------------------------------------------

## 10. Highlighting Behavior Details

When clicking a check in the popup:

-   Clear previous highlights
-   Scroll to the relevant DOM element(s)
-   Apply a visible outline highlight

If multiple images fail: - Highlight all of them

------------------------------------------------------------------------

## 11. Architecture Requirement

The rule system must be designed using a **plug-in rule structure**,
allowing new rules to be added without modifying the core scanning
engine.

------------------------------------------------------------------------

End of MVP Specification
