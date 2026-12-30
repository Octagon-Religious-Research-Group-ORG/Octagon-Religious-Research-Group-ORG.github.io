/*
 * The look and the one button for ORG's quiet pages at this address: the reading room, the procedures and the desks.
 * They take the tones and the sheet of light from the portal (arrival/org.css and arrival/sheet.css) and this one
 * file, and not the whole welcome kit: no welcome opens on them, and there is no menu of settings.
 *
 * The look is the visitor's own: the one chosen on the portal, the calendar or the record is read before the page is
 * drawn, and dark comes first for someone who has chosen none. Pressing the button keeps the choice where the kit
 * keeps it (org-experience), so every page here follows. After "no" on the cookie's card, or with the browser's Global
 * Privacy Control signal, the press changes this page and nothing is kept.
 *
 * To use it, in <head>, after the page's own styles:
 *   <link rel="stylesheet" href="/arrival/org.css"> <link rel="stylesheet" href="/arrival/sheet.css">
 *   <script src="/arrival/shelf.js"></script>
 * The button stands in the element marked data-org-look, or, with the class org-look-corner, at the end of the page's
 * body. If these files do not load, the page keeps its own plain look: it takes the kit's tones only under
 * :root[data-theme], which this file sets.
 */
(function () {
  "use strict";
  var KEY = "org-experience";
  var root = document.documentElement;
  var NAMES = { night: "Night Sanctuary", prism: "Prism Light", stone: "Stone & Lapis" }; // arrival/org.js, modes
  var here = null; // the choice on this page alone, when nothing may be kept
  var button;

  function mayKeep() {
    try {
      return navigator.globalPrivacyControl !== true && localStorage.getItem(KEY + ":remember") !== "no";
    } catch (e) {
      return false;
    }
  }
  function kept() {
    try {
      var found = mayKeep() && JSON.parse(localStorage.getItem(KEY));
      return found && typeof found === "object" ? found : {};
    } catch (e) {
      return {};
    }
  }
  function asks(query) {
    return !!(window.matchMedia && matchMedia(query).matches);
  }
  // The kit's fourth light follows the day.
  function themeOf(light) {
    if (light === "day") {
      var h = new Date().getHours();
      return h >= 5 && h < 11 ? "prism" : h >= 11 && h < 17 ? "stone" : "night";
    }
    return NAMES[light] ? light : "night";
  }
  function wear() {
    var state = kept();
    root.setAttribute("data-theme", themeOf(here || state.light));
    root.setAttribute("data-contrast", (state.contrast || (asks("(prefers-contrast: more)") ? "more" : "")) === "more" ? "more" : "standard");
    root.setAttribute("data-motion", state.motion || (asks("(prefers-reduced-motion: reduce)") ? "still" : "gentle"));
    name();
  }
  function next() {
    return root.getAttribute("data-theme") === "night" ? "prism" : "night";
  }
  function name() {
    if (!button) return;
    button.setAttribute("aria-label", NAMES[next()]);
    button.title = NAMES[next()];
  }
  function press() {
    here = next();
    if (mayKeep()) {
      var state = kept();
      state.light = here;
      state.chosen = true;
      state.reading = "off"; // reading mode is a preset of the kit's: another light leaves it
      state.before = null;
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
        here = null;
      } catch (e) {}
    }
    wear();
  }
  function mount() {
    if (document.querySelector(".org-look")) return;
    var place = document.querySelector("[data-org-look]");
    button = document.createElement("button");
    button.type = "button";
    button.className = "org-look" + (place ? "" : " org-look-corner");
    // the same drawing as arrival/sheet.js
    button.innerHTML =
      '<svg class="to-dark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/></svg>' +
      '<svg class="to-light" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>';
    button.addEventListener("click", press);
    (place || document.body).appendChild(button);
    name();
  }

  wear(); // before the first paint
  window.addEventListener("storage", function (e) {
    if (e.key === KEY || e.key === null) wear();
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
