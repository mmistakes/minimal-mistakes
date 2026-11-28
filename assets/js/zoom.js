// Click (or press Enter on) a picture in an essay or project page to see it larger.
// Click again or press Esc to close. A picture that links to something other than an image
// (a report, another site) keeps behaving as a link.
(function () {
  var IMAGE = /\.(jpe?g|png|gif|webp|svg)(\?.*)?$/i;

  function zoomable(img) {
    var link = img.closest("a");
    return !link || IMAGE.test(link.getAttribute("href") || "");
  }

  function open(img) {
    var d = document.createElement("dialog"), big = document.createElement("img");
    d.className = "zoom";
    d.setAttribute("aria-label", "Enlarged picture");
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    d.appendChild(big);
    document.body.appendChild(d);
    d.addEventListener("click", function () { d.close(); });
    d.addEventListener("close", function () { d.remove(); });
    d.showModal();
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (typeof HTMLDialogElement !== "function") return;
    [].forEach.call(document.querySelectorAll(".piece figure.wide img"), function (img) {
      if (!zoomable(img)) return;
      img.classList.add("zoomable");
      var link = img.closest("a");
      if (!link) {   // unlinked pictures need to be reachable from the keyboard
        img.tabIndex = 0;
        img.setAttribute("role", "button");
        img.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(img); }
        });
      }
      img.addEventListener("click", function (e) {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // modified clicks still open a new tab
        e.preventDefault();
        open(img);
      });
      if (link && link.querySelectorAll("img").length === 1) {   // Enter on a focused picture link
        link.addEventListener("click", function (e) {
          if (e.detail === 0 && !e.defaultPrevented) { e.preventDefault(); open(img); }
        });
      }
    });
  });
})();
