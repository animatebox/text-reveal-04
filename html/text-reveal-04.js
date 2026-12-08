/**
 * AnimateBox.dev — Text Reveal 04 (HTML/JS)
 * https://animatebox.dev
 *
 * Cascade-down character reveal on scroll (GSAP + ScrollTrigger).
 * © AnimateBox.dev — free / licensed use per product terms.
 */

/* Classic script — expects window.gsap + ScrollTrigger (file:// safe). */
const gsap = globalThis.gsap;
const ScrollTrigger = globalThis.ScrollTrigger;
if (!gsap) {
  throw new Error(
    "createTextReveal04: window.gsap missing — load ../vendor/gsap/dist/gsap.min.js first",
  );
}
if (!ScrollTrigger) {
  throw new Error(
    "createTextReveal04: window.ScrollTrigger missing — load ../vendor/gsap/dist/ScrollTrigger.min.js after gsap.min.js",
  );
}
gsap.registerPlugin(ScrollTrigger);

const DEFAULTS = {
  /** Clear / settle duration per character (seconds) */
  duration: 0.7,
  /** Delay between characters (cascade spacing) */
  stagger: 0.025,
  /** "end" = later glyphs settle first (cascade down the line) */
  staggerFrom: "end",
  delay: 0,
  ease: "power2.out",
  /** Initial Y offset in px (negative = from above) */
  y: -30,
  /** Initial rotateX in degrees (negative = tip away) */
  rotateX: -20,
  /** CSS perspective for the 3D tip (px) */
  perspective: 900,
  /** Starting opacity */
  fromOpacity: 0.3,
  /** Starting blur in px */
  blur: 5,
  start: "top 82%",
  end: "top 28%",
  /** false | true | number — scrub progress to scroll */
  scrub: true,
  once: true,
  /** Optional override; otherwise reads root textContent */
  text: null,
  color: null,
  mutedColor: null,
  background: null,
};

/**
 * @param {HTMLElement} root
 * @param {string} text
 */
function setPlainText(root, text) {
  root.textContent = text;
}

/**
 * Split into word groups + character spans (natural wrapping).
 * @param {HTMLElement} root
 * @returns {HTMLElement[]}
 */
function splitIntoChars(root) {
  const raw = (root.textContent || "").replace(/\s+/g, " ").trim();
  root.replaceChildren();
  /** @type {HTMLElement[]} */
  const chars = [];
  if (!raw) return chars;

  const words = root.appendChild(document.createElement("span"));
  words.className = "ab-text-reveal-04__words";
  words.setAttribute("aria-hidden", "true");

  const tokens = raw.split(" ");
  tokens.forEach((token, index) => {
    const word = document.createElement("span");
    word.className = "ab-text-reveal-04__word";
    word.dataset.wg = String(index);

    Array.from(token).forEach((ch) => {
      const char = document.createElement("span");
      char.className = "ab-text-reveal-04__char";
      char.textContent = ch;
      word.appendChild(char);
      chars.push(char);
    });

    words.appendChild(word);
    if (index < tokens.length - 1) {
      const space = document.createElement("span");
      space.className = "ab-text-reveal-04__space";
      space.innerHTML = "&nbsp;";
      words.appendChild(space);
    }
  });

  return chars;
}

/**
 * @param {HTMLElement} root
 * @param {typeof DEFAULTS} opts
 */
function applyTheme(root, opts) {
  if (opts.color) root.style.setProperty("--ab-tr04-color", opts.color);
  if (opts.mutedColor) root.style.setProperty("--ab-tr04-muted", opts.mutedColor);
  if (opts.background) root.style.setProperty("--ab-tr04-bg", opts.background);
}

/**
 * @param {HTMLElement | string} target
 * @param {Partial<typeof DEFAULTS>} options
 */
