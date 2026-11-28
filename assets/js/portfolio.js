// Portfolio page behaviour. Layout A: Type + Theme filters (state in the URL hash, e.g. #work/healthcare).
// Layout B: Work / Personal tabs (#work, #personal). Without JavaScript every card is visible.
(function () {
  var TYPES = ["all", "work", "personal"];

  // ---- Layout A: filters ----
  var cards = [].slice.call(document.querySelectorAll(".pf-card"));
  var filters = document.querySelector(".pf-filters");
  if (filters) {
    var state = { type: "all", theme: "all" };
    var n = document.getElementById("pf-n");
    var empty = document.querySelector(".pf-empty");
    var clears = [].slice.call(document.querySelectorAll(".pf-clear"));
    var themeKeys = [].map.call(document.querySelectorAll("[data-filter-theme]"), function (b) { return b.getAttribute("data-filter-theme"); });

    function fromHash() {
      state = { type: "all", theme: "all" };
      location.hash.replace("#", "").split("/").forEach(function (tok) {
        if (TYPES.indexOf(tok) > -1) state.type = tok;
        else if (themeKeys.indexOf(tok) > -1) state.theme = tok;
      });
    }
    function toHash() {
      var parts = [];
      if (state.type !== "all") parts.push(state.type);
      if (state.theme !== "all") parts.push(state.theme);
      var h = parts.length ? "#" + parts.join("/") : location.pathname.split("/").pop();
      try { history.replaceState(null, "", h); } catch (e) {}
    }
    function render() {
      // Theme chips adjust to the selected type: only themes that have a project in that type stay visible.
      var avail = {};
      cards.forEach(function (c) {
        if (state.type === "all" || c.getAttribute("data-type") === state.type)
          c.getAttribute("data-themes").split(" ").forEach(function (t) { avail[t] = true; });
      });
      [].forEach.call(document.querySelectorAll("[data-filter-theme]"), function (b) {
        var k = b.getAttribute("data-filter-theme");
        b.hidden = k !== "all" && !avail[k];
      });
      if (state.theme !== "all" && !avail[state.theme]) { state.theme = "all"; toHash(); }
      var shown = 0;
      cards.forEach(function (c) {
        var ok = (state.type === "all" || c.getAttribute("data-type") === state.type) &&
                 (state.theme === "all" || c.getAttribute("data-themes").split(" ").indexOf(state.theme) > -1);
        c.hidden = !ok; if (ok) shown++;
      });
      [].forEach.call(document.querySelectorAll("[data-filter-type]"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-filter-type") === state.type); });
      [].forEach.call(document.querySelectorAll("[data-filter-theme]"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-filter-theme") === state.theme); });
      n.textContent = shown;
      var active = state.type !== "all" || state.theme !== "all";
      clears.forEach(function (c) { if (!c.closest(".pf-empty")) c.hidden = !active; });
      empty.hidden = shown !== 0;
    }
    filters.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-filter-type")) state.type = b.getAttribute("data-filter-type");
      else if (b.hasAttribute("data-filter-theme")) state.theme = b.getAttribute("data-filter-theme");
      else if (b.classList.contains("pf-clear")) state = { type: "all", theme: "all" };
      else return;
      toHash(); render();
    });
    empty.addEventListener("click", function (e) { if (e.target.closest(".pf-clear")) { state = { type: "all", theme: "all" }; toHash(); render(); } });
    window.addEventListener("hashchange", function () { fromHash(); render(); });
    fromHash(); render();
  }

  // ---- Layout B: tabs ----
  var tabs = [].slice.call(document.querySelectorAll(".pf-tab"));
  if (tabs.length) {
    var select = function (id) {
      tabs.forEach(function (t) {
        var on = t.id === "tab-" + id;
        t.setAttribute("aria-selected", on);
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
    };
    tabs.forEach(function (t) {
      t.addEventListener("click", function () { var id = t.id.replace("tab-", ""); select(id); try { history.replaceState(null, "", "#" + id); } catch (e) {} });
    });
    var h = location.hash.replace("#", ""); select(h === "personal" ? "personal" : "work");
  }
  // ---- Pop-up: open a project over the portfolio; "open in new tab" stays available ----
  var dlg = document.querySelector(".pf-dlg");
  if (dlg && typeof dlg.showModal === "function") {
    var frame = dlg.querySelector(".pf-dlg__frame"), ttl = dlg.querySelector(".pf-dlg__title"),
        tab = dlg.querySelector(".pf-dlg__tab"), loading = dlg.querySelector(".pf-dlg__loading");
    var openProject = function (href, title) {
      loading.hidden = false;
      ttl.textContent = title; tab.href = href;
      frame.title = title + " (project page)";
      frame.src = href + (href.indexOf("?") > -1 ? "&" : "?") + "embed=1";
      dlg.showModal();
      // Visitor counts (GoatCounter) skip framed pages, so record the view here, under the project's own address.
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: new URL(href, location.href).pathname, title: title });
      }
    };
    frame.addEventListener("load", function () { if (frame.getAttribute("src") !== "about:blank") loading.hidden = true; });
    document.addEventListener("click", function (e) {
      var a = e.target.closest(".pf-card a");
      if (!a) {   // a click elsewhere on a card opens its main project (unless the reader is selecting text)
        var hit = e.target.closest(".pf-card");
        if (hit && !e.target.closest("button") && !String(window.getSelection())) a = hit.querySelector("h3 a");
      }
      if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // let modified clicks open a new tab
      e.preventDefault();
      var card = a.closest(".pf-card"), title = a.textContent;
      if (a.closest(".pf-more")) title = a.textContent + " · " + card.querySelector("h3").textContent;
      openProject(a.getAttribute("href"), title);
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest(".close")) dlg.close(); });
    dlg.addEventListener("close", function () { frame.src = "about:blank"; });
  }
})();
