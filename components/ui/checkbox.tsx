"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id?: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
  className?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(({ 
  id, 
  checked = false, 
  onCheckedChange, 
  label, 
  className, 
  ...props 
}: CheckboxProps) => {
  const [isChecked, setIsChecked] = React.useState(checked);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsChecked(e.target.checked);
    onCheckedChange?.(e.target.checked);
  };
  
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <input
        type="checkbox"
        id={id}
        checked={isChecked}
        onChange={handleChange}
        className={cn(
          "h-4 w-4 rounded border border-gray-300 rounded-sm focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          isChecked && "bg-plum isChecked:bg-plum isChecked:shadow-plum"
        )}
      />
      {label ? (
        <label htmlFor={id} className="text-sm text-muted-foreground">
          {label}
        </label>
      ) : null}
    </div>
  );
});

Checkbox.displayName = "Checkbox";