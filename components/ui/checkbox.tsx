"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
  className?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    { id, checked, defaultChecked, onCheckedChange, label, className, ...props },
    ref
  ) {
    const [uncontrolledChecked, setUncontrolledChecked] = React.useState(
      defaultChecked ?? false
    );
    const isChecked =
      checked === undefined ? uncontrolledChecked : checked;

    function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
      if (checked === undefined) {
        setUncontrolledChecked(event.target.checked);
      }
      onCheckedChange?.(event.target.checked);
    }

    return (
      <div className={cn("flex items-center space-x-2", className)}>
        <input
          {...props}
          ref={ref}
          type="checkbox"
          id={id}
          checked={isChecked}
          onChange={handleChange}
          className="h-4 w-4 rounded border border-gray-300 accent-plum focus:ring-2 focus:ring-plum disabled:cursor-not-allowed disabled:opacity-50"
        />
        {label && (
          <label htmlFor={id} className="text-sm text-muted-foreground">
            {label}
          </label>
        )}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";
