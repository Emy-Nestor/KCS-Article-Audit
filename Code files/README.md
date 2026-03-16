\# KCS Article Audit



!\[Version](https://img.shields.io/badge/version-0.6-blue)

!\[Platform](https://img.shields.io/badge/platform-Chrome%20Extension-green)

!\[Status](https://img.shields.io/badge/status-active-success)



Chrome extension that audits \*\*Autodesk Salesforce Knowledge articles\*\*

for \*\*KCS compliance\*\*.



The extension scans the article currently open in Salesforce and

highlights potential issues directly on the page.



------------------------------------------------------------------------



\# Overview



KCS Article Audit helps Knowledge authors quickly verify that articles

follow required structure and quality rules.



When the extension runs, it opens a floating panel showing audit

results.\\

Clicking a rule highlights the relevant field inside the article.



The extension currently validates:



1\.  \*\*Title should include the product name\*\*

2\.  \*\*Issue includes the Product Name\*\*

3\.  \*\*Users reported that\*\*

4\.  \*\*Images should have ALT text\*\*



------------------------------------------------------------------------



\# Features



\## Smart Article Scanning



\-   Works directly on Salesforce Knowledge article pages.

\-   Automatically scans the visible article.

\-   Supports Salesforce \*\*SPA navigation\*\* (no full page reload

&nbsp;   required).



\## Interactive Rule Panel



\-   Floating panel injected into the page.

\-   Click any rule to highlight the related field.

\-   Inline visual markers help identify exact issues.



\## Product Name Validation



\-   Product names are read from `product\_names.txt`.

\-   Matching is \*\*case-sensitive\*\*.



\## Inline Highlighting



Some rules highlight specific required text inside fields.



Example:



Users reported that



When present, the phrase is highlighted in \*\*light green\*\* inside the

Issue field.



------------------------------------------------------------------------



\# Installation



\## Install locally (Developer Mode)



1\.  Download or clone this repository.



2\.  Open Chrome and go to:



chrome://extensions



3\.  Enable \*\*Developer mode\*\* (top-right).



4\.  Click \*\*Load unpacked\*\*.



5\.  Select the extension folder.



The extension icon should now appear in the Chrome toolbar.



------------------------------------------------------------------------



\# Usage



1\.  Open a \*\*Salesforce Knowledge article\*\*.



Example URL:



https://autodesk.lightning.force.com/lightning/r/Knowledge\\\_\\\_kav/



2\.  Click the \*\*KCS Article Audit\*\* extension icon.



3\.  The audit panel opens and runs the scan automatically.



4\.  Click any rule to highlight the relevant field in the article.



------------------------------------------------------------------------



\# Rules



\## 1. Title should include the product name



Checks the \*\*Title\*\* field in the \*\*Information\*\* section.



Requirements:



\-   Title must contain at least one allowed product name.

\-   Matching is \*\*case-sensitive\*\*.

\-   Product list is loaded from:



product\_names.txt



------------------------------------------------------------------------



\## 2. Issue includes the Product Name

Checks the **Issue** field in the **Information** section.

Requirements:

- Issue must contain at least one allowed product name.
- Matching is **case-sensitive** and **whole-word**.
- Uses the same product list as the Title rule.

Failure message:

Issue does not include a product name

------------------------------------------------------------------------

## 3. Users reported that



Checks for Jira tickets inside:



Internal Information → Internal Comments



Logic:



If \*\*no Jira ticket is present\*\* → rule automatically passes.



If a Jira ticket \*\*is present\*\* → Issue must start with:



Users reported that



Behavior when clicking the rule:



\-   The \*\*Issue field\*\* is highlighted.

\-   If correct, the exact text is marked in \*\*light green\*\*.



------------------------------------------------------------------------



\## 4. Images should have ALT text



Scans images inside the article content.



Each image must:



\-   Have ALT text

\-   Contain a valid product name

\-   Not end with an image file extension



Invalid endings include:



.png .jpg .jpeg .gif .svg .bmp .webp



Example diagnostics:



\-   missing ALT

\-   no product name match

\-   ends with file extension



------------------------------------------------------------------------



\# Project Structure



KCS\_Article\_Audit/ │ ├ manifest.json ├ contentScript.js ├ background.js

├ product\_names.txt ├ README.md │ ├ icons/ │ ├ icon16.png │ ├ icon32.png

│ ├ icon48.png │ └ icon128.png │ └ docs/ └ screenshots/



------------------------------------------------------------------------



\# Changelog



\## v0.5



New features:



\-   Added rule \*\*Users reported that\*\*

\-   Jira detection inside Internal Comments

\-   Inline green highlight for Issue prefix

\-   Improved Salesforce SPA navigation support

\-   Rule panel UX improvements



------------------------------------------------------------------------



\# License



Internal Autodesk tooling --- not intended for public distribution.



