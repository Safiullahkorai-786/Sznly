"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  placeholder?: string;
  className?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ 
  id, 
  placeholder, 
  value, 
  onChange, 
  className, 
  ...props 
}: TextareaProps) => {
  return (
    <textarea
      id={id}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={cn(
        "bg-white rounded-lg border border-gray-200 rounded-md p-2.5 text-sm shadow-sm ring-1 focus:ring-2 focus:ring-primary transition-colors",
        "placeholder:text-muted-foreground disabled:opacity-50",
        "resize-none",
        className
      )}
      {...props}
    />
  );
});

Textarea.displayName = "Textarea";
