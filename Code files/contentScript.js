
(() => {
  const URL_PREFIX = "https://autodesk.lightning.force.com/lightning/r/Knowledge__kav/";
  const PRODUCT_TXT = "product_names.txt";
  const DEFAULT_PRODUCTS = ["Revit","Advance Steel","Robot Structural Analysis","ACC","BIM 360"];

  const AUDIT_ATTR = "data-kcs-audit-id";
  const HIGHLIGHT_CLASS = "kcs-audit-highlight";
  const STYLE_ID = "kcs-audit-style";
  const PANEL_ID = "kcs-audit-panel-root";

  let PRODUCT_NAMES = null;
  let PRODUCT_LOAD_NOTE = "";
  let LAST_FINDINGS = [];
  let FILTER_MODE = "all";

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .${HIGHLIGHT_CLASS} {
        outline: 3px solid #ffb020 !important;
        outline-offset: 2px !important;
        background: rgba(255, 176, 32, 0.12) !important;
        border-radius: 6px !important;
      }
      .kcs-audit-highlight-warning {
        outline-color: #e0b300 !important;
        background: rgba(255, 235, 59, 0.18) !important;
      }
      #${PANEL_ID} {
        position: fixed;
        top: 16px;
        right: 16px;
        width: 468px;
        max-height: 80vh;
        z-index: 2147483647;
        font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
      }
      #${PANEL_ID} .kcs-card {
        background: white;
        border: 1px solid rgba(0,0,0,0.15);
        border-radius: 14px;
        box-shadow: 0 10px 28px rgba(0,0,0,0.18);
        overflow: hidden;
      }
      #${PANEL_ID} .kcs-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 14px;
        background: #0b5cab;
        color: white;
      }
      #${PANEL_ID} .kcs-title { font-weight: 700; font-size: 15px; }
      #${PANEL_ID} .kcs-header-actions { display:flex; gap:10px; align-items:center; }
      #${PANEL_ID} .kcs-iconbtn {
        width: 34px;
        height: 34px;
        border: 0;
        background: rgba(255,255,255,0.16);
        color: white;
        border-radius: 10px;
        cursor: pointer;
        font-size: 18px;
        line-height: 34px;
        text-align: center;
      }
      #${PANEL_ID} .kcs-iconbtn:hover { background: rgba(255,255,255,0.22); }
      #${PANEL_ID} .kcs-closebtn {
        border: 0;
        background: rgba(255,255,255,0.16);
        color: white;
        border-radius: 10px;
        padding: 8px 10px;
        cursor: pointer;
        font-size: 13px;
        font-weight: 650;
      }
      #${PANEL_ID} .kcs-body {
        padding: 12px 14px;
        overflow-y: auto;
        overflow-x: hidden;
        max-height: calc(80vh - 66px);
      }
      #${PANEL_ID} .kcs-msg {
        font-size: 14px;
        margin-bottom: 12px;
        color: rgba(0,0,0,0.75);
      }
      #${PANEL_ID} .kcs-check {
        border: 1px solid rgba(0,0,0,0.12);
        border-radius: 12px;
        padding: 12px;
        margin-bottom: 12px;
        cursor: pointer;
      }
      #${PANEL_ID} .kcs-row { display:flex; justify-content: space-between; gap: 10px; align-items: center; }
      #${PANEL_ID} .kcs-name { font-size: 14px; font-weight: 750; }
      #${PANEL_ID} .kcs-pill {
        font-size: 12px; padding: 3px 10px; border-radius: 999px;
        border: 1px solid rgba(0,0,0,0.18);
        font-weight: 700;
      }
      #${PANEL_ID} .kcs-pill.ok { color: #0a7; background: #f4fffb; border-color: #b6e3d1; }
      #${PANEL_ID} .kcs-pill.bad { color: #c00; background: #fff6f6; border-color: #f3b3b3; }
      #${PANEL_ID} .kcs-desc { margin-top: 8px; font-size: 13px; color: rgba(0,0,0,0.7); }
      #${PANEL_ID} .kcs-subline { margin-top: 10px; font-size: 13px; color: rgba(0,0,0,0.85); }
      #${PANEL_ID} .kcs-valuebox {
        display: inline-block;
        background: #f3f4f6;
        border-radius: 10px;
        padding: 3px 8px;
        font-weight: 750;
        color: rgba(0,0,0,0.86);
        margin-left: 6px;
        white-space: normal;
        word-break: break-word;
      }
      #${PANEL_ID} .kcs-detaillist { margin-top: 10px; display: grid; gap: 8px; }
      #${PANEL_ID} .kcs-detailitem {
        border: 1px solid rgba(0,0,0,0.10);
        border-radius: 10px;
        padding: 10px;
        background: #fff;
      }
      #${PANEL_ID} .kcs-detailrow { display:flex; justify-content: space-between; gap: 10px; align-items: flex-start; }
      #${PANEL_ID} .kcs-detailtext { font-size: 13px; color: rgba(0,0,0,0.8); word-break: break-word; }
      #${PANEL_ID} .kcs-detailpill { font-size: 12px; padding: 2px 8px; border-radius: 999px; border: 1px solid rgba(0,0,0,0.16); font-weight: 700; white-space: nowrap; }
      #${PANEL_ID} .kcs-detailpill.ok { color:#0a7; background:#f4fffb; border-color:#b6e3d1; }
      #${PANEL_ID} .kcs-detailpill.bad { color:#c00; background:#fff6f6; border-color:#f3b3b3; }
      #${PANEL_ID}.kcs-hidden { display:none; }
    `;
    document.documentElement.appendChild(style);
  }

  function unwrapMark(mark) {
    const parent = mark?.parentNode;
    if (!parent) return;

    while (mark.firstChild) {
      parent.insertBefore(mark.firstChild, mark);
    }
    parent.removeChild(mark);
    parent.normalize();
  }

  function clearInlineTextHighlights(scopeEl = document) {
    scopeEl
      .querySelectorAll("[data-kcs-inline-highlight='1']")
      .forEach(unwrapMark);
  }

  function clearUsersReportedTextHighlight(scopeEl) {
    clearInlineTextHighlights(scopeEl || document);
  }

  function createSharedInlineHighlightMark(mode = "success") {
    const mark = document.createElement("mark");
    mark.setAttribute("data-kcs-inline-highlight", "1");
    mark.style.background = mode === "warning" ? "rgba(255, 245, 157, 0.95)" : "rgba(190, 242, 200, 0.95)";
    mark.style.color = "inherit";
    mark.style.padding = "0 2px";
    mark.style.borderRadius = "4px";
    mark.style.boxShadow = mode === "warning" ? "0 0 0 2px rgba(224, 179, 0, 0.95)" : "0 0 0 2px rgba(34, 197, 94, 0.9)";
    return mark;
  }

  function clearHighlights() {
    document.querySelectorAll(`.${HIGHLIGHT_CLASS}`).forEach(el => { el.classList.remove(HIGHLIGHT_CLASS); el.classList.remove("kcs-audit-highlight-warning"); });
    clearInlineTextHighlights();
  }

  function destroyPanel() {
    clearHighlights();
    const root = document.getElementById(PANEL_ID);
    if (root) root.remove();
  }

  function newId(prefix) {
    return `${prefix}-${Math.random().toString(16).slice(2)}-${Date.now()}`;
  }

  function tag(el, prefix) {
    if (!el) return null;
    let id = el.getAttribute(AUDIT_ATTR);
    if (!id) {
      id = newId(prefix);
      el.setAttribute(AUDIT_ATTR, id);
    }
    return id;
  }

  function doHighlight(ids, anchorId, options = {}) {
    ensureStyle();
    clearHighlights();

    const elements = (Array.isArray(ids) ? ids : [])
      .map(id => document.querySelector(`[${AUDIT_ATTR}="${CSS.escape(id)}"]`))
      .filter(Boolean);

    const targets = elements.length ? elements : (anchorId ? [document.querySelector(`[${AUDIT_ATTR}="${CSS.escape(anchorId)}"]`)].filter(Boolean) : []);

    if (targets.length) {
      targets.forEach(el => {
        el.classList.add(HIGHLIGHT_CLASS);
        if (options.warning) el.classList.add("kcs-audit-highlight-warning");
      });
      try { targets[0].scrollIntoView({ behavior: "smooth", block: "center" }); }
      catch { targets[0].scrollIntoView(); }
    }
  }

  async function loadProductNames() {
    if (PRODUCT_NAMES) return PRODUCT_NAMES;

    try {
      const url = chrome.runtime.getURL(PRODUCT_TXT);
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`fetch(${PRODUCT_TXT}) failed: ${resp.status}`);
      const txt = await resp.text();

      const names = txt.split(/\r?\n/)
        .map(l => l.trim())
        .filter(l => l.length > 0 && !l.startsWith("#"));

      if (!names.length) {
        PRODUCT_LOAD_NOTE = "Product list empty; using defaults.";
        PRODUCT_NAMES = DEFAULT_PRODUCTS.slice();
        return PRODUCT_NAMES;
      }

      PRODUCT_LOAD_NOTE = "";
      PRODUCT_NAMES = names;
      return PRODUCT_NAMES;
    } catch (e) {
      PRODUCT_LOAD_NOTE = "Could not read product_names.txt; using defaults.";
      console.warn("Failed to load product_names.txt; using defaults.", e);
      PRODUCT_NAMES = DEFAULT_PRODUCTS.slice();
      return PRODUCT_NAMES;
    }
  }

  function includesProductCaseSensitive(text, productNames) {
    if (!text) return false;
    return productNames.some(p => text.includes(p));
  }

  function matchedProductsCaseSensitive(text, productNames) {
    if (!text) return [];
    return productNames.filter(p => text.includes(p));
  }

  function altEndsWithImageExt(alt) {
    if (!alt) return false;
    return /\.(png|jpe?g|gif|svg|bmp|webp)(\?.*)?$/i.test(alt.trim());
  }

  function getInformationSectionContainer() {
    const titles = Array.from(document.querySelectorAll("span.test-id__section-header-title"))
      .filter(s => (s.textContent || "").trim() === "Information");

    const candidates = [];
    for (const infoTitle of titles) {
      const btn = infoTitle.closest("button");
      const contentId = btn?.getAttribute("aria-controls");
      const container = contentId ? document.getElementById(contentId) : null;
      candidates.push({ infoTitle, btn, container, scoreEl: container || btn || infoTitle });
    }

    if (!candidates.length) return { container: null, anchorEl: null };

    const vpW = Math.max(document.documentElement.clientWidth, window.innerWidth || 0);
    const vpH = Math.max(document.documentElement.clientHeight, window.innerHeight || 0);

    function isRenderable(el) {
      if (!el) return false;
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return false;
      if (!el.getClientRects().length) return false;
      return true;
    }

    function intersectionArea(rect) {
      const left = Math.max(0, rect.left);
      const top = Math.max(0, rect.top);
      const right = Math.min(vpW, rect.right);
      const bottom = Math.min(vpH, rect.bottom);
      const w = Math.max(0, right - left);
      const h = Math.max(0, bottom - top);
      return w * h;
    }

    let best = null, bestScore = -1;
    for (const c of candidates) {
      const el = c.scoreEl;
      if (!isRenderable(el)) continue;
      const rect = el.getBoundingClientRect();
      const area = intersectionArea(rect);
      const proximityBonus = Math.max(0, (vpH - Math.abs(rect.top))) / vpH;
      const score = area + proximityBonus;
      if (score > bestScore) { bestScore = score; best = c; }
    }
    const chosen = best || candidates[0];
    return { container: chosen.container, anchorEl: chosen.btn || chosen.infoTitle };
  }

  function getTitleValueEl(infoContainer) {
    const item = infoContainer?.querySelector('records-record-layout-item[field-label="Title"]');
    if (!item) return null;
    const value = item.querySelector('lightning-formatted-text[data-output-element-id="output-field"]') ||
                  item.querySelector('lightning-formatted-text') ||
                  item.querySelector('.test-id__field-value');
    return value || item;
  }

  function getTitleText(infoContainer) {
    const el = getTitleValueEl(infoContainer);
    const text = (el?.textContent || "").trim();
    return { el, text };
  }


  function getVisibleSectionContainer(titleText) {
    const titles = Array.from(document.querySelectorAll("span.test-id__section-header-title"))
      .filter(s => (s.textContent || "").trim() === titleText);

    const candidates = [];
    for (const title of titles) {
      const btn = title.closest("button");
      const contentId = btn?.getAttribute("aria-controls");
      const container = contentId ? document.getElementById(contentId) : null;
      if (container) candidates.push(container);
    }

    function isVisible(el) {
      if (!el) return false;
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return false;
      return el.getClientRects().length > 0;
    }

    return candidates.find(isVisible) || candidates[0] || null;
  }

  function getFieldValueElement(sectionContainer, fieldLabel) {
    if (!sectionContainer) return { item: null, el: null, text: "" };

    const item = sectionContainer.querySelector(`records-record-layout-item[field-label="${fieldLabel}"]`);
    const el = item?.querySelector(
      '.test-id__field-value, lightning-formatted-text, lightning-formatted-rich-text, .slds-rich-text-editor__output, .ql-editor, a[href]'
    ) || item;

    return {
      item,
      el,
      text: (el?.textContent || "").trim()
    };
  }

  function getArticleImages(infoContainer) {
    if (!infoContainer) return [];
    return Array.from(infoContainer.querySelectorAll("knowledgeui-output-rich-text img"));
  }

  function ensurePanelRoot() {
    ensureStyle();
    let root = document.getElementById(PANEL_ID);
    if (root) return root;

    root = document.createElement("div");
    root.id = PANEL_ID;
    root.className = "kcs-hidden";
    root.innerHTML = `
      <div class="kcs-card" role="dialog" aria-label="KCS Article Audit">
        <div class="kcs-header">
          <div class="kcs-title">KCS Article Audit <span style="font-weight:600; opacity:0.9; font-size:12px;">v0.9.0</span></div>
          <div class="kcs-header-actions">
            <button class="kcs-iconbtn" id="kcs-refresh" type="button" title="Refresh" aria-label="Refresh">↻</button>
            <button class="kcs-closebtn" id="kcs-close" type="button" title="Close" aria-label="Close">Close</button>
          </div>
        </div>
        <div class="kcs-body">
          <div class="kcs-msg" id="kcs-msg">Ready.</div>
          <div id="kcs-summary" style="margin-bottom:12px;"></div>
          <div class="kcs-checks" id="kcs-checks"></div>
        </div>
      </div>
    `;

    root.querySelector("#kcs-close").addEventListener("click", () => destroyPanel());
    root.querySelector("#kcs-refresh").addEventListener("click", async () => { await openAndScan(); });

    document.documentElement.appendChild(root);
    return root;
  }

  function setMsg(text) {
    const root = document.getElementById(PANEL_ID);
    const el = root?.querySelector("#kcs-msg");
    if (el) el.textContent = text;
  }

  function setSummary(stats) {
    const root = document.getElementById(PANEL_ID);
    const el = root?.querySelector("#kcs-summary");
    if (!el) return;

    if (!stats || typeof stats !== "object") {
      el.innerHTML = "";
      return;
    }

    const passed = Number(stats.passed || 0);
    const warnings = Number(stats.warnings || 0);
    const passedActive = FILTER_MODE === "passed" && passed > 0;
    const warningsActive = FILTER_MODE === "warnings" && warnings > 0;
    const passedTitle = passed > 0
      ? (passedActive ? "Show all rules" : "Show only passed rules")
      : "No passed rules to filter";
    const warningsTitle = warnings > 0
      ? (warningsActive ? "Show all rules" : "Show only warnings")
      : "No warnings to filter";

    el.innerHTML = `
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <button id="kcs-passed-toggle" type="button" title="${passedTitle}" aria-pressed="${passedActive ? 'true' : 'false'}" style="display:inline-flex; align-items:center; gap:6px; padding:6px 10px; border-radius:999px; background:${passedActive ? '#c8e6c9' : '#e8f5e9'}; color:#1b5e20; font-weight:700; border:1px solid ${passedActive ? '#6fb276' : '#b7d8bc'}; cursor:${passed > 0 ? 'pointer' : 'default'};">
          <span>${passed}</span><span>Passed</span>
        </button>
        <button id="kcs-warnings-toggle" type="button" title="${warningsTitle}" aria-pressed="${warningsActive ? 'true' : 'false'}" style="display:inline-flex; align-items:center; gap:6px; padding:6px 10px; border-radius:999px; background:${warningsActive ? '#ffe0b2' : '#fff8e1'}; color:#8a5a00; font-weight:700; border:1px solid ${warningsActive ? '#e0a84f' : '#f0d48a'}; cursor:${warnings > 0 ? 'pointer' : 'default'};">
          <span>${warnings}</span><span>Warnings</span>
        </button>
      </div>
    `;

    const passedBtn = el.querySelector('#kcs-passed-toggle');
    if (passedBtn) {
      passedBtn.addEventListener('click', () => {
        if (passed <= 0) return;
        FILTER_MODE = FILTER_MODE === "passed" ? "all" : "passed";
        setSummary(stats);
        renderChecks(LAST_FINDINGS);
      });
    }

    const warningsBtn = el.querySelector('#kcs-warnings-toggle');
    if (warningsBtn) {
      warningsBtn.addEventListener('click', () => {
        if (warnings <= 0) return;
        FILTER_MODE = FILTER_MODE === "warnings" ? "all" : "warnings";
        setSummary(stats);
        renderChecks(LAST_FINDINGS);
      });
    }
  }

  function renderSubline(sublineParts, fallbackText) {
    const sub = document.createElement("div");
    sub.className = "kcs-subline";

    if (sublineParts && sublineParts.label != null && sublineParts.value != null) {
      const label = document.createElement("span");
      label.textContent = sublineParts.label;

      const value = document.createElement("span");
      value.className = "kcs-valuebox";
      value.textContent = sublineParts.value;

      sub.appendChild(label);
      sub.appendChild(value);
    } else if (fallbackText) {
      sub.textContent = fallbackText;
    }

    return sub;
  }

  function renderDetailText(detail) {
    // If parts exist, render label + valuebox + note (note outside box).
    if (detail.parts && detail.parts.label != null && detail.parts.value != null) {
      const wrap = document.createElement("div");
      wrap.className = "kcs-detailtext";

      const label = document.createElement("span");
      label.textContent = detail.parts.label;

      const value = document.createElement("span");
      value.className = "kcs-valuebox";
      value.textContent = detail.parts.value;

      wrap.appendChild(label);
      wrap.appendChild(value);

      if (detail.parts.note) {
        const note = document.createElement("span");
        note.textContent = detail.parts.note;
        wrap.appendChild(note);
      }
      return wrap;
    }

    const t = document.createElement("div");
    t.className = "kcs-detailtext";
    t.textContent = detail.text || "";
    return t;
  }

  function renderChecks(findings) {
    const root = ensurePanelRoot();
    const wrap = root.querySelector("#kcs-checks");
    wrap.innerHTML = "";

    LAST_FINDINGS = Array.isArray(findings) ? findings.slice() : [];
    const visibleFindings = FILTER_MODE === "warnings"
      ? LAST_FINDINGS.filter(f => !f.passed)
      : (FILTER_MODE === "passed" ? LAST_FINDINGS.filter(f => f.passed) : LAST_FINDINGS);

    for (const f of visibleFindings) {
      const card = document.createElement("div");
      card.className = "kcs-check";

      const row = document.createElement("div");
      row.className = "kcs-row";

      const name = document.createElement("div");
      name.className = "kcs-name";
      name.textContent = f.name;

      const pill = document.createElement("span");
      pill.className = "kcs-pill " + (f.passed ? "ok" : "bad");
      pill.textContent = f.statusLabel || (f.passed ? "OK" : "Verify this");

      row.appendChild(name);
      row.appendChild(pill);

      const desc = document.createElement("div");
      desc.className = "kcs-desc";
      desc.textContent = f.message;

      card.appendChild(row);
      card.appendChild(desc);

      if (f.sublineParts || f.subline) {
        card.appendChild(renderSubline(f.sublineParts, f.subline));
      }

      if (f.details && f.details.length) {
        const list = document.createElement("div");
        list.className = "kcs-detaillist";

        for (const d of f.details) {
          const item = document.createElement("div");
          item.className = "kcs-detailitem";

          const drow = document.createElement("div");
          drow.className = "kcs-detailrow";

          drow.appendChild(renderDetailText(d));

          const dpill = document.createElement("span");
          dpill.className = "kcs-detailpill " + (d.ok ? "ok" : "bad");
          dpill.textContent = d.ok ? "OK" : "Verify this";

          drow.appendChild(dpill);
          item.appendChild(drow);

          item.addEventListener("click", (e) => {
            e.stopPropagation();
            if (typeof d.onClick === "function") {
              d.onClick();
            } else {
              doHighlight(d.highlightIds || [], d.anchorId || null);
            }
          });

          list.appendChild(item);
        }

        card.appendChild(list);
      }

      card.addEventListener("click", () => {
        if (typeof f.onClick === "function") {
          f.onClick();
        } else {
          doHighlight(f.highlightIds || [], f.anchorId || null);
        }
      });
      wrap.appendChild(card);
    }
  }

  function highlightFirstMatchedProduct(scopeEl, productNames) {
    if (!scopeEl || !Array.isArray(productNames) || !productNames.length) return false;

    clearInlineTextHighlights(scopeEl);

    const walker = document.createTreeWalker(scopeEl, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let node;

    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.length) {
        textNodes.push(node);
      }
    }

    if (!textNodes.length) return false;

    const fullText = textNodes.map(n => n.nodeValue).join("");
    let bestMatch = null;

    for (const product of productNames) {
      const index = fullText.indexOf(product);
      if (index === -1) continue;
      if (!bestMatch || index < bestMatch.index || (index === bestMatch.index && product.length > bestMatch.product.length)) {
        bestMatch = { product, index };
      }
    }

    if (!bestMatch) return false;

    const startIndex = bestMatch.index;
    const endIndex = startIndex + bestMatch.product.length;

    let currentIndex = 0;
    let startNode = null;
    let startOffset = 0;
    let endNode = null;
    let endOffset = 0;

    for (const textNode of textNodes) {
      const nextIndex = currentIndex + textNode.nodeValue.length;

      if (startNode === null && startIndex >= currentIndex && startIndex <= nextIndex) {
        startNode = textNode;
        startOffset = startIndex - currentIndex;
      }

      if (endIndex >= currentIndex && endIndex <= nextIndex) {
        endNode = textNode;
        endOffset = endIndex - currentIndex;
        break;
      }

      currentIndex = nextIndex;
    }

    if (!startNode || !endNode) return false;

    const range = document.createRange();
    range.setStart(startNode, startOffset);
    range.setEnd(endNode, endOffset);

    const mark = createSharedInlineHighlightMark();

    try {
      range.surroundContents(mark);
      return true;
    } catch (e) {
      return false;
    }
  }


  function highlightExactTermsInElement(rootEl, terms, mode = "success") {
    if (!rootEl || !Array.isArray(terms) || !terms.length) return false;

    clearInlineTextHighlights(rootEl);

    const escapedTerms = terms
      .filter(Boolean)
      .sort((a, b) => b.length - a.length)
      .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (!escapedTerms.length) return false;
    const regex = new RegExp(escapedTerms.join("|"), "g");

    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      if (node.parentElement && ["SCRIPT", "STYLE", "MARK"].includes(node.parentElement.tagName)) continue;
      textNodes.push(node);
    }

    let changed = false;
    for (const textNode of textNodes) {
      const text = textNode.nodeValue;
      regex.lastIndex = 0;
      let hasMatch = regex.test(text);
      regex.lastIndex = 0;
      if (!hasMatch) continue;

      const frag = document.createDocumentFragment();
      let lastIndex = 0;
      let match;
      while ((match = regex.exec(text)) !== null) {
        const start = match.index;
        const end = start + match[0].length;
        if (start > lastIndex) frag.appendChild(document.createTextNode(text.slice(lastIndex, start)));
        const mark = createSharedInlineHighlightMark(mode);
        mark.textContent = match[0];
        frag.appendChild(mark);
        lastIndex = end;
        changed = true;
      }
      if (lastIndex < text.length) frag.appendChild(document.createTextNode(text.slice(lastIndex)));
      textNode.parentNode.replaceChild(frag, textNode);
    }
    return changed;
  }

  function highlightExactPhraseInElement(rootEl, phrase, mode = "success") {
    if (!rootEl || !phrase) return false;

    clearInlineTextHighlights(rootEl);

    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let node;

    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.length) continue;
      if (node.parentElement && ["SCRIPT", "STYLE", "MARK"].includes(node.parentElement.tagName)) continue;
      textNodes.push(node);
    }

    if (!textNodes.length) return false;

    const fullText = textNodes.map(n => n.nodeValue).join("");
    const startIndex = fullText.indexOf(phrase);
    if (startIndex === -1) return false;

    const endIndex = startIndex + phrase.length;
    let currentIndex = 0;
    let startNode = null;
    let startOffset = 0;
    let endNode = null;
    let endOffset = 0;

    for (const textNode of textNodes) {
      const nextIndex = currentIndex + textNode.nodeValue.length;

      if (startNode === null && startIndex >= currentIndex && startIndex <= nextIndex) {
        startNode = textNode;
        startOffset = startIndex - currentIndex;
      }

      if (endIndex >= currentIndex && endIndex <= nextIndex) {
        endNode = textNode;
        endOffset = endIndex - currentIndex;
        break;
      }

      currentIndex = nextIndex;
    }

    if (!startNode || !endNode) return false;

    const range = document.createRange();
    range.setStart(startNode, startOffset);
    range.setEnd(endNode, endOffset);

    const mark = createSharedInlineHighlightMark(mode);

    try {
      range.surroundContents(mark);
      return true;
    } catch (e) {
      return false;
    }
  }

  function getVisibleH3sWithin(rootEl) {
    if (!rootEl) return [];
    return Array.from(rootEl.querySelectorAll('h3')).filter(el => {
      const style = window.getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0' && el.getClientRects().length > 0;
    });
  }

  function ruleImagesAlt(infoContainer, productNames) {
    const imgs = getArticleImages(infoContainer);
    const anchorEl = infoContainer?.querySelector("knowledgeui-output-rich-text") || infoContainer;
    const anchorId = tag(anchorEl, "images");

    if (!imgs.length) {
      return {
        id: "images_alt",
        name: "Images should have ALT text",
        passed: true,
        statusLabel: "OK",
        message: "No image detected inside the article",
        highlightIds: anchorId ? [anchorId] : [],
        anchorId,
        details: []
      };
    }

    const details = [];
    let anyFail = false;

    imgs.forEach((img, idx) => {
      const alt = (img.getAttribute("alt") || "").trim();
      const altDisplay = alt.length ? alt : "(missing)";
      const endsWithExt = altEndsWithImageExt(alt);
      const hasProduct = alt.length > 0 && includesProductCaseSensitive(alt, productNames);
      const ok = alt.length > 0 && hasProduct && !endsWithExt;

      const imgId = tag(img, "img");
      if (!ok) anyFail = true;

      let note = "";
      if (alt.length === 0) note = " — missing ALT";
      else if (!hasProduct) note = " — no product name match (case-sensitive)";
      else if (endsWithExt) note = " — ends with file extension";

      details.push({
        parts: {
          label: `Image ${idx + 1} ALT:`,
          value: altDisplay,
          note: note || ""
        },
        text: `Image ${idx + 1} ALT: ${altDisplay}${note}`,
        ok,
        highlightIds: imgId ? [imgId] : [],
        anchorId: imgId
      });
    });

    const passed = !anyFail;
    return {
      id: "images_alt",
      name: "Images should have ALT text",
      passed,
      statusLabel: passed ? "OK" : "Hm, not OK",
      message: passed ? "OK: All images have valid ALT text." : "Hm, not OK: One or more images need ALT text verification.",
      highlightIds: passed ? (anchorId ? [anchorId] : []) : details.filter(d => !d.ok).flatMap(d => d.highlightIds || []),
      anchorId,
      details
    };
  }

  function ruleTitle(infoContainer, productNames) {
    const { el, text } = getTitleText(infoContainer);
    const anchorId = tag(el || infoContainer, "title");
    const matches = matchedProductsCaseSensitive(text, productNames);
    const passed = matches.length > 0;

    return {
      id: "title_includes_product",
      name: "Title should include the product name",
      passed,
      statusLabel: passed ? "OK" : "Verify this",
      message: passed
        ? `OK: Found product name(s): ${matches.join(", ")}.`
        : (productNames.length ? "Verify this: Add at least one allowed product name to the Title."
                              : "Verify this: Product name list is empty; check product_names.txt."),
      highlightIds: anchorId ? [anchorId] : [],
      anchorId,
      details: [],
      onClick: () => {
        doHighlight(anchorId ? [anchorId] : [], anchorId);
        if (passed) {
          setTimeout(() => highlightFirstMatchedProduct(el, matches), 80);
        }
      }
    };
  }


  function ruleIssueIncludesProduct(infoContainer, productNames) {
    const { item, el, text } = getFieldValueElement(infoContainer, "Issue");
    const anchorId = tag(el || item || infoContainer, "issue-product");

    if (!text) {
      return {
        id: "issue_includes_product",
        name: "Issue includes the Product Name",
        passed: false,
        statusLabel: "Verify this",
        message: "Issue field not found",
        highlightIds: anchorId ? [anchorId] : [],
        anchorId,
        details: []
      };
    }

    const matches = matchedProductsCaseSensitive(text, productNames);
    const passed = matches.length > 0;

    return {
      id: "issue_includes_product",
      name: "Issue includes the Product Name",
      passed,
      statusLabel: passed ? "OK" : "Verify this",
      message: passed
        ? "Issue contains product name OK"
        : (productNames.length ? "Issue does not include a product name"
                              : "Verify this: Product name list is empty; check product_names.txt."),
      highlightIds: anchorId ? [anchorId] : [],
      anchorId,
      details: [],
      onClick: () => {
        doHighlight(anchorId ? [anchorId] : [], anchorId);
        if (passed) {
          setTimeout(() => highlightFirstMatchedProduct(el, matches), 80);
        }
      }
    };
  }

  function ruleExternalPublicationStatus() {
    const internalInfoContainer = getVisibleSectionContainer("Internal Information");
    const validation = getFieldValueElement(internalInfoContainer, "Validation Status");
    const publicUrl = getFieldValueElement(internalInfoContainer, "Public URL");

    const validationText = validation.text;
    const isPublishedExternally = publicUrl.text.length > 0;
    const validationAnchorId = tag(validation.el || validation.item || internalInfoContainer || document.body, "validation-status");
    const publicUrlAnchorId = tag(publicUrl.el || publicUrl.item || internalInfoContainer || document.body, "public-url");

    if (!validationText) {
      return {
        id: "external_publication_status",
        name: "External Publication status",
        passed: false,
        statusLabel: "Verify this",
        message: "Validation Status not found",
        highlightIds: validationAnchorId ? [validationAnchorId] : [],
        anchorId: validationAnchorId,
        details: []
      };
    }

    if (validationText === "Not Validated") {
      const passed = !isPublishedExternally;
      return {
        id: "external_publication_status",
        name: "External Publication status",
        passed,
        statusLabel: passed ? "OK" : "Verify this",
        message: passed
          ? "Non-validated article, not published externally OK"
          : "Check the Validation status! Non-validated article is published externally",
        highlightIds: passed
          ? (validationAnchorId ? [validationAnchorId] : [])
          : [validationAnchorId, publicUrlAnchorId].filter(Boolean),
        anchorId: passed ? validationAnchorId : (publicUrlAnchorId || validationAnchorId),
        details: []
      };
    }

    if (validationText === "Validated") {
      const passed = isPublishedExternally;
      return {
        id: "external_publication_status",
        name: "External Publication status",
        passed,
        statusLabel: passed ? "OK" : "Verify this",
        message: passed
          ? "Published externally OK"
          : "Check why the article is not published externally",
        highlightIds: [validationAnchorId, publicUrlAnchorId].filter(Boolean),
        anchorId: publicUrlAnchorId || validationAnchorId,
        details: []
      };
    }

    return {
      id: "external_publication_status",
      name: "External Publication status",
      passed: false,
      statusLabel: "Verify this",
      message: `Unexpected Validation Status: ${validationText}`,
      highlightIds: validationAnchorId ? [validationAnchorId] : [],
      anchorId: validationAnchorId,
      details: []
    };
  }

  function ruleUsersReported() {
    function highlightUsersReportedText(issueEl, requiredText) {
      if (!issueEl) return false;

      clearInlineTextHighlights(issueEl);

      const walker = document.createTreeWalker(issueEl, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      let node;

      while ((node = walker.nextNode())) {
        if (node.nodeValue && node.nodeValue.length) {
          textNodes.push(node);
        }
      }

      if (!textNodes.length) return false;

      const fullText = textNodes.map(n => n.nodeValue).join("");
      const match = fullText.match(/^\s*Users reported that/);
      if (!match) return false;

      const startIndex = match[0].length - requiredText.length;
      const endIndex = startIndex + requiredText.length;

      let currentIndex = 0;
      let startNode = null;
      let startOffset = 0;
      let endNode = null;
      let endOffset = 0;

      for (const textNode of textNodes) {
        const nextIndex = currentIndex + textNode.nodeValue.length;

        if (startNode === null && startIndex >= currentIndex && startIndex <= nextIndex) {
          startNode = textNode;
          startOffset = startIndex - currentIndex;
        }

        if (endIndex >= currentIndex && endIndex <= nextIndex) {
          endNode = textNode;
          endOffset = endIndex - currentIndex;
          break;
        }

        currentIndex = nextIndex;
      }

      if (!startNode || !endNode) return false;

      const range = document.createRange();
      range.setStart(startNode, startOffset);
      range.setEnd(endNode, endOffset);

      const mark = createSharedInlineHighlightMark();

      try {
        range.surroundContents(mark);
        return true;
      } catch (e) {
        return false;
      }
    }

    const infoContainer = getVisibleSectionContainer("Information");
    const internalInfoContainer = getVisibleSectionContainer("Internal Information");

    const issueItem = infoContainer?.querySelector(
      'records-record-layout-item[field-label="Issue"]'
    );
    const issueEl =
      issueItem?.querySelector(
        '.test-id__field-value, lightning-formatted-text, lightning-formatted-rich-text, .slds-rich-text-editor__output, .ql-editor'
      ) || issueItem;

    const internalCommentsItem = internalInfoContainer?.querySelector(
      'records-record-layout-item[field-label="Internal Comments"]'
    );
    const internalCommentsEl =
      internalCommentsItem?.querySelector(
        '.test-id__field-value, lightning-formatted-text, lightning-formatted-rich-text, .slds-rich-text-editor__output, .ql-editor'
      ) || internalCommentsItem;

    const required = "Users reported that";
    const issueText = (issueEl?.textContent || "").trimStart();
    const anchorId = tag(issueEl || issueItem || infoContainer, "issue");

    const jiraLinks = Array.from(
      internalCommentsEl?.querySelectorAll('a[href*="jira.autodesk.com"]') || []
    );

    const internalCommentsText = (internalCommentsEl?.textContent || "").trim();

    const hasJiraLink =
      jiraLinks.length > 0 ||
      /https?:\/\/jira\.autodesk\.com\/\S+/i.test(internalCommentsText) ||
      /jira\.autodesk\.com\/\S+/i.test(internalCommentsText);

    if (!hasJiraLink) {
      return {
        id: "users_reported_that",
        name: "Users reported that",
        passed: true,
        statusLabel: "OK",
        message: "No Jira link detected in Internal Comments.",
        highlightIds: anchorId ? [anchorId] : [],
        anchorId,
        details: [],
        onClick: () => {
          doHighlight(anchorId ? [anchorId] : [], anchorId);
          clearUsersReportedTextHighlight(issueEl);
        }
      };
    }

    const ok = issueText.startsWith(required);

    return {
      id: "users_reported_that",
      name: "Users reported that",
      passed: ok,
      statusLabel: ok ? "OK" : "Verify this",
      message: ok
        ? 'Issue starts with "Users reported that".'
        : 'Issue must start with "Users reported that".',
      highlightIds: anchorId ? [anchorId] : [],
      anchorId,
      details: [],
      onClick: () => {
        doHighlight(anchorId ? [anchorId] : [], anchorId);

        if (ok) {
          setTimeout(() => {
            highlightUsersReportedText(issueEl, required);
          }, 80);
        } else {
          clearUsersReportedTextHighlight(issueEl);
        }
      }
    };
  }



  function ruleLinksOpenInNewTab(infoContainer) {
    const internalInfoContainer = getVisibleSectionContainer("Internal Information");
    const EXCLUDED_FIELD_LABELS = new Set(['Public URL', 'Edit with Acrolinx (Lightning)']);
    const sections = [
      { label: "Information", container: infoContainer },
      { label: "Internal Information", container: internalInfoContainer }
    ].filter(section => section.container);

    const details = [];

    sections.forEach(section => {
      const sectionSlug = section.label.toLowerCase().replace(/\s+/g, '-');
      const links = Array.from(section.container.querySelectorAll('a[href]'));
      links.forEach((link, idx) => {
        const fieldItem = link.closest('records-record-layout-item[field-label]');
        const fieldLabel = (fieldItem?.getAttribute('field-label') || '').trim();
        if (EXCLUDED_FIELD_LABELS.has(fieldLabel)) return;

        const target = (link.getAttribute('target') || '').trim();
        const ok = target === '_blank';
        const id = tag(link, `link-target-${sectionSlug}-${idx}`);
        const linkText = (link.textContent || '').trim() || '(link without text)';
        details.push({
          text: linkText,
          ok,
          highlightIds: id ? [id] : [],
          anchorId: id
        });
      });
    });

    const failingDetails = details.filter(d => !d.ok);
    const passed = failingDetails.length === 0;
    const highlightIds = passed ? [] : failingDetails.flatMap(d => d.highlightIds || []);

    return {
      id: 'links_open_in_new_tab',
      name: 'All links should open in a new tab',
      passed,
      statusLabel: passed ? 'OK' : 'Verify this',
      message: passed
        ? 'All checked links in Information and Internal Information open in a new tab.'
        : 'Do you really want to let the link open in the same window? It is annoying',
      highlightIds,
      anchorId: passed ? null : (failingDetails[0]?.anchorId || null),
      details,
      onClick: () => {
        if (passed) { clearHighlights(); return; }
        doHighlight(highlightIds, failingDetails[0]?.anchorId || null);
      }
    };
  }

  function ruleEnvironmentObsoleteLifecycleNote(infoContainer) {
    const OBSOLETE_NOTE = "This article applies to the operating systems listed. If your operating system is not shown, it may be because it is not supported or because support information is not yet available. For details on operating systems no longer supported by the vendor, see Product Support Lifecycle.";
    const { item, el, text } = getFieldValueElement(infoContainer, 'Environment');
    const anchorId = tag(el || item || infoContainer, 'environment-obsolete-note');
    const passed = !text.includes(OBSOLETE_NOTE);

    return {
      id: 'environment_obsolete_lifecycle_note',
      name: 'Environment - No obsolete note about Product Support Lifecycle',
      passed,
      statusLabel: passed ? 'OK' : 'Verify this',
      message: passed
        ? 'Obsolete Product Support Lifecycle note not found in Environment.'
        : 'This note is obsolete and it should be removed',
      highlightIds: anchorId ? [anchorId] : [],
      anchorId,
      details: [],
      onClick: () => {
        doHighlight(anchorId ? [anchorId] : [], anchorId, { warning: !passed });
        if (!passed) {
          setTimeout(() => highlightExactPhraseInElement(el || item, OBSOLETE_NOTE, 'warning'), 80);
        }
      }
    };
  }

  function ruleAccFormaRebranding(infoContainer) {
    const terms = ["ACC", "Autodesk Construction Cloud", "ACC Docs"];
    const text = (infoContainer?.textContent || "");
    const matches = terms.filter(term => text.includes(term));
    const anchorId = tag(infoContainer, "acc-forma");
    const detailIds = [];

    const details = matches.map(term => {
      const sections = Array.from(infoContainer.querySelectorAll('knowledgeui-output-rich-text, .test-id__field-value, lightning-formatted-text, lightning-formatted-rich-text, .slds-rich-text-editor__output, .ql-editor'))
        .filter(el => (el.textContent || '').includes(term));
      const ids = sections.map((el, idx) => tag(el, `acc-forma-${idx}`)).filter(Boolean);
      detailIds.push(...ids);
      return {
        text: term,
        ok: false,
        highlightIds: ids.length ? ids : (anchorId ? [anchorId] : []),
        anchorId: ids[0] || anchorId,
        onClick: () => {
          const targetIds = ids.length ? ids : (anchorId ? [anchorId] : []);
          const firstId = ids[0] || anchorId;
          doHighlight(targetIds, firstId);
          if (ids.length) {
            setTimeout(() => {
              ids.forEach(id => {
                const el = document.querySelector(`[${AUDIT_ATTR}="${CSS.escape(id)}"]`);
                if (el) highlightExactTermsInElement(el, [term], 'warning');
              });
            }, 80);
          }
        }
      };
    });

    const passed = matches.length === 0;
    return {
      id: 'acc_forma_rebranding',
      name: 'Check for ACC - Forma rebranding',
      passed,
      statusLabel: passed ? 'OK' : 'Verify this',
      message: passed ? 'No ACC / Autodesk Construction Cloud / ACC Docs match found.' : 'Double check for Forma rebranding',
      highlightIds: passed ? [] : (detailIds.length ? [...new Set(detailIds)] : (anchorId ? [anchorId] : [])),
      anchorId: passed ? null : (detailIds[0] || anchorId),
      details,
      onClick: () => {
        const ids = passed ? [] : (detailIds.length ? [...new Set(detailIds)] : (anchorId ? [anchorId] : []));
        doHighlight(ids, passed ? null : (detailIds[0] || anchorId));
        if (!passed) setTimeout(() => highlightExactTermsInElement(infoContainer, matches, 'warning'), 80);
      }
    };
  }

  function ruleNoH3InArticleBody(infoContainer) {
    const h3s = getVisibleH3sWithin(infoContainer);
    const details = h3s.map((el, idx) => {
      const id = tag(el, `info-h3-${idx}`);
      return { text: (el.textContent || '').trim() || 'H3', ok: false, highlightIds: id ? [id] : [], anchorId: id };
    });
    const passed = h3s.length === 0;
    return {
      id: 'no_h3_article_body',
      name: 'Header H3 not to be used inside the article body',
      passed,
      statusLabel: passed ? 'OK' : 'Verify this',
      message: passed ? 'No H3 found inside the article body.' : 'H3 found inside the article body. Use another heading level.',
      highlightIds: passed ? [] : details.flatMap(d => d.highlightIds || []),
      anchorId: passed ? null : (details[0]?.anchorId || null),
      details,
      onClick: () => {
        if (passed) { clearHighlights(); return; }
        doHighlight(details.flatMap(d => d.highlightIds || []), details[0]?.anchorId || null);
      }
    };
  }

  async function runAudit() {
    ensurePanelRoot();
    clearHighlights();

    const url = window.location.href || "";
    if (!url.startsWith(URL_PREFIX)) {
      setMsg("This extension only runs on Autodesk Salesforce Knowledge article URLs (Knowledge__kav).");
      renderChecks([{
        id: "invalid_url",
        name: "Valid Knowledge URL required",
        passed: false,
        statusLabel: "Verify this",
        message: "Open a Knowledge article record page and try again.",
        highlightIds: [],
        anchorId: null,
        details: []
      }]);
      return;
    }

    setSummary("");
    setMsg("Scanning…");

    const productNames = await loadProductNames();
    const { container: infoContainer, anchorEl } = getInformationSectionContainer();
    if (!infoContainer) {
      const anchorId = tag(anchorEl || document.body, "missing-info");
      renderChecks([{
        id: "information_section_present",
        name: "Information section should be present",
        passed: false,
        statusLabel: "Verify this",
        message: "Verify this: Could not locate the 'Information' section on this page.",
        highlightIds: anchorId ? [anchorId] : [],
        anchorId,
        details: []
      }]);
      setSummary({ passed: 0, warnings: 1 });
      setMsg("Some checks need verification.");
      return;
    }

    FILTER_MODE = "all";
    const findings = [
      ruleTitle(infoContainer, productNames),
      ruleIssueIncludesProduct(infoContainer, productNames),
      ruleUsersReported(),
      ruleImagesAlt(infoContainer, productNames),
      ruleEnvironmentObsoleteLifecycleNote(infoContainer),
      ruleAccFormaRebranding(infoContainer),
      ruleExternalPublicationStatus(),
      ruleNoH3InArticleBody(infoContainer),
      ruleLinksOpenInNewTab(infoContainer)
    ];

    const passedCount = findings.filter(f => f.passed).length;
    setSummary({ passed: passedCount, warnings: findings.length - passedCount });
    const ok = findings.every(f => f.passed);
    const note = PRODUCT_LOAD_NOTE ? ` (${PRODUCT_LOAD_NOTE})` : "";
    setMsg((ok ? "All checks passed." : "Some checks need verification.") + note);
    renderChecks(findings);
  }

  async function openAndScan() {
    const root = ensurePanelRoot();
    root.classList.remove("kcs-hidden");
    await runAudit();
  }

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg?.type === "KCS_OPEN_AND_SCAN") {
      openAndScan().then(() => sendResponse({ ok: true })).catch(() => sendResponse({ ok: false }));
      return true;
    }
  });
})();
