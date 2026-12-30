/*
 * The power mode and the quiet room, for ORG's pages on GitHub: the same thing a visitor meets on orgspirituality.org
 * (org-frontend, src/components/mode), in one file that needs nothing else but arrival/mode.css. It was made from the
 * site's own files at commit 860f066: the arc, the hand, the pace, the shader and its ceilings are the site's, number
 * for number. When they change there, change them here, and measure again.
 *
 * Asked for, never given: nothing starts until the octagon is pressed and a length is chosen. It makes no sound, loads
 * nothing and keeps nothing on the device. Following a link or loading the page again ends it.
 *
 * What is different here, because these pages are not the site:
 *   looks    Night Sanctuary, Prism Light and Stone & Lapis, read from the page's own ground
 *   calm     the kit's own Still and reading mode count like the device's wish for less motion: one still picture
 *   ground   the sheet's own light and perforation (arrival/sheet.css) give way to the field, and come back
 *
 * To offer it on a page: <link rel="stylesheet" href="/arrival/mode.css"> and <script src="/arrival/mode.js" defer>.
 * The limits (at most three flashes a second, no large area changing by a tenth within a second, the words readable)
 * are measured in a browser by arrival/check-mode-light.mjs. Run it, whole, after any change to this file, to mode.css
 * or to the ground of a page that offers it.
 */
