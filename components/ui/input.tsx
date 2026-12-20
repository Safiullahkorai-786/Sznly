"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { id, type = "text", placeholder, value, defaultValue, onChange, className, ...props },
  ref
) {
  return (
    <input
      {...props}
      ref={ref}
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      defaultValue={value === undefined ? defaultValue : undefined}
      onChange={onChange}
      className={cn(
        "rounded-lg border border-gray-200 bg-white p-2.5 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-plum disabled:opacity-50",
        className ?? ""
      )}
    />
  );
});

Input.displayName = "Input";
