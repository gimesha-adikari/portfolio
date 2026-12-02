"use client";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
export default function Reveal({
                                   children,
                                   delay = 0,
                                   className = "",
                                   duration = 0.5,
                                   fade = false,
                                   y = 20,
                               }: {
    children: ReactNode;
    delay?: number;
    className?: string;
    duration?: number;
    fade?: boolean;
    y?: number;
}) {
    return (
        <motion.div
            initial={{ opacity: fade ? 0 : 1, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
            className={className}
            data-reveal="true"
        >
            {children}
        </motion.div>
    );
}
