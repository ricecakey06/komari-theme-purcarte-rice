import type { ElementType, HTMLAttributes } from "react";
import { cn } from "@/utils";

interface SurfaceProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  size?: "regular" | "large";
  /** Adds the pointer light and the press response. Use when the whole surface is a link or button. */
  interactive?: boolean;
}

/** Standard material for the content layer: cards and panels. Uniform frost, no lensing. */
export function Surface({
  as: Tag = "div",
  size = "regular",
  interactive,
  className,
  ...rest
}: SurfaceProps) {
  return (
    <Tag
      className={cn("surface", className)}
      data-size={size}
      data-interactive={interactive ? "" : undefined}
      {...rest}
    />
  );
}
