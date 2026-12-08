"use client";

/**
 * AnimateBox.dev — Text Reveal 04 (React)
 * https://animatebox.dev
 *
 * Scroll-scrubbed cascade-down character reveal. Client component — mount on headlines.
 * © AnimateBox.dev — free / licensed use per product terms.
 */

import { useEffect, useMemo, useRef } from "react";
import { createTextReveal04 } from "./text-reveal-04.js";
import "./TextReveal04.css";

function resolveCopy(text, children) {
  if (typeof text === "string") return text;
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) {
    return children
      .map((child) =>
        typeof child === "string" || typeof child === "number" ? String(child) : ""
      )
      .join("")
      .replace(/\s+/g, " ")
      .trim();
  }
  return "";
}

/**
 * @param {{
 *   children?: import("react").ReactNode,
 *   text?: string,
 *   duration?: number,
 *   stagger?: number,
 *   staggerFrom?: string | number,
 *   delay?: number,
 *   ease?: string,
 *   y?: number,
 *   rotateX?: number,
 *   perspective?: number,
 *   fromOpacity?: number,
 *   blur?: number,
 *   start?: string,
 *   end?: string,
 *   scrub?: boolean | number,
 *   once?: boolean,
 *   color?: string,
 *   mutedColor?: string,
 *   background?: string,
 *   className?: string,
 *   as?: keyof HTMLElementTagNameMap,
 * }} props
 */
export function TextReveal04({
  children,
  text,
  duration = 0.7,
  stagger = 0.025,
  staggerFrom = "end",
  delay = 0,
  ease = "power2.out",
  y = -30,
  rotateX = -20,
  perspective = 900,
  fromOpacity = 0.3,
  blur = 5,
  start = "top 82%",
  end = "top 28%",
  scrub = true,
  once = true,
  color,
  mutedColor,
  background,
  className = "",
  as: Tag = "h1",
}) {
  const rootRef = useRef(null);
  const copy = useMemo(() => resolveCopy(text, children), [text, children]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !copy) return undefined;

    const instance = createTextReveal04(root, {
      text: copy,
      duration,
      stagger,
      staggerFrom,
      delay,
      ease,
      y,
      rotateX,
      perspective,
      fromOpacity,
      blur,
      start,
      end,
      scrub,
      once,
      color,
      mutedColor,
      background,
    });

    return () => instance.destroy();
  }, [
    copy,
    duration,
    stagger,
    staggerFrom,
    delay,
    ease,
    y,
    rotateX,
    perspective,
    fromOpacity,
    blur,
    start,
    end,
    scrub,
    once,
    color,
    mutedColor,
    background,
  ]);

  return (
    <Tag
      ref={rootRef}
      className={`ab-text-reveal-04 ${className}`.trim()}
      data-animatebox="text-reveal-04"
      data-ab-brand="AnimateBox.dev"
    >
      {copy}
    </Tag>
  );
}

export default TextReveal04;
