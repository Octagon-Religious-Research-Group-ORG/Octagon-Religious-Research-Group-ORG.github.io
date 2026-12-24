/* The give window: every "Donate" link at the foot of a page opens the ways to give in a window over
   that page. The ways are the ones /donate/ shows, read from the same place (arrival/org.js: donate.give
   and donate.disclaimer), so the two can't differ. Each is a link to a page the home itself
   publishes, or a kept place that says plainly there is no way to give yet: this site takes no payment and
   holds nothing.

   It stays a link first. Without JavaScript, or if the arrival kit didn't load, or with Cmd, Ctrl, Shift or
   Alt held, the link goes to /donate/ as it always did. The window itself is the kit's own dialog
   (Arrival.dialog): focus moves in and stays in, Esc, the X and a press outside close it, and focus goes
   back to the link. Its few words are in org.js (donate.window), in every language org.js has.

   Load it with defer, on every page with a footer. Its few styles are in site.css. */
(function () {
  var doc = document;
  var current = null;
  var FOOT = ".universal-footer a[href], .foot a[href], arrival-footer a[href]";

  function isGive(a) {
    return a.origin === location.origin && /^\/donate\/?$/.test(a.pathname) && !a.hash;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function icon(name) {
    return '<i class="ph ph-' + esc(name) + '" aria-hidden="true"></i>';
  }
  // The address as people read it, so a visitor sees where each link leads.
  function plain(href) {
    try {
      var u = new URL(href);
      return (u.host + u.pathname).replace(/^www\./, "").replace(/\/$/, "");
    } catch (e) {
      return "";
    }
  }
  function config() {
    var A = window.Arrival;
    var D = A && A.dialog && A.config && A.config.donate;
    return D && D.window && D.give && D.give.length ? D : null;
  }

  function html(D) {
    var w = D.window;
    var note = D.disclaimer;
    var ways = D.give.map(function (g, i) {
      return (
        '<li class="arr-give-card arr-shape' + (i ? "" : " is-primary") + '"><h3>' + icon(g.icon || "heart") + esc(g.label) + "</h3>" +
        (g.note ? "<p>" + g.note + "</p>" : "") +
        (g.href
          ? '<a class="arr-btn ' + (i ? "arr-btn-quiet" : "arr-btn-primary") + ' arr-shape" href="' + esc(g.href) + '" rel="noopener">' + esc(g.action || g.label) + icon("arrow-square-out") + "</a>" +
            '<span class="arr-path-where">' + esc(plain(g.href)) + "</span>"
          : '<p class="arr-placeholder arr-shape">' + icon("note-pencil") + "<span>" + esc(g.placeholder) + "</span></p>") +
        "</li>"
      );
    }).join("");
    return (
      '<ul class="give-window-ways" role="list">' + ways + "</ul>" +
      (note ? '<aside class="arr-disclaimer arr-shape" aria-label="' + esc(note.title) + '"><p class="arr-disclaimer-h">' + icon("info") + esc(note.title) + "</p><p>" + note.text + "</p></aside>" : "") +
      // On /donate/ itself the page is already behind the window.
      (/^\/donate\/?$/.test(location.pathname) ? "" : '<p class="give-window-more">' + esc(w.more) + ' <a href="/donate/">' + esc(w.page) + "</a></p>")
    );
  }

  function openWindow(link, D) {
    if (current) current.el.remove();
    // Safari doesn't focus a link on a click, and focus comes back to whatever had it.
    link.focus({ preventScroll: true });
    current = window.Arrival.dialog({ title: D.window.title, eyebrow: D.window.eyebrow, html: html(D), cls: "give-window" });
    current.show();
  }

  // Tell a screen reader that the link opens a window. The kit draws its footer again when the
  // language changes, so its links are marked again too.
  function mark() {
    var on = !!config();
    doc.querySelectorAll(FOOT).forEach(function (a) {
      if (on && isGive(a) && !a.hasAttribute("aria-haspopup")) a.setAttribute("aria-haspopup", "dialog");
    });
  }

  doc.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(FOOT);
    if (!a || !isGive(a) || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var D = config();
    if (!D) return;
    e.preventDefault();
    openWindow(a, D);
  });
  mark();
  doc.querySelectorAll("arrival-footer").forEach(function (f) {
    new MutationObserver(mark).observe(f, { childList: true, subtree: true });
  });
})();
