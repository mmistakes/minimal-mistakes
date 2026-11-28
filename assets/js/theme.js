// Embed mode: project pages shown inside the portfolio pop-up (?embed=1) hide the site bar and footer.
(function () {
  if (!/[?&]embed=1/.test(location.search)) return;
  document.documentElement.classList.add("embed");
  document.addEventListener("DOMContentLoaded", function () {
    [].forEach.call(document.querySelectorAll("a[href]"), function (a) {
      var h = a.getAttribute("href");
      if (!a.target && h.charAt(0) !== "#" && !/^(mailto:|tel:)/.test(h)) a.target = "_top";
    });
  });
})();
// Light switch. The theme follows the viewer's own clock: day from 06:00 to 18:00, night otherwise.
// A choice made with the switch is remembered until the next changeover, then the clock takes over again.
(function () {
  var root = document.documentElement, key = "theme", DAY_FROM = 6, NIGHT_FROM = 18;
  var chosen = null; // used when the browser blocks storage

  function byClock() {
    var h = new Date().getHours();
    return h >= DAY_FROM && h < NIGHT_FROM ? "light" : "dark";
  }
  function nextChange() {
    var t = new Date(), h = t.getHours();
    if (h >= NIGHT_FROM) t.setDate(t.getDate() + 1);
    t.setHours(h >= DAY_FROM && h < NIGHT_FROM ? NIGHT_FROM : DAY_FROM, 0, 0, 0);
    return t.getTime();
  }
  function choice() {
    try {
      var c = JSON.parse(localStorage.getItem(key));
      if (c && (c.theme === "light" || c.theme === "dark")) return c;
    } catch (e) {}
    return chosen;
  }
  function apply() {
    var c = choice(), theme = c && Date.now() < c.until ? c.theme : byClock();
    if (root.getAttribute("data-theme") !== theme) root.setAttribute("data-theme", theme);
    var btn = document.getElementById("switch");
    if (btn) btn.setAttribute("aria-pressed", theme === "light");
  }

  apply(); // before the page is drawn, so there is no flash of the wrong theme
  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("switch");
    if (btn) btn.addEventListener("click", function () {
      chosen = { theme: root.getAttribute("data-theme") === "dark" ? "light" : "dark", until: nextChange() };
      try { localStorage.setItem(key, JSON.stringify(chosen)); } catch (e) {}
      apply();
    });
    apply();
  });
  // Keep an open page current: at the changeover, on returning to the tab, and when another tab changes it.
  setInterval(apply, 60000);
  document.addEventListener("visibilitychange", apply);
  window.addEventListener("storage", apply);
})();
