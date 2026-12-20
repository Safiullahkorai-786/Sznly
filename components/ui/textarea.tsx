"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  placeholder?: string;
  className?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    { id, placeholder, value, defaultValue, onChange, className, ...props },
    ref
  ) {
    return (
      <textarea
        {...props}
        ref={ref}
        id={id}
        placeholder={placeholder}
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        onChange={onChange}
        className={cn(
          "w-full resize-none rounded-lg border border-gray-200 bg-white p-2.5 text-sm shadow-sm transition-colors focus:ring-2 focus:ring-plum placeholder:text-muted-foreground disabled:opacity-50",
          className
        )}
      />
    );
  }
);

Textarea.displayName = "Textarea";
