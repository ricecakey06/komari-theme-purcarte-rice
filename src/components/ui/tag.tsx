import { Badge } from "@radix-ui/themes";
import React, { useState, useRef, useLayoutEffect } from "react";
import { cn } from "@/utils";
import { useAppConfig } from "@/config";
import { allColors } from "@/config/default";
import type { ColorType } from "@/config/default";
import Tips from "./tips";

interface TagProps extends React.HTMLAttributes<HTMLDivElement> {
  tags: string[];
}

const parseTagWithColor = (tag: string) => {
  const colorMatch = tag.match(/<(\w+)>$/);
  if (colorMatch) {
    const color = colorMatch[1].toLowerCase();
    const text = tag.replace(/<\w+>$/, "");
    if (allColors.includes(color as ColorType)) {
      return { text, color: color as ColorType };
    }
  }
  return { text: tag, color: null as ColorType | null };
};

interface TagItemProps {
  tag: string;
  badgeColor: ColorType;
  explicitColor: ColorType | null;
  enableTransparentTags: boolean;
  enableLiquidGlass: boolean;
}

const TagItem: React.FC<TagItemProps> = ({
  tag,
  badgeColor,
  explicitColor,
  enableTransparentTags,
  enableLiquidGlass,
}) => {
  const [isOverflow, setIsOverflow] = useState(false);
  const tagRef = useRef<HTMLDivElement>(null);
  const { text } = parseTagWithColor(tag);

  useLayoutEffect(() => {
    const element = tagRef.current;
    if (element && element.scrollWidth > element.clientWidth) {
      setIsOverflow(true);
    }
  }, [text]);

  let tagContent: React.ReactNode;
  if (enableLiquidGlass) {
    tagContent = (
      <div
        ref={tagRef}
        className="tg-tag max-w-full overflow-hidden text-ellipsis"
      >
        {explicitColor && (
          <span
            className="inline-block size-1.5 shrink-0 rounded-full"
            style={{ background: `var(--${explicitColor}-9, var(--tg-sky))` }}
            aria-hidden="true"
          />
        )}
        <span className="truncate">{text}</span>
      </div>
    );
  } else if (!enableTransparentTags) {
    tagContent = (
      <Badge
        ref={tagRef}
        color={badgeColor}
        variant="surface"
        className="text-sm !block !flex-shrink overflow-hidden !text-ellipsis"
      >
        <label className="text-xs">{text}</label>
      </Badge>
    );
  } else {
    tagContent = (
      <div
        ref={tagRef}
        data-accent-color={badgeColor}
        className={cn(
          "rt-reset rt-Badge rt-r-size-1 !text-xs transition-colors rt-Badge-tag-transparent !block !flex-shrink overflow-hidden text-ellipsis"
        )}
      >
        {text}
      </div>
    );
  }

  if (isOverflow) {
    return (
      <Tips className="w-full" mode="popup" side="top" trigger={tagContent}>
        {text}
      </Tips>
    );
  }

  return tagContent;
};

const Tag = React.forwardRef<HTMLDivElement, TagProps>(
  ({ className, tags, ...props }, ref) => {
    const { enableTransparentTags, tagDefaultColorList, enableLiquidGlass } =
      useAppConfig();

    const colorList = React.useMemo(() => {
      return tagDefaultColorList
        .split(",")
        .map((color: string) => color.trim()) as ColorType[];
    }, [tagDefaultColorList]);

    return (
      <div
        ref={ref}
        className={cn("flex flex-wrap gap-1.5 w-full", className)}
        {...props}
      >
        {tags.map((tag, index) => {
          const { color } = parseTagWithColor(tag);
          const badgeColor = color || colorList[index % colorList.length];
          return (
            <TagItem
              key={index}
              tag={tag}
              badgeColor={badgeColor}
              explicitColor={color}
              enableTransparentTags={enableTransparentTags}
              enableLiquidGlass={enableLiquidGlass}
            />
          );
        })}
      </div>
    );
  }
);

Tag.displayName = "Tag";

export { Tag };
