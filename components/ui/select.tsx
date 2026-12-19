"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.HTMLAttributes<HTMLSelectElement> {
  onValueChange?: (value: string) => void;
  defaultValue?: string;
}

// SelectValue props type
export interface SelectValueProps {
  className?: string;
  children?: React.ReactNode;
}

// SelectValue component
export const SelectValue = React.memo(function SelectValue({ className, children, ...rest }: SelectValueProps) {
  return (
    <span className={cn("select-none", className ?? "")} {...rest}>
      {children}
    </span>
  );
});

// Select component
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ className, children, onValueChange, defaultValue, ...props }: SelectProps, ref) {
    const [value, setValue] = React.useState(defaultValue || "");

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setValue(e.target.value);
      onValueChange?.(e.target.value);
    };

    return (
      <select
        ref={ref}
        onChange={handleChange}
        value={value}
        className={className}
        {...props}
      >
        {children}
      </select>
    );
  }
);

Select.displayName = "Select";

// SelectTrigger
export const SelectTrigger = React.forwardRef<HTMLDivElement>(function SelectTrigger({ className, children, ...props }: SelectProps) {
  return (
    <div
      className={cn(
        "flex items-center cursor-pointer select-none rounded-lg border border-gray-200 rounded-md p-2.5 text-sm shadow-sm ring-1 focus:ring-2 focus:ring-primary transition-colors disabled:opacity-50 hover:bg-accent",
        className ?? ""
      )}
      {...props}
    >
      <SelectValue className="mr-2"/>
      {children}
    </div>
  );
});

// SelectContent component
export const SelectContent = React.forwardRef<HTMLDivElement>(function SelectContent({
  className,
  children,
  ...props
}: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "absolute z-10 max-h-96 w-64 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg ring-offset-white ring-1 focus:outline-none",
        "focus-visible:ring-2 focus-visible:ring-primary",
        "shadow-md",
        "disabled:pointer-events-none",
        "data-[state=open]:z-20",
        "data-[state=open]:focus-visible:ring-4",
        "data-[state=open]:focus-visible:ring-2",
        className ?? ""
      )}
      {...props}
    >
      {children}
    </div>
  );
});

// SelectItemProps interface
export interface SelectItemProps {
  value: string;
  className?: string;
  onSelect?: (value: string) => void;
  disabled?: boolean;
  children?: React.ReactNode;
}

// SelectItem component
export const SelectItem = React.forwardRef<HTMLDivElement>(function SelectItem(
  { value, className, onSelect, disabled = false, children, ...props }: SelectItemProps
) {
  return (
    <div
      onClick={onSelect ? () => onSelect(value) : undefined}
      className={cn(
        "relative flex cursor-default select-none items-center rounded-sm py-1.5 pr-8 pl-2 text-sm outline-none focus:bg-accent focus:text-plum focus:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "data-[state=selected]:bg-accent",
        "data-[state=selected]:text-white",
        className ?? ""
      )}
      {...props}
    >
      {value}
      {children}
    </div>
  );
});
