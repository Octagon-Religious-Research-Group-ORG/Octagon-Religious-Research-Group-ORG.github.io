/*
 * What this site remembers: the one list of everything octagon-religious-research-group-org.github.io keeps on a visitor's device, by its
 * real name in the browser's storage, and every word on the card the cookie in the corner opens. The pattern
 * and its two rules: my-template patterns/the-cookie/README.md.
 *
 * Everything here is kept by the welcome kit (arrival/arrival.js, 1.6), which this site shares with its record
 * of changes. Before this site keeps anything new, the name goes here first, and
 *   python3 -I cookie/check-remembers.py .
 * must still print ok. Other sites at this address were read on 12 December 2026.
 */
window.REMEMBERS = {
  prefix: "org-",
  address: "octagon-religious-research-group-org.github.io",
  items: [
    {
      key: "org-experience",
      shown: false,
      name: "Your light and motion",
      text: "The light, motion and contrast you chose, reading mode and the size of the words, and which of this address's welcomes you have seen, so each page arrives the way you left it."
    },
    {
      key: "org-experience:visits",
      shown: false,
      name: "Your last visit",
      text: "When pages here were last opened on this device, and what was new then, so the header can show what is new since."
    },
    {
      key: "org-experience:langnote:*",
      store: "session",
      shown: false,
      name: "A note already given",
      text: "That this visit has been told once that a page's own words are not translated yet. Kept in this tab only, until it closes."
    },
    {
      key: "org-light",
      name: "The light, from an earlier version",
      text: "The light chosen before the welcome kit came, read once so the choice carries over. Nothing here writes it any more.",
      shown: true
    },
    {
      key: "org-motion",
      name: "The motion, from an earlier version",
      text: "The motion chosen before the welcome kit came, read once so the choice carries over. Nothing here writes it any more.",
      shown: true
    }
  ],
  answer: {
    key: "org-experience:remember",
    shown: true,
    name: "Your answer",
    text: "Kept only if you ask this site not to remember: the one word “no”. While it is there, the site keeps nothing else."
  },
  beside: [
    {
      title: "Shared with the record of changes",
      lead: "The record of changes at this address wears the same welcome kit, so the items above are kept by its pages too, and they follow the same answer. Its welcome and this site's are kept apart: seeing one never hides the other."
    },
    {
      title: "Other pages at this address",
      lead: "The reading room, the procedures and the legal pages at this address keep nothing. X.A.N.D.E.R.'s feedback desk keeps a sign-in here for up to seven days, if you sign in there (xander-web-session). It is not on this list, and the button here does not clear it: the desk's own Sign out does."
    }
  ],
  writers: {
    "arrival/arrival.js": "the welcome kit (1.6): keeps the items above, and nothing after “no” or with Global Privacy Control"
  },
  loadsFrom: [
    {
      host: "fonts.googleapis.com",
      what: "the stylesheet for the typefaces"
    },
    {
      host: "fonts.gstatic.com",
      what: "the typeface files"
    },
    {
      host: "unpkg.com",
      what: "the icon set (Phosphor)"
    },
    {
      host: "cdn.jsdelivr.net",
      what: "on the giving and pledge pages only, when used: the wallet kit and the signature check"
    },
    {
      host: "github.com",
      what: "the pictures of the people who made changes, when the welcome guide shows them"
    }
  ],
  words: {
    label: "What this site remembers",
    title: "What this site remembers",
    lead: "Everything this site keeps is kept on this device, in this browser's own storage, under the names below. There is nothing else.",
    sent: "Some files come from elsewhere, and only files: the typefaces from Google Fonts (fonts.googleapis.com and fonts.gstatic.com), the icons from unpkg.com, and the pictures of the people who made changes from GitHub. On the giving and pledge pages, connecting a wallet or checking a signature loads its tools from cdn.jsdelivr.net, only when you press it, and a wallet then talks to its own services. Your browser asks those addresses for files as it would for any page, so they can see that a page asked. Nothing else is sent: there are no trackers, no analytics and no forms, and no cookies are set. The cookie in the corner is a drawing.",
    ask: "Ask this site not to remember",
    asked: "Done. The site has cleared everything above, and from now on it keeps only your answer. Every visit starts in the site's own light, and its welcome is offered once a visit.",
    standing: "This site has been asked not to remember. It keeps only your answer.",
    undo: "Let this site remember again",
    undone: "The site remembers again: your light and motion as they stand now.",
    signal: "This browser sends the Global Privacy Control signal. The site takes that as the same answer: it has cleared everything above and keeps nothing, not even the answer. Every visit starts in the site's own light, and its welcome is offered once a visit."
  }
};
