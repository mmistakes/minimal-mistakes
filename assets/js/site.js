/* Small progressive-enhancement script. The site works without it. */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Theme toggle (remembers the choice, falls back to the OS setting) ---- */
  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var current = root.getAttribute("data-theme");
      if (!current) {
        current = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      }
      var next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* ---- Mobile menu ---- */
  var header = document.querySelector(".site-header");
  var navBtn = document.getElementById("nav-toggle");
  if (header && navBtn) {
    navBtn.addEventListener("click", function () {
      var open = header.classList.toggle("is-open");
      navBtn.setAttribute("aria-expanded", open ? "true" : "false");
      navBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("is-open")) {
        header.classList.remove("is-open");
        navBtn.setAttribute("aria-expanded", "false");
        navBtn.focus();
      }
    });
  }

  /* ---- Links to other sites open in a new tab ---- */
  document.querySelectorAll("main a[href^='http'], .site-footer a[href^='http']").forEach(function (a) {
    if (a.hostname !== location.hostname) {
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
    }
  });

  /* ---- Scroll reveal + count-up numbers ---- */
  var reveals = document.querySelectorAll(".reveal");
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target) || reduceMotion) return;
    var start = null, dur = 900;
    el.textContent = "0";
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        var n = entry.target.querySelector("[data-count]");
        if (n) countUp(n);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---- Table of contents (pages with `toc: true`) ---- */
  var tocList = document.getElementById("toc-list");
  var source = document.querySelector("[data-toc-source]");
  if (tocList && source) {
    var heads = source.querySelectorAll("h2");
    var links = [];
    heads.forEach(function (h, i) {
      if (!h.id) h.id = "section-" + (i + 1);
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent;
      li.appendChild(a);
      tocList.appendChild(li);
      links.push({ a: a, h: h });
    });
    if (!heads.length) { tocList.parentNode.style.display = "none"; }
    if ("IntersectionObserver" in window && heads.length) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (l) { l.a.classList.toggle("is-active", l.h === entry.target); });
        });
      }, { rootMargin: "-90px 0px -70% 0px" });
      heads.forEach(function (h) { spy.observe(h); });
    }
  }

  /* ---- Gallery lightbox ---- */
  var box = document.getElementById("lightbox");
  if (box && typeof box.showModal === "function") {
    var boxImg = box.querySelector("img");
    var boxCap = box.querySelector("p");
    document.querySelectorAll("[data-full]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        boxImg.src = btn.getAttribute("data-full");
        boxImg.alt = btn.getAttribute("data-title") || "";
        boxCap.textContent = btn.getAttribute("data-caption") || "";
        box.showModal();
      });
    });
    box.addEventListener("click", function (e) { if (e.target === box || e.target.classList.contains("lightbox__close")) box.close(); });
  }
})();
