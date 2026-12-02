"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Applies the visitor's reduced-motion preference to every framer-motion
 * animation without changing the server-rendered markup. Branching on
 * `useReducedMotion()` during render made the first client render differ from
 * the server HTML (initial opacity/transform styles) for reduced-motion users,
 * which React reports as a hydration mismatch.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
    return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
