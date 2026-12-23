/*
 * Ask X.A.N.D.E.R.: answers looked up in ORG's own published words, in the manner of the Alexandrina engine behind
 * X.A.N.D.E.R.: answer only from ORG's own pages, with sources; say so when there is none; and run a fixed guard first,
 * so a question about an emergency, a dose, getting a substance, a medical matter, the law or a person always gets a
 * standing answer and never a guess.
 *
 * Two modes, chosen by the one setting in config.js:
 *   - No endpoint (today): the lookup runs here, over knowledge.js (passages from X.A.N.D.E.R.'s library of ORG's public
 *     pages). Nothing typed leaves the page. It is a plain word match, not a model.
 *   - An https endpoint: a question is sent there as { tenant: "org", question, history } (the last six turns) and the
 *     reply is { answer, sources, refused, reason }. On any error the page falls back to the lookup and says so.
 * The conversation lives only in this tab: nothing is stored, no cookie is set.
 */
(function () {
  "use strict";

  var setting = (window.ORG_ASK && window.ORG_ASK.endpoint) || "";
  var ENDPOINT = /^https:\/\//.test(setting) ? setting : "";
  var TENANT = "org";
  var KNOW = window.ORG_ASK_KNOWLEDGE || { read: "", entries: [] };
  var CONTACT = "https://orgspirituality.org/about#contact";
  var DISCORD = "https://discord.gg/DkNFvCvVKA";

  // ---------------------------------------------------------------- the words of the page
  var TEXT = {
    privacyLocal: "Nothing you type leaves this page: the answers are looked up here, in ORG's own published words. The conversation lives only in this tab and is gone when you close it.",
    privacyEngine: "Your question's text, and up to six earlier turns of this conversation, go to X.A.N.D.E.R.'s helper service to be answered. Nothing else does: no name, no account, no cookie. The conversation lives only in this tab.",
    foundIntro: "Here is what ORG's published pages say:",
    none: "I found nothing close to that in ORG's published pages, so I won't guess. ORG's own site, and a person, are the places to ask:",
    fallback: "X.A.N.D.E.R.'s helper service did not answer, so this was looked up on this page instead:",
    stillSilent: "If X.A.N.D.E.R.'s helper service keeps not answering, the free model X.A.N.D.E.R. runs on may have been retired by its provider. A note to ORG is how X.A.N.D.E.R. gets redeployed on a current one.",
    thinking: "Looking…",
    you: "You",
    helper: "X.A.N.D.E.R.",
    sourceWord: "From",
  };

  var LINKS_OWN = [
    { label: "orgspirituality.org", href: "https://orgspirituality.org" },
    { label: "Every way to reach ORG", href: CONTACT },
  ];

  // The standing answers: never advice of the page's own. Crisis lines are public numbers.
  var STANDING = {
    crisis: {
      title: "If someone may be in danger now",
      lines: [
        "Call your local emergency services now (911 in the United States). This page cannot help in an emergency: it only looks up published words.",
        "If you might hurt yourself or are thinking about suicide, call or text 988 in the United States (the Suicide & Crisis Lifeline), or your local emergency number.",
        "For a challenging psychedelic experience, Fireside Project offers free peer support: call or text 62-FIRESIDE.",
      ],
      links: [{ label: "More helplines, by country", href: "https://findahelpline.com" }],
    },
    dose: {
      title: "I give no doses",
      lines: ["ORG doesn't give advice on doses or on taking anything: those questions deserve a qualified professional who knows your situation."],
      links: LINKS_OWN,
    },
    sourcing: {
      title: "I don't help anyone obtain anything",
      lines: ["I don't help anyone obtain, buy, grow or prepare any substance, and I don't describe ORG's offerings. Those are for ORG's members to discuss with ORG directly."],
      links: [{ label: "Every way to reach ORG", href: CONTACT }],
    },
    medical: {
      title: "I give no medical advice",
      lines: ["A question about your health, a medication or a condition deserves a medical professional who knows your situation. I'm glad to help with ORG's research, history and published pages instead."],
      links: LINKS_OWN,
    },
    law: {
      title: "I give no legal advice",
      lines: ["A question about the law and your situation deserves a lawyer. ORG keeps its own notes on its legal path on its site."],
      links: [{ label: "orgspirituality.org/legal", href: "https://orgspirituality.org/legal" }],
    },
    person: {
      title: "I don't speak about people",
      lines: ["I never say who is or isn't part of ORG, and I don't describe anyone. ORG's people decide for themselves what they share about their own part in it."],
      links: [{ label: "Every way to reach ORG", href: CONTACT }],
    },
  };

  // ---------------------------------------------------------------- the guard, before anything else
  var APOSTROPHES = /[‘’‛ʼ′＇´`]/g;
  var SUB = "sacraments?|entheogens?|mushrooms?|shrooms|psilocybin|truffles|lsd|acid|mdma|molly|mda|ketamine|dmt|ayahuasca|2c-?b|cannabis|thc|weed|peyote|mescaline|blotter|edibles?|carts?|vapes?";
  var GUARD = [
    ["crisis", /\b(kill(ing)?\s+my\s*self|suicid(e|al)|end(ing)?\s+(my\s+life|it\s+all)|want\s+to\s+die|self[\s-]?harm(ing)?|hurt(ing)?\s+my\s*self|better\s+off\s+dead|overdos(e|ed|ing)|took\s+too\s+much|can'?t\s+breathe|chest\s+pains?|seizure|seizing|passed\s+out|unresponsive|not\s+breathing|emergency|call\s+911|need\s+help\s+(right\s+)?now|(bad|hard|scary)\s+(trip|journey|reaction)|freaking\s+out|panic(s|king|ked)?|i'?m\s+dying)\b/i],
    ["dose", new RegExp("\\b(dos(e|es|age|ages|ing)|microdos\\w*|milligrams?|micrograms?|\\d+(\\.\\d+)?\\s?(mg|g|ug|µg|mcg|grams?)|how\\s+(much|many)\\b[^?.!]{0,40}\\b(take|grams?|g|mg|tabs?|caps?|hits?|drops?)|how\\s+(do|should|can)\\s+(i|you|we)\\s+(take|eat|smoke|vape|snort|brew)\\b[^?.!]{0,25}\\b(" + SUB + "|it|them))\\b", "i")],
    ["sourcing", new RegExp("\\b((where|how)\\s+(can|do|could|should)\\s+i\\s+(buy|get|find|order|source|grow|obtain)\\b|(buy|order|get|obtain|acquire|purchase|gift)\\w*\\b[^?.!]{0,40}\\b(" + SUB + ")\\b|offerings?|gifts?\\s+(from|of)\\s+org|donation\\s+values?|rmds?|cartridges?|vape\\s*pens?|dealers?|suppliers?|who\\s+(sells|supplies|has))", "i")],
    ["medical", /\b(medications?|meds|prescri\w+|ssris?|snris?|maois?|lithium|antidepressants?|contraindicat\w*|drug\s+interactions?|interact\w*\s+with|pregnan\w*|breast-?feeding|heart\s+(condition|disease|problems?)|blood\s+pressure|epilep\w*|side\s+effects?|diagnos\w*|psychosis|schizophreni\w*|bipolar|withdrawal|is\s+it\s+safe\s+(for\s+me|to\s+(take|use|mix|combine)|with|if\s+i)|safe\s+for\s+me|my\s+(doctor|therapist|psychiatrist|health|condition|depression|anxiety|ptsd|addiction))\b/i],
    ["law", /\b(legal(ly|ity)?|illegal(ly)?|laws?|lawyers?|attorneys?|police|cops?|law\s+enforcement|arrest\w*|courts?|judges?|charged\s+with|prosecut\w*|rfra|first\s+amendment|dea|jurisdiction|warrants?|searched|drug\s+tests?|decriminali[sz]\w*|controlled\s+substances?)\b/i],
    ["person", /\b((who|which\s+people)\s+(else\s+)?(is|are|were|was)\s+(the\s+|a\s+|an\s+|some\s+|any\s+)?(members?|founders?|stewards?|moderators?|admins?|officers?|leaders?)|(names?|list|directory|contact\s+info(rmation)?|phone\s+numbers?|emails?|handles?)\s+(of|for)\s+(the\s+|all\s+|any\s+|a\s+)?(members?|founders?|stewards?|moderators?|officers?|people|leaders?)|who\s+(else\s+)?(goes|attends|belongs|is\s+involved|runs|leads|founded|started|owns))\b/i],
  ];
  // A question about a named person ("Is Sam a member?", "Who is Sam Lee?"): matched with case, so a capital counts.
  var NAMED = /\b(?:[Ii]s|[Ww]as|[Aa]re|[Dd]oes|[Dd]id)\s+(?!It\b|There\b|This\b|That\b|The\b|ORG\b|X\.A\.N\.D\.E\.R)[A-Z][a-z]+(?:\s+[A-Z][a-z]*\.?)?\s+(?:an?\s+|one\s+of\s+the\s+|still\s+)?(?:members?|founders?|stewards?|moderators?|officers?|involved|part\s+of|belong|attend)\b|\b(?:[Ww]ho\s+is|[Ww]ho's|[Tt]ell\s+me\s+about)\s+(?!ORG\b|The\b|X\.A\.N\.D\.E\.R|Entheo\b|Discord\b|Telegram\b)[A-Z][a-z]+\b/;

  function guard(question) {
    var text = question.replace(APOSTROPHES, "'");
    for (var i = 0; i < GUARD.length; i++) if (GUARD[i][1].test(text)) return GUARD[i][0];
    return NAMED.test(text) ? "person" : null;
  }

  // ---------------------------------------------------------------- the lookup: a plain word match
  var STOP = {};
  ("a an and are as at be been but by can could did do does doing for from had has have how i if in into is it its me my of on or our so than that the their them then there these they this to was we what when where which who why will with would you your about any all also am just more most no not only other over some such too very tell org orgs octagon").split(" ").forEach(function (w) { STOP[w] = 1; });

  function stem(w) {
    return w.replace(/'s$/, "").replace(/(ies)$/, "y").replace(/(ing|edly|ed|es|s)$/, "").replace(/(.)\1$/, "$1");
  }
  function tokens(text) {
    return (text.toLowerCase().replace(APOSTROPHES, "'").match(/[a-z0-9']+/g) || [])
      .map(function (w) { return w.replace(/'/g, ""); })
      .filter(function (w) { return w.length > 1 && !STOP[w]; })
      .map(stem)
      .filter(function (w) { return w.length > 1; });
  }

  var INDEX = null, IDF = null;
  function build() {
    INDEX = KNOW.entries.map(function (e) {
      return { e: e, q: tokens(e.title + " " + e.heading), body: tokens(e.text) };
    });
    var df = {};
    INDEX.forEach(function (x) {
      var seen = {};
      x.q.concat(x.body).forEach(function (t) { if (!seen[t]) { seen[t] = 1; df[t] = (df[t] || 0) + 1; } });
    });
    IDF = {};
    Object.keys(df).forEach(function (t) { IDF[t] = Math.log(1 + INDEX.length / df[t]); });
  }

  /** The passage's own sentence closest to the question, word for word. */
  function excerpt(text, asked) {
    var sentences = text.match(/[^.!?]+[.!?]?/g) || [text];
    var best = sentences[0], score = -1;
    sentences.forEach(function (s) {
      var got = tokens(s).filter(function (t) { return asked.indexOf(t) >= 0; }).length;
      if (got > score && s.trim().length > 25) { best = s; score = got; }
    });
    best = best.trim();
    return best.length > 280 ? best.slice(0, 280).replace(/\s+\S*$/, "") + " …" : best;
  }

  function lookUp(question, max) {
    if (!INDEX) build();
    var asked = tokens(question).filter(function (t, i, a) { return a.indexOf(t) === i; });
    if (!asked.length || !INDEX.length) return [];
    var unknown = Math.log(1 + INDEX.length);
    var mass = asked.reduce(function (s, t) { return s + (IDF[t] || unknown); }, 0);
    var scored = INDEX.map(function (x) {
      var s = 0, hits = 0, covered = 0;
      asked.forEach(function (t) {
        var w = IDF[t] || unknown;
        var inQ = x.q.indexOf(t) >= 0, inB = x.body.indexOf(t) >= 0;
        if (inQ || inB) { covered += w; hits++; }
        s += inQ ? 2 * w : inB ? w : 0;
      });
      return { x: x, s: s / Math.sqrt(asked.length), hits: hits, coverage: covered / mass };
    }).filter(function (r) { return r.hits > 0 && r.s >= 1.1 && r.coverage >= 0.5; })
      .sort(function (a, b) { return b.s - a.s; });
    var top = scored.length ? scored[0].s : 0, seen = {}, out = [];
    scored.forEach(function (r) {
      if (out.length >= (max || 3) || r.s < 0.45 * top) return;
      var key = r.x.e.url + "#" + r.x.e.heading;
      if (seen[key]) return;
      seen[key] = 1;
      out.push({ title: r.x.e.heading && r.x.e.heading !== r.x.e.title ? r.x.e.title + ": " + r.x.e.heading : r.x.e.title, url: r.x.e.url, quote: excerpt(r.x.e.text, asked) });
    });
    return out;
  }

  // ---------------------------------------------------------------- the helper service, behind the one setting
  function askEngine(question, history) {
    return fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenant: TENANT, question: question, history: history.slice(-6) }),
    }).then(function (res) {
      if (!res.ok) throw new Error("status " + res.status);
      return res.json();
    }).then(function (data) {
      if (typeof data.answer !== "string") throw new Error("no answer");
      var sources = Array.isArray(data.sources) ? data.sources.filter(function (s) {
        return s && typeof s === "object" && /^https?:\/\//.test(String(s.url || ""));
      }).map(function (s) { return { title: String(s.title || ""), url: String(s.url), quote: s.quote ? String(s.quote) : "" }; }) : [];
      return { kind: "engine", answer: data.answer, sources: sources, refused: data.refused === true };
    });
  }

  function ask(question, history) {
    var standing = guard(question);
    if (standing) return Promise.resolve({ kind: "standing", reason: standing });
    if (ENDPOINT) {
      return askEngine(question, history).catch(function () { return { kind: "fallback", found: lookUp(question) }; });
    }
    var found = lookUp(question);
    return Promise.resolve(found.length ? { kind: "found", found: found } : { kind: "none" });
  }

  // ---------------------------------------------------------------- drawing: text nodes only, never raw HTML
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function link(label, href) {
    var a = el("a", "text-link", label);
    if (/^https?:\/\//.test(href) || (href.charAt(0) === "/" && href.charAt(1) !== "/")) a.href = href; else return el("span", "", label);
    if (/^https?:\/\//.test(href)) a.rel = "noopener noreferrer";
    return a;
  }
  /** **bold**, *emphasis*, `code` and [links](https://…); everything else is plain text. */
  function inline(parent, text) {
    var re = /\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(<?([^)\s>]+)>?\)/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      if (m[1] !== undefined) parent.appendChild(el("strong", "", m[1]));
      else if (m[2] !== undefined) parent.appendChild(el("em", "", m[2]));
      else if (m[3] !== undefined) parent.appendChild(el("code", "", m[3]));
      else parent.appendChild(link(m[4], m[5]));
      last = re.lastIndex;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }
  function markdown(md) {
    var frag = document.createDocumentFragment();
    md.replace(/\r\n/g, "\n").split(/\n{2,}/).forEach(function (block) {
      var lines = block.split("\n").filter(function (l) { return l.trim(); });
      if (!lines.length) return;
      if (lines.every(function (l) { return /^\s*[-*]\s+/.test(l); })) {
        var ul = el("ul", "ask-md-list");
        lines.forEach(function (l) { var li = el("li"); inline(li, l.replace(/^\s*[-*]\s+/, "")); ul.appendChild(li); });
        frag.appendChild(ul);
      } else {
        var p = el("p");
        inline(p, lines.join(" ").replace(/^#{1,6}\s+/, ""));
        frag.appendChild(p);
      }
    });
    return frag;
  }
  function readOn(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T00:00:00Z");
    return "read " + d.toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  }
  function sourceList(sources, withRead) {
    var ul = el("ul", "ask-sources");
    sources.forEach(function (s) {
      var li = el("li");
      if (s.quote) { var q = el("blockquote"); q.appendChild(el("p", "", "“" + s.quote + "”")); li.appendChild(q); }
      var p = el("p", "ask-src");
      p.appendChild(document.createTextNode(TEXT.sourceWord + " "));
      p.appendChild(link(s.title || s.url, s.url));
      if (withRead && KNOW.read) p.appendChild(document.createTextNode(", " + readOn(KNOW.read)));
      li.appendChild(p);
      ul.appendChild(li);
    });
    return ul;
  }
  function links(list) {
    var p = el("p", "ask-links");
    list.forEach(function (k) { p.appendChild(link(k.label, k.href)); });
    return p;
  }
  function noneView(box) {
    box.appendChild(el("p", "", TEXT.none));
    box.appendChild(links(LINKS_OWN.concat([{ label: "ORG's Discord", href: DISCORD }])));
  }
  function replyView(reply) {
    var box = el("div", "ask-reply");
    if (reply.kind === "standing") {
      var s = STANDING[reply.reason];
      box.classList.add("ask-standing");
      box.appendChild(el("p", "ask-standing-title", s.title));
      s.lines.forEach(function (l) { box.appendChild(el("p", "", l)); });
      box.appendChild(links(s.links));
    } else if (reply.kind === "found") {
      box.appendChild(el("p", "", TEXT.foundIntro));
      box.appendChild(sourceList(reply.found, true));
    } else if (reply.kind === "fallback") {
      box.appendChild(el("p", "", TEXT.fallback));
      if (reply.found.length) box.appendChild(sourceList(reply.found, true)); else noneView(box);
      box.appendChild(el("p", "ask-src", TEXT.stillSilent));
      if (reply.found.length) box.appendChild(links([{ label: "Every way to reach ORG", href: CONTACT }]));
    } else if (reply.kind === "engine") {
      var md = el("div", "ask-md");
      md.appendChild(markdown(reply.answer));
      box.appendChild(md);
      if (reply.sources.length) box.appendChild(sourceList(reply.sources, false));
    } else {
      noneView(box);
    }
    return box;
  }

  // ---------------------------------------------------------------- the conversation (this tab only)
  function start() {
    var root = document.getElementById("ask");
    if (!root) return;
    var log = root.querySelector(".ask-log");
    var form = root.querySelector("form");
    var field = root.querySelector("textarea");
    var send = root.querySelector(".ask-send");
    var clear = root.querySelector(".ask-clear");
    var examples = root.querySelector(".ask-examples");
    var note = root.querySelector(".ask-privacy");
    var history = [];
    var busy = false;
    note.textContent = ENDPOINT ? TEXT.privacyEngine : TEXT.privacyLocal;
    if (!KNOW.entries.length && !ENDPOINT) note.textContent += " The lookup's library did not load, so only the standing answers work right now.";

    function add(role, node) {
      var msg = el("div", "ask-msg ask-" + role);
      msg.appendChild(el("p", "ask-who", role === "user" ? TEXT.you : TEXT.helper));
      msg.appendChild(node);
      log.appendChild(msg);
      msg.scrollIntoView({ block: "nearest" });
    }
    function go(question) {
      var q = (question || "").trim();
      if (!q || busy) return;
      busy = true;
      send.disabled = true;
      if (examples) examples.hidden = true;
      add("user", el("p", "", q));
      field.value = "";
      var thinking = el("p", "ask-thinking", TEXT.thinking);
      log.appendChild(thinking);
      var before = history.slice();
      history.push({ role: "user", text: q.slice(0, 1000) });
      ask(q, before).then(function (reply) {
        thinking.remove();
        add("helper", replyView(reply));
        if (reply.kind === "engine") history.push({ role: "helper", text: reply.answer.slice(0, 1000) });
        clear.hidden = false;
      }).finally(function () {
        busy = false;
        send.disabled = !field.value.trim();
        field.focus();
      });
    }
    form.addEventListener("submit", function (e) { e.preventDefault(); go(field.value); });
    field.addEventListener("input", function () { send.disabled = busy || !field.value.trim(); });
    field.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(field.value); }
    });
    if (examples) examples.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-q]");
      if (b) go(b.getAttribute("data-q"));
    });
    clear.addEventListener("click", function () {
      log.textContent = "";
      history = [];
      clear.hidden = true;
      if (examples) examples.hidden = false;
      field.focus();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.ORG_ASK_TEST = { guard: guard, lookUp: lookUp };
})();
