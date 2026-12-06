"use client";

import { useTheme } from "@/hooks/useTheme";
import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { appearance = "system" } = useTheme();

  return (
    <Sonner
      theme={appearance as ToasterProps["theme"]}
      className="toaster group"
      position="top-center"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "glass tg-toast flex items-center gap-2.5 px-4 py-2.5 text-sm shadow-lg",
          title: "font-medium",
          description: "text-xs opacity-75",
          actionButton: "tg-btn ml-2 text-xs px-3 min-h-7",
          cancelButton: "tg-btn ml-2 text-xs px-3 min-h-7",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
