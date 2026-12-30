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
      lead: "The legal pages at this address keep nothing. The reading room, the procedures and the pages of X.A.N.D.E.R. and C.A.T.A.L.Y.S.T. keep one thing, your light, under the first name above, and follow the same answer. X.A.N.D.E.R.'s feedback desk also keeps a sign-in here for up to seven days, if you sign in there (xander-web-session). It is not on this list, and the button here does not clear it: the desk's own Sign out does. The calendar (/calendar/) keeps one thing, the view you last chose there (org-calendar-view), says so in its own foot and forgets it from there; the button here clears it too."
    }
  ],
  writers: {
    "arrival/arrival.js": "the welcome kit (1.7): keeps the items above, and nothing after “no” or with Global Privacy Control",
    "arrival/shelf.js": "the light and the one button on ORG's quieter pages at this address: keeps your light under the first name above, and nothing after “no” or with Global Privacy Control",
    "arrival/check-mode-light.mjs": "no page loads it: the measuring tool for the power mode, which sets a look in its own test browser. The power mode itself keeps nothing"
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
    },
    {
      host: "avatars.githubusercontent.com",
      what: "the same pictures: GitHub sends the browser here for them"
    }
  ],
  words: {
    label: "What this site remembers",
    title: "What this site remembers",
    lead: "Everything this site keeps is kept on this device, in this browser's own storage, under the names below. There is nothing else.",
    sent: "Only files come from the addresses above. Your browser asks them for the files as it would for any page, so they can see that a page asked. On the giving and pledge pages, the wallet tools load only when you press to connect a wallet or check a signature, and a wallet then talks to its own services. Nothing else is sent: there are no trackers, no analytics and no forms, and no cookies are set. The cookie in the corner is a drawing.",
    ask: "Ask this site not to remember",
    asked: "Done. The site has cleared everything above, and from now on it keeps only your answer. Every visit starts in the site's own light, and its welcome is offered once a visit.",
    standing: "This site has been asked not to remember. It keeps only your answer.",
    undo: "Let this site remember again",
    undone: "The site remembers again: your light and motion as they stand now.",
    signal: "This browser sends the Global Privacy Control signal. The site takes that as the same answer: it has cleared everything above and keeps nothing, not even the answer. Every visit starts in the site's own light, and its welcome is offered once a visit."
  },
  /* The card in the site's other languages (pass two, 13 December 2026). Written with an AI's help and not yet
     read by someone who speaks each as their own, like the kit's own words (reviewed: false). */
  i18n: {
    es: {
      words: {
        label: "Lo que este sitio recuerda",
        title: "Lo que este sitio recuerda",
        lead: "Todo lo que este sitio guarda se guarda en este dispositivo, en el almacenamiento propio de este navegador, con los nombres de abajo. No hay nada más.",
        sent: "De las direcciones de arriba solo llegan archivos. Tu navegador se los pide como lo haría con cualquier página, así que pueden ver que una página los pidió. En las páginas para donar y para el compromiso, las herramientas de la billetera se cargan solo cuando pulsas para conectar una billetera o comprobar una firma, y la billetera habla entonces con sus propios servicios. No se envía nada más: no hay rastreadores, ni analítica, ni formularios, y no se guarda ninguna cookie. La galleta del rincón es un dibujo.",
        ask: "Pedir a este sitio que no recuerde",
        asked: "Hecho. El sitio ha borrado todo lo de arriba y, desde ahora, solo guarda tu respuesta. Cada visita empieza con la luz propia del sitio, y su bienvenida se ofrece una vez por visita.",
        standing: "Se ha pedido a este sitio que no recuerde. Solo guarda tu respuesta.",
        undo: "Dejar que este sitio vuelva a recordar",
        undone: "El sitio vuelve a recordar: tu luz y tu movimiento tal como están ahora.",
        signal: "Este navegador envía la señal Global Privacy Control. El sitio la toma como la misma respuesta: ha borrado todo lo de arriba y no guarda nada, ni siquiera la respuesta. Cada visita empieza con la luz propia del sitio, y su bienvenida se ofrece una vez por visita."
      },
      items: {
        "org-experience": { name: "Tu luz y tu movimiento", text: "La luz, el movimiento y el contraste que elegiste, el modo de lectura y el tamaño de las letras, y cuáles de las bienvenidas de esta dirección ya viste, para que cada página llegue como la dejaste." },
        "org-experience:visits": { name: "Tu última visita", text: "Cuándo se abrieron por última vez páginas de aquí en este dispositivo, y qué era nuevo entonces, para que el encabezado muestre lo que es nuevo desde entonces." },
        "org-experience:langnote:*": { name: "Un aviso ya dado", text: "Que en esta visita ya se avisó una vez de que el texto propio de una página aún no está traducido. Se guarda solo en esta pestaña, hasta que se cierre." },
        "org-light": { name: "La luz, de una versión anterior", text: "La luz elegida antes de que llegara el kit de bienvenida, leída una vez para que la elección se conserve. Ya nada aquí la escribe." },
        "org-motion": { name: "El movimiento, de una versión anterior", text: "El movimiento elegido antes de que llegara el kit de bienvenida, leído una vez para que la elección se conserve. Ya nada aquí lo escribe." },
        "org-experience:remember": { name: "Tu respuesta", text: "Se guarda solo si pides a este sitio que no recuerde: la única palabra “no”. Mientras esté ahí, el sitio no guarda nada más." }
      },
      loadsFrom: {
        "fonts.googleapis.com": "la hoja de estilo de las tipografías",
        "fonts.gstatic.com": "los archivos de las tipografías",
        "unpkg.com": "el juego de íconos (Phosphor)",
        "cdn.jsdelivr.net": "solo en las páginas para donar y para el compromiso, cuando se usan: el kit de la billetera y la comprobación de firmas",
        "github.com": "las fotos de las personas que hicieron cambios, cuando la guía de bienvenida las muestra",
        "avatars.githubusercontent.com": "las mismas fotos: GitHub envía al navegador aquí por ellas"
      },
      beside: [
        { title: "Compartido con el registro de cambios", lead: "El registro de cambios de esta dirección usa el mismo kit de bienvenida, así que sus páginas también guardan lo de arriba, y siguen la misma respuesta. Su bienvenida y la de este sitio se guardan por separado: ver una nunca oculta la otra." },
        { title: "Otras páginas de esta dirección", lead: "Las páginas legales de esta dirección no guardan nada. La sala de lectura, los procedimientos y las páginas de X.A.N.D.E.R. y C.A.T.A.L.Y.S.T. guardan una sola cosa, tu luz, con el primer nombre de arriba, y siguen la misma respuesta. El escritorio de comentarios de X.A.N.D.E.R. guarda además aquí una sesión iniciada hasta siete días, si inicias sesión allí (xander-web-session). No está en esta lista, y el botón de aquí no la borra: lo hace el propio Cerrar sesión del escritorio. El calendario (/calendar/) guarda una sola cosa, la vista que elegiste allí por última vez (org-calendar-view), lo dice en su propio pie y la olvida desde allí; el botón de aquí también la borra." }
      ]
    }
  }
};
