"use client";

import Image from "next/image";
import { useState } from "react";
import { getInitials } from "@/lib/initials";
import { cn } from "@/lib/utils";

const sizes = {
  small: { pixels: 32, className: "size-8 text-xs" },
  large: { pixels: 128, className: "size-32 text-3xl" },
};

interface AvatarProps {
  name: string;
  src: string | null;
  size: keyof typeof sizes;
}

export default function Avatar({ name, src, size }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const { pixels, className } = sizes[size];
  const shape = cn("shrink-0 rounded-full", className);

  if (src && src !== failedSrc) {
    return (
      <Image
        src={src}
        alt=""
        width={pixels}
        height={pixels}
        unoptimized={!src.startsWith("/") || src.startsWith("//")}
        className={cn(shape, "object-cover")}
        onError={() => setFailedSrc(src)}
      />
    );
  }

  return (
    <span
      aria-hidden
      className={cn(
        shape,
        "flex items-center justify-center bg-primary/10 font-semibold text-primary",
      )}
    >
      {getInitials(name)}
    </span>
  );
}