(function () {
'use strict';
if (window.orgMode) return;

/* ---------- the words: the same as the site's words.ts and its card. ORG may change any of them, there and here ---------- */

const WORDS = {
  name: 'Power mode',
  nameLong: 'A DMT-like experience, made only of light on your screen. No sound, and nothing to take.',
  offer: 'Power mode and quiet room: a DMT-like experience, made only of light on your screen',
  end: 'End the power mode',
  room: 'Quiet room',
  /** While it runs, for a few seconds. */
  begun: 'It has begun, and is fully here in under two minutes. Move the pointer or a finger through it. Escape or the octagon ends it at once.',
  /** On the page again after the quiet room. */
  goesOn: 'It goes on here, and comes down by itself. Escape or the octagon ends it at once.',
  still: 'A still picture, because your device asks for less motion. Escape or the octagon takes it away.',
  /** After it has come down by itself. */
  passed: 'It has passed. This is the plain page again. Take your time.',
  /** The window after someone has ended it early. */
  early: {
    title: 'Real life has no such button',
    text: 'One press, and the plain page is back; a real journey does not end that way. So set, setting, intention and preparation matter. Plan the time and the support beforehand, as you would for a doctor’s appointment or a road trip, and don’t go it alone.',
    close: 'Back to the page',
  },
  card: {
    what: 'The page breathes, bends and fills with light, and comes to rest by itself. The pattern answers your pointer or your finger. Escape or the octagon ends it at once.',
    whatCalm: 'Your device asks for less motion, so nothing here will move: the octagon opens behind the page as one still picture. Escape or the octagon takes it away.',
    length: 'How long, in minutes',
    lengthNote: 'It begins at once and is fully here in under two minutes. More time means a longer height and a longer way down.',
    begin: 'Begin',
    beginCalm: 'Show the still picture',
    roomNote: 'The same, full screen, with no words and no sound. A tap or any key brings you back to this place on the page, and it goes on there.',
    roomNoteCalm: 'Full screen, no words, no sound. A tap or any key brings you back to this place on the page.',
    breath: 'Show a slow breath to follow',
    care: 'Nothing flashes, but patterns move. If moving patterns trouble you, leave this off.',
  },
  /** In the quiet room, where any key does leave it, and a tap as well. */
  roomHint: 'Press any key to exit',
  roomHintTouch: 'Press any key or tap to exit',
  roomEnd: 'End it and go back to the plain page',
  slowBreath: 'Slow breath',
};

/* ================================ the arc ================================ */

const PLAIN = { lit: 0, breath: 0, fold: 0, wild: 0 };
/** The still picture, for a device that asks for less motion. */
const STILL = { lit: 1, breath: 0, fold: 1, wild: 0 };
/** The quiet room when no arc is running: gentle, and the same for as long as the visitor stays. */
const ROOM = { lit: 1, breath: 0, fold: 0.8, wild: 0.2 };
/** The lengths a visitor can choose, in minutes. */
const LENGTHS = [5, 15, 30, 60];
const FIRST_LENGTH = 15;
/** Seconds until everything is there, for every length. */
const COMING_UP = 100;
/** Seconds in which the quiet room's own light goes, after someone has left it. */
const EBB = 24;
/** From 0 to 1 between two moments, starting and ending without a jolt. */
function ease(t, from, to) {
    const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
    return x * x * x * (x * (6 * x - 15) + 10);
}
/** `seconds` into an arc of `length` seconds. */
function forceAt(seconds, length) {
    if (seconds <= 0 || seconds >= length)
        return PLAIN;
    // from 0, when everything is there, to 1 at the end
    const u = Math.max(0, seconds - COMING_UP) / (length - COMING_UP);
    return {
        lit: (0.4 * ease(seconds, 0, 8) + 0.6 * ease(seconds, 6, 45)) *
            (1 - ease(u, 0.6, 0.995)),
        breath: ease(seconds, 6, 45) * (1 - ease(u, 0.66, 0.96)),
        fold: ease(seconds, 12, 70) * (1 - ease(u, 0.54, 0.88)),
        wild: ease(seconds, 46, COMING_UP) * (1 - ease(u, 0.46, 0.76)),
    };
}
/** The stronger of two, strength by strength; `share` is how much of `b` is there. */
function strongest(a, b, share) {
    return {
        lit: Math.max(a.lit, b.lit * share),
        breath: Math.max(a.breath, b.breath * share),
        fold: Math.max(a.fold, b.fold * share),
        wild: Math.max(a.wild, b.wild * share),
    };
}
/** One slow breath of ten seconds: four in, six out. 0 is empty, 1 is full. */
function breathAt(seconds) {
    const s = ((seconds % 10) + 10) % 10;
    const x = s < 4 ? s / 4 : 1 - (s - 4) / 6;
    return 0.5 - 0.5 * Math.cos(Math.PI * x);
}
/**
 * The brightest a point of the field may be, as relative luminance (WCAG). Behind the words it is low enough
 * for ORG's dimmest text to keep its contrast; beside them it stays under 0.1, and a flash needs a change of
 * 0.1. The quiet room has no words, and is held by its slowness as well (check-mode-light.mjs).
 */
const CEILING = { words: 0.018, page: 0.09, room: 0.16 }; // the site's room is at 0.2: here one long stroke in it measured 0.108
/**
 * On a light page the field is ink instead of light in the dark. Here it is drawn on white and laid over the sheet of
 * light like a glaze (mode.css, multiply), so the sheet itself never gives way: on the site the page's ground is one
 * tone, and here it is not, and taking the sheet away and giving it back was a jump of its own. These are the darkest
 * a point of the glaze may be. It is paler than on the site, so that ending the mode at its height, when all the ink
 * goes at a stroke, cannot change an area by a tenth, also
 * while the window with its words comes in over it: 1 - 0.92 is the most there is to take away.
 */
const PAPER = { words: 0.94, page: 0.92 };

/* ================================ the hand ================================ */

/** Units a second, for the hand. */
const FASTEST = 1.5;
/** Parts of the whole lean a second. */
const FASTEST_LEAN = 0.6;
/** What stays of the hand while a mouse rests. */
const RESTING = 0.45;
const HAND = 0.26;
const WAKE = 0.42;
const LEAN = 0.8;
/** From `from` toward `to`, softly, and never further than `most`. */
function toward(from, to, share, most = Infinity) {
    let x = (to.x - from.x) * share;
    let y = (to.y - from.y) * share;
    const far = Math.hypot(x, y);
    if (far > most) {
        x *= most / far;
        y *= most / far;
    }
    from.x += x;
    from.y += y;
}
function createHand() {
    const wake = Array.from({ length: 4 }, () => ({ x: 0, y: 0 }));
    const lean = { x: 0, y: 0 };
    const aim = { x: 0, y: 0 };
    const leanTo = { x: 0, y: 0 };
    let touch = 0;
    let here = false;
    let idle = 0;
    return {
        get look() {
            return { wake, touch, lean };
        },
        /** The pointer is at this place of a window of this size, in CSS pixels. */
        to(x, y, width, height) {
            const unit = 2 / Math.min(width, height);
            aim.x = (x - width / 2) * unit;
            aim.y = (height / 2 - y) * unit;
            leanTo.x = Math.min(1, Math.max(-1, (x / width) * 2 - 1));
            leanTo.y = Math.min(1, Math.max(-1, 1 - (y / height) * 2));
            // a hand that comes back begins where it touches, not where it was last
            if (touch < 0.02)
                for (const p of wake)
                    Object.assign(p, aim);
            here = true;
            idle = 0;
        },
        /** The finger is lifted, or the pointer has left the window. */
        lift() {
            here = false;
        },
        step(dt) {
            idle += dt;
            const goal = !here ? 0 : idle < 1.5 ? 1 : RESTING;
            touch += (goal - touch) * (1 - Math.exp(-dt / (goal > touch ? 0.7 : 1.6)));
            toward(wake[0], aim, 1 - Math.exp(-dt / HAND), FASTEST * dt);
            for (let i = 1; i < wake.length; i++)
                toward(wake[i], wake[i - 1], 1 - Math.exp(-dt / WAKE));
            toward(lean, leanTo, 1 - Math.exp(-dt / LEAN), FASTEST_LEAN * dt);
        },
    };
}

/* ================================ how much is drawn, and how often ================================ */

/**
 * How much of the screen is drawn, and how often a second. Slow frames step it down one level at a time, good
 * ones step it up again, and the lowest level keeps drawing (my-template: HEAVY-GRAPHICS-THAT-STAY-UP.md).
 */
const LEVELS = [
    { scale: 0.8, rate: 40 },
    { scale: 0.55, rate: 30 },
    { scale: 0.36, rate: 24 },
];
const WINDOW = 45;
const GOOD_WINDOWS = 6;
function createPace(first) {
    let level = first;
    let gaps = [];
    let good = 0;
    let skip = 10;
    return {
        get level() {
            return level;
        },
        get look() {
            return LEVELS[level];
        },
        /** After a start, a resize or a return: the first frames do not count. */
        settle() {
            gaps = [];
            skip = 10;
        },
        /** One frame's gap in milliseconds; true when the level changed. */
        frame(gap) {
            if (skip > 0) {
                skip--;
                return false;
            }
            if (gap > 500)
                return false;
            gaps.push(gap);
            if (gaps.length < WINDOW)
                return false;
            const middle = [...gaps].sort((a, b) => a - b)[Math.floor(WINDOW / 2)];
            gaps = [];
            const due = 1000 / LEVELS[level].rate;
            if (middle > due * 1.7) {
                good = 0;
                if (level === LEVELS.length - 1)
                    return false;
                level++;
                skip = 10;
                return true;
            }
            // never above where the device began: a phone stays light
            if (middle < due * 1.25 && level > first && ++good >= GOOD_WINDOWS) {
                good = 0;
                level--;
                skip = 10;
                return true;
            }
            return false;
        },
    };
}

/* ================================ the field ================================ */

/**
 * The field: ORG's octagon as light, eight-fold everywhere, in the eight tones of its sectors. Nested octagons
 * travel slowly outward; as `fold` rises, each sector becomes a mirror and the figure inside it a kaleidoscope.
 *
 * It is drawn new from the octagon's geometry. ORG's mark itself is never turned, bent or recoloured.
 *
 * Every point passes the ceiling at the end of the shader, so whatever is added above it, no point can be
 * brighter than CEILING says.
 */
const VERTEX = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size, lean;
uniform vec2 wake[4];    // the hand, and three points that follow it
uniform float touch;     // how much of the hand is there
uniform vec4 force;      // lit, breath, fold, wild
uniform vec4 words;      // the column of words: left, right, how soft its edge is, 1 if there is one
uniform float time, travel, room, ink;
uniform vec3 ground;     // the page's own ground, as linear light
out vec4 colour;
const float PI = 3.14159265;
const float WEDGE = PI / 8.;

vec3 tone(float h) {     // the eight sectors, from the top round to the right, as linear light
  h = fract(h) * 8.;
  vec3 c[8] = vec3[8](
    vec3(.10, .05, 1.), vec3(.32, .05, 1.), vec3(.85, .04, .95), vec3(1., .04, .42),
    vec3(1., .22, .03), vec3(1., .66, .04), vec3(.12, .90, .10), vec3(.03, .62, .95));
  int i = int(h);
  return mix(c[i], c[(i + 1) % 8], smoothstep(0., 1., fract(h)));
}
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

vec2 mirror(vec2 p) {    // into one half of one sector: sixteen mirrors, eight-fold
  float a = atan(p.y, p.x);
  a = abs(mod(a + WEDGE, 2. * WEDGE) - WEDGE);
  return length(p) * vec2(cos(a), sin(a));
}
float line(float d, float px, float wide) {   // d and px in the same units
  float x = abs(d) / px;
  return exp(-x * x / (2. * wide * wide)) + .15 * exp(-x / (wide * 6.));
}

// The hand in the field: what is near is drawn along with it, stirred a little, and opens under it. It moves the
// figure only; how bright a point may be is decided at the end, as everywhere.
vec2 swim(vec2 q) {
  for (int i = 0; i < 3; i++) {
    vec2 pull = wake[i] - wake[i + 1];
    vec2 d = q - wake[i + 1];
    float w = touch * exp(-dot(d, d) * 3.2);
    q -= pull * w * .5;
    q = wake[i + 1] + turn(1.4 * w * (pull.x * d.y - pull.y * d.x)) * (q - wake[i + 1]);
  }
  vec2 d = q - wake[0];
  return q - d * .34 * touch * exp(-dot(d, d) * 2.6);
}

void main() {
  float unit = 2. / min(size.x, size.y);
  vec2 q = (gl_FragCoord.xy - .5 * size) * unit;
  vec2 hand = q - wake[0];
  float near = touch * exp(-dot(hand, hand) * 4.);
  q = swim(q) - lean * .20;
  float lit = force.x, fold = force.z, wild = force.w;
  float far = length(q);
  vec3 light = vec3(0.);

  for (int i = 0; i < 4; i++) {
    float k = float(i);
    float depth = fract(k / 4. + travel);             // 0 far away, 1 passing the reader
    float shown = pow(sin(PI * depth), 2.);
    float scale = exp(mix(1.5, -1.1, depth));
    float spin = fold * (time * .012 * (mod(k, 2.) * 2. - 1.));
    float bend = wild * .5 * sin(time * .10 - far * 1.5 + k * 1.6);
    vec2 p = turn(spin + bend) * (q - lean * .24 * depth) * scale;
    p *= 1. + .05 * force.y * sin(time * .55 - far * 1.4 + k);
    float px = unit * scale;
    float wide = 1. + 1.8 * depth;
    float angle = atan(p.x, p.y) / (2. * PI);         // 0 at the top
    vec2 m = mirror(p);
    float rim = m.x;                                  // how far out, counted in octagons
    float sum = 0.;

    // the plain octagons, and the spokes to their corners
    float ring = abs(mod(rim, .34) - .17) - .17;
    sum += (.75 - .35 * fold) * line(ring, px, wide * .8);
    float spoke = abs(m.y * cos(WEDGE) - m.x * sin(WEDGE));
    sum += .28 * line(spoke, px, wide * .7);

    // the kaleidoscope: the sector folded into itself five times
    float hueShift = 0.;
    if (fold > .001) {
      vec2 v = m; float s = 1.; float glow = 0.;
      for (int n = 0; n < 5; n++) {
        v = abs(v) - vec2(.36 + .05 * sin(time * .07 + k), .13 + .05 * sin(time * .05 + float(n)));
        v = turn(.7854 + .22 * sin(time * .043 + float(n) * 1.3) + .3 * wild * sin(time * .06 + k)) * v * 1.42;
        s *= 1.42;
        float edge = max(abs(v.x), abs(v.y));
        edge = max(edge, (abs(v.x) + abs(v.y)) * .7071) - .42;   // an octagon again, at every size
        glow += line(edge / s, px, wide * .75) * (.75 - .08 * float(n));
        hueShift += .035 * sin(v.x * 1.7);
      }
      sum += fold * glow * .8;
      sum += fold * .06 * smoothstep(.0, 1., .5 + .5 * sin(length(v) * 1.6 - time * .2));
    }
    vec3 hue = tone(angle - time * .004 * fold + rim * .10 * fold + hueShift * (1. + wild) + k * .125 * fold + near * .10);
    light += shown * hue * sum * (1. + .5 * near);
  }
  // the light at the middle, and a breath of each sector's own tone behind everything
  light += tone(atan(q.x, q.y) / (2. * PI)) * (.03 + .05 * lit) * exp(-far * .7);
  light += vec3(.35, .55, 1.) * .22 * fold * exp(-far * far * 18.);

  float inside = smoothstep(words.x - words.z, words.x + words.z * .2, gl_FragCoord.x)
               * (1. - smoothstep(words.y - words.z * .2, words.y + words.z, gl_FragCoord.x)) * words.w;
  float top = mix(mix(${CEILING.page.toFixed(3)}, ${CEILING.words.toFixed(3)}, inside), ${CEILING.room.toFixed(3)}, room) * .97;
  light *= .8 * pow(top / .2, .7);                     // dark stays between the lines, whatever the ceiling
  float bright = dot(light, vec3(.2126, .7152, .0722));
  light *= pow(1. + pow(bright / top, 4.), -.25);
  bright = dot(light, vec3(.2126, .7152, .0722));
  // a colour that would leave the screen's range is let go toward grey of the same brightness, never clipped
  float most = max(light.r, max(light.g, light.b));
  if (most > 1.) light = mix(vec3(bright), light, (1. - bright) / (most - bright));
  vec3 dark = light * lit + ground * (1. - bright * lit);
  // on a light page: the same figure as ink, and never darker than the floor
  float paper = dot(ground, vec3(.2126, .7152, .0722));
  float least = mix(${PAPER.page.toFixed(2)}, ${PAPER.words.toFixed(2)}, inside);
  vec3 dye = ground * mix(vec3(1.), light / max(max(light.r, max(light.g, light.b)), 1e-4), min(1., 1.15 * bright / top));
  float deep = dot(dye, vec3(.2126, .7152, .0722));
  dye = mix(dye, ground, clamp((least - deep) / max(paper - deep, 1e-4), 0., 1.));
  light = mix(dark, mix(ground, dye, lit), ink);
  vec3 s = mix(12.92 * light, 1.055 * pow(max(light, vec3(.0031308)), vec3(1. / 2.4)) - .055, step(.0031308, light));
  // half a step of noise, so that a slow glow has no bands
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  colour = vec4(s + grain / 255., 1.);
}`;
const NAMES = [
    'size',
    'lean',
    'wake',
    'touch',
    'force',
    'words',
    'time',
    'travel',
    'room',
    'ink',
    'ground',
];
const linear = (v) => v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4;
function isLight([r, g, b]) {
    return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b) > 0.5;
}
/** However large the screen, never more points than this. */
const MOST_POINTS = 1_100_000;
/** The field on a fresh canvas, or null where the browser cannot draw it. */
function createField(onLost) {
    const canvas = document.createElement('canvas');
    canvas.className = 'org-mode-field';
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        powerPreference: 'low-power',
    });
    if (!gl)
        return null;
    const program = gl.createProgram();
    for (const [type, source] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, FRAGMENT],
    ]) {
        const shader = gl.createShader(type);
        if (!shader)
            return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        return null;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const at = Object.fromEntries(NAMES.map((name) => [name, gl.getUniformLocation(program, name)]));
    const lost = (event) => {
        event.preventDefault();
        onLost();
    };
    canvas.addEventListener('webglcontextlost', lost);
    return {
        canvas,
        fit(scale) {
            const box = { w: window.innerWidth, h: window.innerHeight };
            const ratio = scale * Math.min(window.devicePixelRatio || 1, 1.5);
            const kept = Math.min(1, Math.sqrt(MOST_POINTS / (box.w * box.h * ratio ** 2)));
            canvas.width = Math.max(1, Math.round(box.w * ratio * kept));
            canvas.height = Math.max(1, Math.round(box.h * ratio * kept));
            gl.viewport(0, 0, canvas.width, canvas.height);
        },
        draw({ force, time, travel, room, hand, words, ground }) {
            const px = canvas.width / Math.max(1, window.innerWidth);
            gl.uniform2f(at.size, canvas.width, canvas.height);
            gl.uniform2f(at.lean, hand.lean.x, hand.lean.y);
            gl.uniform2fv(at.wake, hand.wake.flatMap((p) => [p.x, p.y]));
            gl.uniform1f(at.touch, hand.touch);
            gl.uniform4f(at.force, force.lit, force.breath, force.fold, force.wild);
            gl.uniform4f(at.words, (words?.left ?? 0) * px, (words?.right ?? 0) * px, 90 * px, words ? 1 : 0);
            gl.uniform1f(at.time, time);
            gl.uniform1f(at.travel, travel);
            gl.uniform1f(at.room, room);
            const [r, g, b] = ground.map(linear);
            gl.uniform3f(at.ground, r, g, b);
            gl.uniform1f(at.ink, isLight(ground) ? 1 : 0);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        },
        dispose() {
            canvas.removeEventListener('webglcontextlost', lost);
            gl.getExtension('WEBGL_lose_context')?.loseContext();
            canvas.remove();
        },
    };
}

/* ================================ the page ================================ */

/**
 * The page's own part in the mode: its pieces breathe, and at the height they sway, a few pixels over many seconds.
 * Whatever the reader points at, or has the keyboard in, comes to rest, and so does everything while a window is
 * open over the page. The menu at the top never moves. Only `scale`, `rotate` and `translate` are touched, which
 * no component of the site sets, and `rest()` takes them away again.
 */
const LEFT_OUT = 'script, style, template, noscript, canvas, dialog, [role="dialog"], [hidden], [aria-hidden="true"]';
const OPEN_WINDOW = 'dialog[open], [role="dialog"]:not([data-org-mode]), [role="alertdialog"]';
/** Marks the page's own opaque ground, which mode.css lets the field shine through. */
const GROUND = 'data-org-mode-ground';
/** Marks a still picture laid over the whole window behind the words: it gives way to the field. */
const BACKDROP = 'data-org-mode-backdrop';
/** The largest movement at the height: degrees, pixels, and a part of the size. */
const MOST = { turn: 0.5, drift: 5, size: 0.012 };
function createPageBody() {
    let pieces = [];
    const seen = new Set();
    let pointed = null;
    let blocked = false;
    let clock = 0;
    let words = null;
    let moving = false;
    let pending;
    const watch = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            const piece = pieces.find((p) => p.el === entry.target);
            if (!piece)
                continue;
            if (entry.isIntersecting) {
                seen.add(piece);
                measure(piece);
            }
            else {
                seen.delete(piece);
                still(piece);
            }
        }
    }, { rootMargin: '10% 0px' });
    // A new page, new words on it, or a window opening: look again. Movement itself only touches styles.
    const changes = new MutationObserver((records) => {
        if (records.every((r) => r.target.closest('[data-org-mode]')))
            return;
        if (isBlocked())
            seen.forEach(still);
        clearTimeout(pending);
        pending = setTimeout(gather, 120);
    });
    function isBlocked() {
        blocked = document.querySelector(OPEN_WINDOW) !== null;
        return blocked;
    }
    function measure(piece) {
        const box = piece.el.getBoundingClientRect();
        piece.x = box.left + box.width / 2 - piece.tx;
        piece.y = box.top + box.height / 2 + window.scrollY - piece.ty;
    }
    function still(piece) {
        for (const name of ['scale', 'rotate', 'translate', 'will-change'])
            piece.el.style.removeProperty(name);
        piece.tx = piece.ty = 0;
    }
    // Pieces no taller than about half the window, and never one inside another. A sheet with its own perforations
    // laid over it (the home page's grid) stays one piece, so that the lines keep their place on the pictures.
    function take(el, into) {
        if (!(el instanceof HTMLElement) || el.matches(LEFT_OUT))
            return;
        const box = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        if (!box.width || !box.height || style.display === 'inline')
            return;
        if (style.position === 'fixed' || style.position === 'sticky')
            return;
        const inside = [...el.children].filter((c) => getComputedStyle(c).display !== 'inline');
        const sheet = inside.some((c) => c.getAttribute('aria-hidden') === 'true' &&
            getComputedStyle(c).position === 'absolute');
        if (box.height > window.innerHeight * 0.5 && inside.length && !sheet)
            inside.forEach((c) => take(c, into));
        else
            into.push({ el, x: 0, y: 0, tx: 0, ty: 0, calm: 0 });
    }
    function gather() {
        clearTimeout(pending);
        pieces.forEach(still);
        watch.disconnect();
        seen.clear();
        pieces = [];
        const main = document.querySelector('main');
        markGround(main);
        markBackdrops(main);
        words = null;
        if (!main)
            return;
        if (moving) {
            ;
            [...main.children].forEach((c) => take(c, pieces));
            pieces.forEach((p) => watch.observe(p.el));
        }
        isBlocked();
        // running words get a darker column of the field; a sheet of pictures does not need one
        const box = main.getBoundingClientRect();
        const { paddingLeft, paddingRight } = getComputedStyle(main);
        if (main.querySelector('p, li, form, table'))
            words = {
                left: box.left + (parseFloat(paddingLeft) || 0) - 16,
                right: box.right - (parseFloat(paddingRight) || 0) + 16,
            };
    }
    function markBackdrops(main) {
        for (const el of main?.parentElement?.children ?? []) {
            if (el.getAttribute('aria-hidden') !== 'true')
                continue;
            const { position, pointerEvents } = getComputedStyle(el);
            const box = el.getBoundingClientRect();
            if (/fixed|absolute/.test(position) &&
                pointerEvents === 'none' &&
                box.width >= window.innerWidth * 0.95 &&
                box.height >= window.innerHeight * 0.95)
                el.setAttribute(BACKDROP, '');
        }
    }
    // Whatever holds the page and has a ground of its own, from the main part outward
    function markGround(main) {
        let el = main;
        while (el && el !== document.documentElement) {
            if (!el.hasAttribute(GROUND)) {
                const { backgroundColor } = getComputedStyle(el);
                if (!/^(transparent|rgba\(0, 0, 0, 0\))$/.test(backgroundColor))
                    el.setAttribute(GROUND, '');
            }
            el = el.parentElement;
        }
    }
    const onPoint = (event) => {
        pointed = event.target instanceof Element ? event.target : null;
    };
    return {
        get words() {
            return words;
        },
        /** `moves` is false for the still picture: the field shows, and nothing on the page is touched. */
        start(moves) {
            moving = moves;
            clock = 0;
            gather();
            changes.observe(document.body, { childList: true, subtree: true });
            document.addEventListener('pointermove', onPoint, { passive: true });
            document.addEventListener('pointerdown', onPoint, { passive: true });
        },
        gather,
        move(dt, { breath, wild }) {
            clock += dt;
            if (blocked || (!breath && !wild))
                return;
            const midX = window.innerWidth / 2;
            const midY = window.innerHeight / 2;
            const active = document.activeElement;
            const keyed = active === document.body ? null : active;
            const soft = 1 - Math.exp(-dt / 0.6);
            seen.forEach((p) => {
                const quiet = p.el.contains(pointed) || (keyed !== null && p.el.contains(keyed));
                p.calm += ((quiet ? 0 : 1) - p.calm) * soft;
                const x = p.x - midX;
                const y = p.y - window.scrollY - midY;
                const far = Math.hypot(x, y) / window.innerHeight;
                const b = breath * p.calm;
                const w = wild * p.calm;
                // one breath in ten seconds, travelling from the middle outward
                const swell = Math.sin(clock * 0.628 - far * 1.5);
                const turn = (MOST.turn * 0.15 * b + MOST.turn * 0.85 * w) *
                    Math.sin(clock * 0.21 - far * 1.3);
                const drift = MOST.drift * w;
                const size = 1 + MOST.size * b * swell;
                p.tx = drift * Math.sin(clock * 0.29 + y / 300) + x * 0.006 * b * swell;
                p.ty = drift * Math.cos(clock * 0.23 + x / 400) * 0.6;
                p.el.style.willChange = 'scale, rotate, translate';
                p.el.style.scale = size.toFixed(5);
                p.el.style.rotate = `${turn.toFixed(4)}deg`;
                p.el.style.translate = `${p.tx.toFixed(2)}px ${p.ty.toFixed(2)}px`;
            });
        },
        stop() {
            clearTimeout(pending);
            changes.disconnect();
            watch.disconnect();
            document.removeEventListener('pointermove', onPoint);
            document.removeEventListener('pointerdown', onPoint);
            pieces.forEach(still);
            pieces = [];
            seen.clear();
            for (const name of [GROUND, BACKDROP])
                document
                    .querySelectorAll(`[${name}]`)
                    .forEach((el) => el.removeAttribute(name));
        },
    };
}

/* ================================ the engine ================================ */

const OFF = { on: false, room: false, still: false, ended: null };
const ROOT = 'org-mode';
/** Seconds in which the quiet room's light comes up. */
const ROOM_RISE = 12;
/**
 * Seconds in which the page goes into the room's dark, and in which it comes back. A light page has more light to
 * lose, and would otherwise be put out like a lamp and burst in again.
 */
const AWAY = { light: 34, dark: 8 };
const BACK = { light: 16, dark: 9 };
/** Seconds in which the room's brighter light sinks to what words can be read on. */
const SINK = { light: 15, dark: 5 };
/** Behind a light page the field comes back only after that, in so many seconds. */
const AFTER = 8;
/** Someone who comes back after this long meets the plain page. */
const LONG_AWAY = 30 * 60 * 1000;
/** The site's dark ground; the quiet room is always dark. */
const DARK = [11, 13, 18];
/** What the ink is drawn on, over a light page. */
const WHITE = [255, 255, 255];
/** The screen's own curve: with it the light changes by the same amount every second. */
const EVEN = 1 / 2.2;
/** How much of the room's field lies over a light page that is `there` from 0 to 1, for an even change of light. */
function laid(there) {
    // the page's light and the field's, as the screen counts them
    const page = 0.945;
    const sky = 0.3;
    const now = sky ** 2.2 + (page ** 2.2 - sky ** 2.2) * there;
    return (page - now ** EVEN) / (page - sky);
}
/** Marks a backdrop on its way back after the end (mode.css). */
const RETURNING = 'data-org-mode-returning';
const REBUILD = [400, 1500, 4000];
function createEngine(host, onState) {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    // The device's wish, or the visitor's own on the kit's card: its Still, and its reading mode.
    const asksForLess = () => calm.matches || root.dataset.motion === 'still' || root.dataset.reading === 'on';
    const light = window.matchMedia('(max-width: 768px), (pointer: coarse)');
    const root = document.documentElement;
    let state = OFF;
    let field = null;
    let ground = null;
    let body = null;
    let pace = createPace(0);
    let pacer = null;
    let length = 0; // seconds; 0 while no arc is running
    let arc = 0;
    let roomFor = 0;
    let time = 30;
    let travel = 0.1;
    let force = PLAIN;
    let page = DARK;
    const hand = createHand();
    let gone = 0; // how far the page has gone into the room's dark, 0 to 1
    let out = Infinity; // seconds since the room was left
    let had = 0; // how much of the room's own light was there then
    let bare = 0; // how much of the page's own ground has given way to the field, 0 to 1
    let since = Infinity; // seconds since a light page was wholly back
    let frame = 0;
    let last = 0;
    let beat = 0;
    let hiddenAt = 0;
    let tries = 0;
    let builtAt = 0;
    let rebuild;
    let back = { x: 0, y: 0, focus: null };
    let filled = false;
    let lock = null;
    function set(next) {
        state = { ...state, ...next };
        root.classList.toggle(ROOT, state.on || state.room);
        if (!state.on && !state.room)
            root.classList.remove(`${ROOT}-paper`);
        root.classList.toggle(`${ROOT}-in-room`, state.room);
        onState(state);
    }
    /* ---------- the field, and the still ground where it cannot be drawn ---------- */
    function build() {
        clearTimeout(rebuild);
        field = createField(lost);
        builtAt = performance.now();
        ground?.remove();
        ground = null;
        if (field) {
            host.append(field.canvas);
            field.fit(pace.look.scale);
        }
        else {
            ground = document.createElement('div');
            ground.className = 'org-mode-field org-mode-field--still';
            ground.setAttribute('aria-hidden', 'true');
            host.append(ground);
        }
    }
    // The browser may take the graphics away at any time: the still ground at once, then a fresh canvas.
    function lost() {
        field?.canvas.remove();
        field = null;
        if (!state.on && !state.room)
            return;
        if (!ground) {
            ground = document.createElement('div');
            ground.className = 'org-mode-field org-mode-field--still';
            ground.setAttribute('aria-hidden', 'true');
            host.append(ground);
        }
        show();
        // a canvas that stood for a minute was a good one: count again from the start
        if (performance.now() - builtAt > 60_000)
            tries = 0;
        if (tries >= REBUILD.length)
            return;
        rebuild = setTimeout(() => {
            build();
            if (!field)
                lost();
            show();
        }, REBUILD[tries++]);
    }
    function show() {
        const over = isLight(page) && (state.room || gone > 0);
        const words = state.room || over ? null : (body?.words ?? null);
        const sinking = SINK[isLight(page) ? 'light' : 'dark'];
        const room = Math.max(state.room ? ease(roomFor, 0, ROOM_RISE) : 0, had * (1 - ease(out, 0, sinking)));
        const under = state.room || over ? DARK : isLight(page) ? WHITE : page;
        field?.draw({
            force,
            time,
            travel,
            room,
            hand: hand.look,
            words,
            ground: under,
        });
        if (ground)
            ground.style.opacity = String(force.lit);
        cover(over);
    }
    // A dark page fades from in front of the field, which goes on behind it all the while. Over a light page the
    // field itself, in its own dark, is laid and lifted.
    function cover(over) {
        const sky = field?.canvas ?? ground;
        sky?.classList.toggle('org-mode-over', over);
        if (over)
            sky?.style.setProperty('opacity', String(laid(1 - gone)));
        else if (field)
            sky?.style.removeProperty('opacity');
        for (const el of others())
            if (over || gone === 0)
                el.style.removeProperty('opacity');
            else
                el.style.opacity = String((1 - gone) ** EVEN);
    }
    // The page may be light or dark, and the visitor may change it on the way.
    function readGround() {
        const found = getComputedStyle(root).backgroundColor.match(/[\d.]+/g);
        page =
            found && found.length === 3
                ? [Number(found[0]), Number(found[1]), Number(found[2])]
                : DARK;
        root.classList.toggle(`${ROOT}-paper`, isLight(page));
    }
    // What is left of the page's own backdrop. The portal's marbled ink is bright on a dark page: it goes and comes by
    // the same light every second, like the page itself on the way to the room.
    function behind() {
        return isLight(page) ? 1 : (1 - bare) ** EVEN; // on a light page the ink is laid over it (mode.css)
    }
    // Ended with the field in front of it: the backdrop comes back slowly, where it would otherwise be there at a stroke.
    function bringBack() {
        if (asksForLess() || isLight(page) || bare < 0.02) return;
        for (const el of document.querySelectorAll(`[${BACKDROP}]`)) {
            el.style.setProperty('--org-mode-since', `${((bare - 1) * BACK.dark).toFixed(2)}s`);
            el.setAttribute(RETURNING, '');
            setTimeout(() => settle(el), bare * BACK.dark * 1000 + 300);
        }
    }
    function settle(el) {
        el.removeAttribute(RETURNING);
        el.style.removeProperty('--org-mode-since');
    }
    function marks() {
        readGround();
        root.style.setProperty('--org-mode-lit', bare.toFixed(3));
        root.style.setProperty('--org-mode-behind', behind().toFixed(3));
        root.style.setProperty('--org-mode-fold', force.fold.toFixed(3));
        root.style.setProperty('--org-mode-hue', (90 + 180 * force.fold * Math.sin(time * 0.04)).toFixed(1));
        root.style.setProperty('--org-mode-split', (2.2 * force.fold + 1.6 * force.wild * Math.sin(time * 0.3)).toFixed(2));
    }
    /* ---------- time passes ---------- */
    function reckon() {
        const running = length ? forceAt(arc, length) : PLAIN;
        force = strongest(running, ROOM, share());
        if (!state.room && gone === 0 && since < AFTER)
            force = { ...force, lit: force.lit * ease(since, 0, AFTER) };
    }
    /** How much of the quiet room's own light is there: it comes in the room, and ebbs after it. */
    function share() {
        return Math.max(state.room ? ease(roomFor, 0, ROOM_RISE) : 0, had * (1 - ease(out, 0, EBB)));
    }
    function tick(now) {
        frame = requestAnimationFrame(tick);
        const gap = now - last;
        if (gap < 1000 / pace.look.rate - 4)
            return;
        last = now;
        if (pace.frame(gap))
            field?.fit(pace.look.scale);
        // the arc keeps the clock's time; the movement never takes a long step
        const passed = Math.min(gap, 1000) / 1000;
        const dt = Math.min(gap, 90) / 1000;
        if (length)
            arc += passed;
        if (state.room)
            roomFor += passed;
        out += passed;
        const kind = isLight(page) ? 'light' : 'dark';
        since += passed;
        if (state.room)
            gone = Math.min(1, gone + passed / AWAY[kind]);
        else if (gone > 0) {
            gone = Math.max(0, gone - passed / BACK[kind]);
            if (gone === 0 && kind === 'light')
                since = 0;
        }
        // The arc is over: in the quiet room its gentle light stays, and after the room it ebbs before the end.
        if (length && arc >= length) {
            length = arc = 0;
            if (state.room)
                set({ on: false, ended: 'passed' });
        }
        if (!length && !state.room && out >= EBB) {
            end('passed');
            return;
        }
        reckon();
        time += dt * (0.5 + 0.7 * force.wild);
        travel += dt * (0.0035 + 0.006 * force.fold + 0.006 * force.wild);
        hand.step(dt);
        // While the field lies over a light page there is none behind it, and the page's own ground comes back, slowly.
        const due = kind === 'light' && (state.room || gone > 0) ? 0 : force.lit;
        bare += Math.min(0.12 * passed, Math.max(-0.12 * passed, due - bare));
        show();
        if (!state.room)
            body?.move(dt, force);
        if (pacer) {
            const b = breathAt(roomFor);
            pacer.style.scale = (0.45 + 0.55 * b).toFixed(4);
        }
        beat += dt;
        if (beat >= 0.25) {
            beat = 0;
            marks();
        }
    }
    function run() {
        if (frame || document.hidden || state.still)
            return;
        if (!state.on && !state.room)
            return;
        last = performance.now();
        pace.settle();
        frame = requestAnimationFrame(tick);
    }
    function pause() {
        cancelAnimationFrame(frame);
        frame = 0;
    }
    // A phone that goes dark after a minute would end every long arc. Refused on some devices, and that is fine.
    async function stayAwake() {
        try {
            if (state.still || lock || document.hidden)
                return;
            const mine = await navigator.wakeLock.request('screen');
            if (!state.on && !state.room)
                void mine.release();
            else {
                lock = mine;
                mine.addEventListener('release', () => (lock = null));
            }
        }
        catch {
            // not offered here
        }
    }
    /* ---------- in and out ---------- */
    function prepare() {
        if (body)
            return;
        // begun again before the last one's backdrop was wholly back: it goes on from where it is
        for (const el of document.querySelectorAll(`[${RETURNING}]`)) {
            bare = Math.max(bare, 1 - Number(getComputedStyle(el).opacity) ** (1 / EVEN));
            settle(el);
        }
        pace = createPace(light.matches ? 1 : 0);
        tries = 0;
        build();
        body = createPageBody();
        body.start(!asksForLess());
    }
    /** Begins an arc of so many minutes, or the still picture where less motion is asked for. */
    function begin(minutes) {
        if (state.on)
            return;
        prepare();
        const still = asksForLess();
        length = still ? 0 : minutes * 60;
        arc = 0;
        out = Infinity;
        had = 0;
        set({ on: true, still, ended: null });
        if (still)
            force = STILL;
        else
            reckon();
        bare = Math.max(bare, force.lit);
        marks();
        show();
        run();
        void stayAwake();
    }
    /** Ends everything at once: the plain page, as it was. */
    function end(how = null) {
        if (!state.on && !state.room)
            return;
        if (state.room)
            closeRoom();
        lift();
        bringBack();
        gone = bare = 0;
        cover(false);
        out = since = Infinity;
        had = 0;
        pause();
        clearTimeout(rebuild);
        length = arc = 0;
        force = PLAIN;
        body?.stop();
        body = null;
        field?.dispose();
        field = null;
        ground?.remove();
        ground = null;
        for (const name of ['lit', 'behind', 'fold', 'hue', 'split'])
            root.style.removeProperty(`--${ROOT}-${name}`);
        void lock?.release();
        lock = null;
        set({ ...OFF, ended: how });
    }
    /** The visitor ends it. True when something was running that had not come down yet. */
    function stop() {
        const early = length > 0;
        end(early ? 'early' : state.still ? null : 'passed');
        return early;
    }
    function others() {
        return [...document.body.children].filter((el) => el instanceof HTMLElement &&
            !el.contains(host) &&
            !el.matches('script, style'));
    }
    /** Opens the quiet room. With nothing running an arc begins too, so that leaving the room is not the end of it. */
    function openRoom(minutes) {
        if (state.room)
            return;
        back = {
            x: window.scrollX,
            y: window.scrollY,
            focus: document.activeElement,
        };
        if (!state.on && !asksForLess())
            begin(minutes);
        prepare();
        roomFor = 0;
        others().forEach((el) => el.setAttribute('inert', ''));
        set({ room: true, still: asksForLess(), ended: null });
        if (state.still) {
            force = STILL;
            roomFor = ROOM_RISE;
            gone = 1;
            bare = 1;
        }
        else
            reckon();
        marks();
        show();
        run();
        void stayAwake();
        // An iPhone has no full screen for a page: there the room fills the window.
        const whole = root;
        if (!document.fullscreenElement && whole.requestFullscreen)
            whole
                .requestFullscreen()
                .then(() => {
                if (state.room)
                    filled = true;
                else
                    void document.exitFullscreen().catch(() => undefined);
            })
                .catch(() => undefined);
    }
    function closeRoom() {
        others().forEach((el) => el.removeAttribute('inert'));
        had = share();
        out = 0;
        set({ room: false });
        if (filled && document.fullscreenElement)
            document
                .exitFullscreen()
                .then(putBack)
                .catch(() => undefined);
        filled = false;
        putBack();
    }
    // Ended in the dark of the room: the page is there at once, and the dark lifts from it as evenly as it does for
    // someone who walks out. A veil of its own, because the mode itself leaves nothing running.
    function lift() {
        if (asksForLess() || gone === 0)
            return;
        const seconds = isLight(page) ? BACK.light : BACK.dark;
        const veil = document.createElement('div');
        veil.className = 'org-mode-dawn';
        // the last picture, no longer moving: a plain dark in its place would put its light out all at once
        show();
        const picture = document.createElement('canvas');
        picture.width = 640;
        picture.height = Math.round((640 * window.innerHeight) / window.innerWidth);
        const pen = field && picture.getContext('2d');
        if (field)
            pen?.drawImage(field.canvas, 0, 0, picture.width, picture.height);
        veil.addEventListener('animationend', () => veil.remove());
        setTimeout(() => veil.remove(), seconds * 1000 + 500);
        // read by the veil, and by the window that opens over it (mode.css)
        const { style } = host.parentElement ?? host;
        style.setProperty('--org-mode-lift', `${seconds}s`);
        style.setProperty('--org-mode-last', pen ? `url(${picture.toDataURL('image/jpeg', 0.8)})` : 'none');
        style.setProperty('--org-mode-from', `${(gone - 1) * seconds}s`);
        host.append(veil);
    }
    function putBack() {
        window.scrollTo({ left: back.x, top: back.y, behavior: 'instant' });
    }
    /** Back to the page exactly where it was. What is running goes on from where it is, and comes down by itself. */
    function leaveRoom() {
        if (!state.room)
            return;
        if (state.still && !state.on)
            end();
        else {
            if (state.still)
                gone = 0;
            else
                set({ on: true, ended: null });
            closeRoom();
            if (state.still)
                force = STILL;
            else
                reckon();
            marks();
            body?.gather();
            show();
            run();
        }
        const { focus } = back;
        if (focus instanceof HTMLElement && focus.isConnected)
            focus.focus({ preventScroll: true });
    }
    /* ---------- what the browser says ---------- */
    const onKey = (event) => {
        if (event.key === 'Escape') {
            // the same press must not close the window that opens now
            if (stop())
                event.preventDefault();
            return;
        }
        if (!state.room || event.repeat)
            return;
        if (event.metaKey || event.ctrlKey || event.altKey)
            return;
        if (/^(Tab|Shift|Control|Alt|Meta|CapsLock|Fn)$/.test(event.key))
            return;
        const onButton = event.target instanceof Element && event.target.closest('button');
        if (onButton && (event.key === 'Enter' || event.key === ' '))
            return;
        event.preventDefault();
        event.stopPropagation();
        leaveRoom();
    };
    // In full screen the browser keeps Escape for itself, and this is all the page hears of it. On a phone there is no
    // Escape: there it was the way back, and the way back goes on.
    const onFull = () => {
        if (document.fullscreenElement || !filled || !state.room)
            return;
        filled = false;
        if (document.hidden || light.matches)
            leaveRoom();
        else
            stop();
    };
    const onHide = () => {
        if (!state.on && !state.room)
            return;
        if (document.hidden) {
            hiddenAt = Date.now();
            pause();
        }
        else if (Date.now() - hiddenAt > LONG_AWAY)
            end();
        else {
            run();
            void stayAwake();
        }
    };
    const onSize = () => {
        if (!field && !ground)
            return;
        field?.fit(pace.look.scale);
        pace.settle();
        body?.gather();
        show();
    };
    const onHand = (event) => hand.to(event.clientX, event.clientY, window.innerWidth, window.innerHeight);
    // A finger that scrolls the page sends no pointer events, only touches: the field feels it all the same.
    const onFinger = (event) => {
        const { clientX, clientY } = event.touches[0];
        hand.to(clientX, clientY, window.innerWidth, window.innerHeight);
    };
    const onLift = () => hand.lift();
    const onCalm = () => {
        if ((state.on || state.room) && asksForLess() !== state.still) end();
    };
    const onChoice = new MutationObserver(onCalm);
    onChoice.observe(root, { attributes: true, attributeFilter: ['data-motion', 'data-reading'] });
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onSize);
    document.addEventListener('fullscreenchange', onFull);
    document.addEventListener('visibilitychange', onHide);
    document.addEventListener('pointermove', onHand, { passive: true });
    document.addEventListener('touchstart', onFinger, { passive: true });
    document.addEventListener('touchmove', onFinger, { passive: true });
    document.addEventListener('touchend', onLift);
    document.addEventListener('touchcancel', onLift);
    root.addEventListener('pointerleave', onLift);
    calm.addEventListener('change', onCalm);
    return {
        begin,
        /** The octagon: ends everything at once. */
        end: () => void stop(),
        openRoom,
        leaveRoom,
        /** The octagon that follows the slow breath, while it is shown. */
        set pacer(el) {
            pacer = el;
        },
        get asksForLessMotion() {
            return asksForLess();
        },
        /** Where the arc is, in seconds, and what is there: for the tests and check-mode-light.mjs. */
        get now() {
            return {
                arc,
                length,
                force,
                level: pace.level,
                room: state.room,
                touch: hand.look.touch,
            };
        },
        jump(seconds) {
            if (!length)
                return;
            arc = Math.min(length - 0.01, Math.max(0, seconds));
            reckon();
            bare = force.lit;
            marks();
            show();
        },
        dispose() {
            end();
            window.removeEventListener('keydown', onKey, true);
            window.removeEventListener('resize', onSize);
            document.removeEventListener('fullscreenchange', onFull);
            document.removeEventListener('visibilitychange', onHide);
            document.removeEventListener('pointermove', onHand);
            document.removeEventListener('touchstart', onFinger);
            document.removeEventListener('touchmove', onFinger);
            document.removeEventListener('touchend', onLift);
            document.removeEventListener('touchcancel', onLift);
            root.removeEventListener('pointerleave', onLift);
            calm.removeEventListener('change', onCalm);
            onChoice.disconnect();
        },
    };
}

/* ================================ the octagon, the card, the room and the window ================================ */

/** The octagon's eight sides, flat side up, each in the tone of its sector. */
const TONES = ['#7b6cff', '#b061ff', '#f05be0', '#ff6a9a', '#ff9a4d', '#ffd24d', '#86d96a', '#4fc9ea'];
const corner = (i) => {
  const a = (Math.PI / 4) * i - Math.PI / 2 - Math.PI / 8;
  return `${(24 + 20 * Math.cos(a)).toFixed(2)} ${(24 + 20 * Math.sin(a)).toFixed(2)}`;
};
const OUTLINE = `M${TONES.map((_, i) => corner(i)).join('L')}Z`;
const octagon = (on) =>
  '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
  `<path class="org-mode-octagon-ground" d="${OUTLINE}"/>` +
  TONES.map((tone, i) => `<path d="M${corner(i)}L${corner(i + 1)}" stroke="${tone}" stroke-width="2" stroke-linecap="round"/>`).join('') +
  (on
    ? '<path d="M18 18L30 30M30 18L18 30" stroke="#ece2c4" stroke-width="2.4" stroke-linecap="round"/>'
    : '<circle cx="24" cy="24" r="3" fill="#ece2c4"/>') +
  '</svg>';

/** An element: its name, what is set on it, and what is in it. */
function make(name, set = {}, ...inside) {
  const el = document.createElement(name);
  for (const [key, value] of Object.entries(set))
    if (value === null || value === undefined) continue;
    else if (key === 'on') for (const [event, run] of Object.entries(value)) el.addEventListener(event, run);
    else if (key === 'html') el.innerHTML = value;
    else el.setAttribute(key, value === true ? '' : value);
  el.append(...inside.filter((x) => x !== null));
  return el;
}

function mount() {
  let state = OFF;
  let engine = null;
  let length = FIRST_LENGTH;
  let breath = false;
  let card = null;
  let room = null;
  let inRoom = false;
  let sayTimer;
  const active = () => state.on || state.room;

  const host = make('div');

  /* the window after an early end: the look of the sheet's own windows */
  const early = make('dialog', { 'data-org-mode': true, 'aria-labelledby': 'org-mode-early', class: 'org-mode-early' },
    make('div', {},
      make('h2', { id: 'org-mode-early' }, WORDS.early.title),
      make('p', {}, WORDS.early.text),
      make('button', { type: 'button', on: { click: () => early.close() } }, WORDS.early.close)));
  early.addEventListener('click', (event) => {
    if (event.target === early) early.close();
  });

  /* the octagon at the foot of the page */
  const opener = make('button', { type: 'button', class: 'org-mode-octagon', on: { click: press } });
  const toRoom = make('button', { type: 'button', class: 'org-mode-quiet-button', on: { click: enterRoom } }, WORDS.room);
  const said = make('p', { role: 'status', class: 'org-mode-said' });
  const dock = make('div', { class: 'org-mode-dock' }, make('div', { class: 'org-mode-bar' }, opener, toRoom, said));

  // these words are in English, whatever language the page is in
  const root = make('div', { 'data-org-mode': true, class: 'org-mode-root', lang: 'en', dir: 'ltr' }, host, early, dock);

  function press() {
    if (active()) engine.end();
    else if (card) closeCard();
    else openCard();
  }

  function openCard() {
    const calm = engine.asksForLessMotion;
    const w = WORDS.card;
    const small = (text) => make('p', { class: 'org-mode-small' }, text);
    const form = make('form', { id: 'org-mode-card', role: 'dialog', 'data-org-mode': true, 'aria-labelledby': 'org-mode-title', class: 'org-mode-card' },
      make('h2', { id: 'org-mode-title' }, WORDS.name, make('span', {}, WORDS.nameLong)),
      make('p', {}, calm ? w.whatCalm : w.what),
      calm ? null : make('fieldset', {},
        make('legend', {}, w.length),
        make('div', { class: 'org-mode-lengths' }, ...LENGTHS.map((minutes) => {
          const input = make('input', { type: 'radio', name: 'org-mode-length', value: minutes, on: { change: () => (length = minutes) } });
          input.checked = length === minutes;
          return make('label', {}, input, make('span', {}, String(minutes)));
        })),
        small(w.lengthNote)),
      make('button', { type: 'submit', class: 'org-mode-begin' }, calm ? w.beginCalm : w.begin),
      make('div', { class: 'org-mode-room-offer' },
        make('button', { type: 'button', class: 'org-mode-quiet-button', on: { click: enterRoom } }, WORDS.room),
        small(calm ? w.roomNoteCalm : w.roomNote),
        calm ? null : (() => {
          const input = make('input', { type: 'checkbox', on: { change: () => (breath = input.checked) } });
          input.checked = breath;
          return make('label', { class: 'org-mode-check' }, input, w.breath);
        })()),
      calm ? null : small(w.care));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      closeCard();
      engine.begin(length);
      opener.focus({ preventScroll: true });
    });
    form.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      closeCard();
      opener.focus();
    });
    card = make('div', { class: 'org-mode-card-edge' }, form);
    dock.prepend(card);
    document.addEventListener('pointerdown', away);
    render();
    (form.querySelector('input:checked') || form.querySelector('button')).focus();
  }
  function closeCard() {
    card?.remove();
    card = null;
    document.removeEventListener('pointerdown', away);
    render();
  }
  function away(event) {
    if (event.target instanceof Node && !card?.contains(event.target) && !opener.contains(event.target)) closeCard();
  }

  function enterRoom() {
    opener.focus({ preventScroll: true });
    if (card) closeCard();
    engine.openRoom(length);
  }

  /* the quiet room */
  function buildRoom() {
    let pressed = { x: 0, y: 0 };
    let pacer = null;
    const showBreath = () => {
      pacer?.remove();
      pacer = null;
      if (breath && !state.still) {
        const box = make('div', { html: `<svg viewBox="0 0 48 48" aria-hidden="true" class="org-mode-breath"><path d="${OUTLINE}" vector-effect="non-scaling-stroke"/></svg>` });
        pacer = box.firstChild;
        room.prepend(pacer);
      }
      engine.pacer = pacer;
    };
    const breathe = state.still ? null : make('button', { type: 'button', class: 'org-mode-quiet-button', 'aria-pressed': String(breath), on: { click: () => {
      breath = !breath;
      breathe.setAttribute('aria-pressed', String(breath));
      showBreath();
    } } }, WORDS.slowBreath);
    room = make('div', { 'data-org-mode': true, role: 'dialog', 'aria-modal': 'true', 'aria-label': WORDS.room, 'aria-describedby': 'org-mode-hint', tabindex: '-1', class: 'org-mode-room' },
      make('p', { id: 'org-mode-hint', class: 'org-mode-hint' }, matchMedia('(pointer: coarse)').matches ? WORDS.roomHintTouch : WORDS.roomHint),
      make('div', { class: 'org-mode-room-bar', on: { click: (event) => event.stopPropagation() } },
        make('button', { type: 'button', class: 'org-mode-octagon', 'aria-label': WORDS.roomEnd, html: octagon(true), on: { click: () => engine.end() } }),
        breathe));
    room.addEventListener('pointerdown', ({ clientX, clientY }) => (pressed = { x: clientX, y: clientY }));
    room.addEventListener('click', ({ clientX, clientY }) => {
      // a hand drawn through the field with the button held is not a tap
      if (Math.hypot(clientX - pressed.x, clientY - pressed.y) < 12) engine.leaveRoom();
    });
    root.insertBefore(room, dock);
    showBreath();
    room.focus({ preventScroll: true });
  }

  function render() {
    dock.hidden = state.room;
    toRoom.hidden = !active();
    const label = active() ? WORDS.end : WORDS.offer;
    if (opener.getAttribute('aria-label') !== label || !opener.firstChild) {
      opener.setAttribute('aria-label', label);
      opener.title = label;
      opener.innerHTML = octagon(active());
    }
    if (active()) opener.removeAttribute('aria-expanded');
    else opener.setAttribute('aria-expanded', String(!!card));
    if (card) opener.setAttribute('aria-controls', 'org-mode-card');
    else opener.removeAttribute('aria-controls');
  }

  // One line, and gone again after a while. The button that ends the mode stays. A line that is no longer true goes in
  // a few seconds and not at a stroke: three lines of words are a good part of a small area's light.
  function say(line) {
    clearTimeout(sayTimer);
    const old = said.firstChild;
    if (line) said.replaceChildren(make('span', {}, line));
    else if (old && !state.room && !state.still) {
      old.style.setProperty('--org-mode-shown', getComputedStyle(old).opacity);
      old.classList.add('org-mode-said-going');
    } else said.replaceChildren();
    if (said.firstChild) sayTimer = setTimeout(() => said.replaceChildren(), line ? 16_000 : 3000);
  }

  engine = createEngine(host, (next) => {
    const before = state;
    state = next;
    if (state.room && !room) buildRoom();
    else if (!state.room && room) {
      room.remove();
      room = null;
      engine.pacer = null;
    }
    render();
    if (state.on !== before.on || state.room !== before.room || state.still !== before.still || state.ended !== before.ended) {
      say(state.room ? '' : state.on ? (state.still ? WORDS.still : inRoom ? WORDS.goesOn : WORDS.begun) : state.ended === 'passed' ? WORDS.passed : '');
      inRoom = state.room;
    }
    if (before.room && !state.room && document.activeElement === document.body) opener.focus({ preventScroll: true });
    // ended before it had come down: a short window, over whatever is open
    if (state.ended !== 'early') {
      if (early.open) early.close();
    } else if (before.ended !== 'early') {
      // ended in the room: the dark lies over the window too, and lifts from it with the page
      early.classList.toggle('org-mode-early--over', host.querySelector('.org-mode-dawn') !== null);
      early.showModal();
    }
  });
  window.orgMode = engine; // read by check-mode-light.mjs
  render();
  document.body.append(root);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
else mount();
})();
