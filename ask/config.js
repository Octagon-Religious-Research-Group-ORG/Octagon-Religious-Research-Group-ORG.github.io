/* The Ask page's one setting.
 *
 * Empty (today): the page looks answers up inside itself, in ORG's own published words (knowledge.js), and nothing
 * typed here leaves the page.
 * An https address (X.A.N.D.E.R.'s helper service, e.g. "https://xander-desk.vercel.app/api/ask"): the page sends each
 * question there and says so above the box. If the service fails, the page falls back to its own lookup and says that.
 * To turn it off again, empty it. This site has no build step: a commit to main publishes the change. */
window.ORG_ASK = { endpoint: "" };
