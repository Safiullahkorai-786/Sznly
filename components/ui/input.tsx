"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ 
  id, 
  type = "text", 
  placeholder, 
  value, 
  onChange, 
  className, 
  ...props 
}: InputProps) => {
  // Extract known React Input attributes to avoid spread conflicts
  const { required, ...rest } = props;
  
  return (
    <input
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={cn(
        "bg-white rounded-lg border border-gray-200 rounded-md p-2.5 text-sm shadow-sm ring-1 focus:ring-2 focus:ring-primary transition-colors",
        "placeholder:text-muted-foreground disabled:opacity-50",
        "required:outline-none required:ring-2 required:ring-primary",
        className
      )}
      {...rest}
    />
  );
});

Input.displayName = "Input";