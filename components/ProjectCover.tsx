"use client";

import Image from "next/image";
import { useState } from "react";

type ProjectCoverProps = {
    src?: string | null;
    title: string;
    alt: string;
    sizes: string;
    priority?: boolean;
};

export function ProjectCover({ src, title, alt, sizes, priority = false }: ProjectCoverProps) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const showImage = Boolean(src) && failedSrc !== src;

    return (
        <div className="relative aspect-[16/10] rounded-[14px] overflow-hidden border border-[var(--border)] bg-[color-mix(in_oklab,var(--bg)_70%,var(--surface))] shadow-lg group">
            {showImage && src ? (
                <>
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent)]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none" />
                    <Image
                        src={src}
                        alt={alt}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes={sizes}
                        priority={priority}
                        onError={() => setFailedSrc(src)}
                    />
                </>
            ) : (
                <div
                    role="img"
                    aria-label={alt}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[color-mix(in_oklab,var(--accent)_14%,var(--surface))] to-[var(--surface)] p-6 text-center"
                >
                    <span className="icon-[tabler--code] size-10 text-[var(--accent)]" aria-hidden />
                    <span className="text-lg font-semibold text-[var(--fg)] break-words">{title}</span>
                </div>
            )}
        </div>
    );
}