function createTextReveal04(target, options = {}) {
  const root =
    typeof target === "string" ? document.querySelector(target) : target;
  if (!root) throw new Error("createTextReveal04: root element not found");

  const opts = { ...DEFAULTS, ...options };
  /** @type {ScrollTrigger[]} */
  let triggers = [];
  /** @type {gsap.core.Tween | gsap.core.Timeline | null} */
  let tween = null;
  let accessibleLabel = "";
  /** @type {(() => void) | null} */
  let onResize = null;

  root.classList.add("ab-text-reveal-04");
  root.dataset.animatebox = "text-reveal-04";
  root.dataset.abBrand = "AnimateBox.dev";

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  root.dataset.reduced = reducedMotion ? "true" : "false";

  function teardownAnimation() {
    if (tween) {
      tween.kill();
      tween = null;
    }
    triggers.forEach((t) => t.kill());
    triggers = [];
    ScrollTrigger.getAll().forEach((st) => {
      if (st.trigger === root) st.kill();
    });
  }

  function build() {
    teardownAnimation();
    applyTheme(root, opts);

    if (typeof opts.text === "string" && opts.text.length) {
      setPlainText(root, opts.text);
    }

    accessibleLabel = (root.textContent || "").replace(/\s+/g, " ").trim();
    if (accessibleLabel) root.setAttribute("aria-label", accessibleLabel);

    const chars = splitIntoChars(root);
    if (!chars.length) return;

    const toColor =
      opts.color ||
      getComputedStyle(root).getPropertyValue("--ab-tr04-color").trim() ||
      "#f3f1ec";
    const fromColor =
      opts.mutedColor ||
      getComputedStyle(root).getPropertyValue("--ab-tr04-muted").trim() ||
      "#a1a1a1";

    if (reducedMotion) {
      gsap.set(chars, {
        y: 0,
        rotateX: 0,
        opacity: 1,
        filter: "none",
        color: toColor,
        clearProps: "transform,filter",
      });
      root.dataset.revealed = "true";
      return;
    }

    gsap.set(chars, {
      transformPerspective: opts.perspective,
      transformOrigin: "50% 50%",
      y: opts.y,
      rotateX: opts.rotateX,
      opacity: opts.fromOpacity,
      filter: `blur(${opts.blur}px)`,
      color: fromColor,
      force3D: true,
    });

    const stagger =
      typeof opts.stagger === "object"
        ? opts.stagger
        : { each: opts.stagger, from: opts.staggerFrom };

    const tweenVars = {
      y: 0,
      rotateX: 0,
      opacity: 1,
      filter: "blur(0px)",
      color: toColor,
      duration: opts.duration,
      ease: opts.ease,
      delay: opts.delay,
      stagger,
      overwrite: "auto",
      onComplete: () => {
        root.dataset.revealed = "true";
        gsap.set(chars, { clearProps: "filter" });
      },
    };

    if (opts.scrub) {
      tween = gsap.to(chars, {
        ...tweenVars,
        ease: opts.ease === "power2.out" ? "none" : opts.ease,
        scrollTrigger: {
          trigger: root,
          start: opts.start,
          end: opts.end,
          scrub: opts.scrub === true ? 0.65 : opts.scrub,
          invalidateOnRefresh: true,
        },
      });
      if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
    } else {
      tween = gsap.to(chars, {
        ...tweenVars,
        scrollTrigger: {
          trigger: root,
          start: opts.start,
          once: opts.once,
          toggleActions: opts.once
            ? "play none none none"
            : "play reverse play reverse",
          invalidateOnRefresh: true,
        },
      });
      if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
    }
  }

  build();

  onResize = () => {
    ScrollTrigger.refresh();
  };
  window.addEventListener("resize", onResize);

  return {
    setOptions(next = {}) {
      Object.assign(opts, next);
      if (accessibleLabel && typeof opts.text !== "string") {
        root.textContent = accessibleLabel;
      }
      build();
      ScrollTrigger.refresh();
    },
    play() {
      if (tween) tween.play(0);
    },
    refresh() {
      ScrollTrigger.refresh();
    },
    destroy() {
      teardownAnimation();
      if (onResize) {
        window.removeEventListener("resize", onResize);
        onResize = null;
      }
      if (accessibleLabel) root.textContent = accessibleLabel;
      root.removeAttribute("aria-label");
      delete root.dataset.revealed;
      delete root.dataset.reduced;
    },
  };
}

globalThis.createTextReveal04 = createTextReveal04;
