"use client";

import Image from "next/image";
import { useState } from "react";

type HeroAvatarProps = {
    src: string;
    alt: string;
    initials: string;
};

/** Tiny client island: swaps to an initials badge if the remote avatar fails to load. */
export function HeroAvatar({ src, alt, initials }: HeroAvatarProps) {
    const [failed, setFailed] = useState(false);

    return (
        <span
            className="relative inline-flex size-14 shrink-0 md:size-20 items-center justify-center overflow-hidden rounded-full border border-[var(--border)] bg-[var(--surface)] ring-2 ring-[color-mix(in_oklab,var(--accent)_35%,transparent)] ring-offset-2 ring-offset-[var(--bg)]"
        >
            {failed ? (
                <span
                    role="img"
                    aria-label={alt}
                    className="text-lg font-bold tracking-tight text-[var(--accent)] md:text-2xl"
                >
                    {initials}
                </span>
            ) : (
                <Image
                    src={src}
                    alt={alt}
                    width={80}
                    height={80}
                    priority
                    sizes="(min-width: 768px) 80px, 56px"
                    className="size-full object-cover"
                    onError={() => setFailed(true)}
                />
            )}
        </span>
    );
}
