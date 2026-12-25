/*
 * One press between the light and the dark look, as at the foot of orgspirituality.org: from any light to Night
 * Sanctuary, and from Night Sanctuary back to Prism Light. It asks the welcome kit to make the change, so the choice is
 * kept where the kit already keeps it (org-experience), under the same answer in the cookie's card; this file keeps
 * nothing. It stands in the dock at the foot, or in the element a page marks data-org-look. The button is named by the kit's own swatches, so it speaks the visitor's language. Load after arrival.js.
 */
(function () {
  var root = document.documentElement;
  var LIGHT = "prism";
  var DARK = "night";
  var button;

  function next() {
    return root.getAttribute("data-theme") === DARK ? LIGHT : DARK;
  }
  function name() {
    var id = next();
    var swatch = document.querySelector('arrival-controls [data-arr-swatch="' + id + '"]');
    var mode = ((window.ARRIVAL || {}).modes || []).filter(function (m) { return m.id === id; })[0];
    var label = (swatch && swatch.getAttribute("aria-label")) || (mode && mode.name) || id;
    if (button.getAttribute("aria-label") === label) return;
    button.setAttribute("aria-label", label);
    button.title = label;
  }
  function mount() {
    var tools = document.querySelector("arrival-controls");
    var place = document.querySelector("[data-org-look]") || document.querySelector(".foot");
    if (!tools || !place || !window.Arrival || document.querySelector(".org-look")) return;
    button = document.createElement("button");
    button.type = "button";
    button.className = "org-look";
    button.innerHTML =
      '<svg class="to-dark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/></svg>' +
      '<svg class="to-light" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>';
    button.addEventListener("click", function () {
      window.Arrival.set({ light: next() });
    });
    place.appendChild(button);
    name();
    window.addEventListener("arrival:change", function () { setTimeout(name, 0); });
    new MutationObserver(name).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    new MutationObserver(name).observe(tools, { childList: true }); // the kit draws its tools again in another language
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
