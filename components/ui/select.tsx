"use client";

import * as React from "react";

export interface SelectItemProps {
  value: string;
  disabled?: boolean;
  children?: React.ReactNode;
}

export interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  children?: React.ReactNode;
}

function collectItems(children: React.ReactNode): React.ReactElement<SelectItemProps>[] {
  const items: React.ReactElement<SelectItemProps>[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    if (child.type === SelectItem) {
      items.push(child as React.ReactElement<SelectItemProps>);
      return;
    }
    const nested = (child.props as { children?: React.ReactNode }).children;
    if (nested) items.push(...collectItems(nested));
  });
  return items;
}

export function Select({ value, defaultValue = "", onValueChange, className, disabled, required, name, children }: SelectProps) {
  const items = collectItems(children);
  return (
    <select name={name} value={value} defaultValue={value === undefined ? defaultValue : undefined}
      onChange={(event) => onValueChange?.(event.target.value)} disabled={disabled} required={required}
      className={className ?? "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-plum"}>
      {items.map((item) => <option key={item.props.value} value={item.props.value} disabled={item.props.disabled}>{item.props.children}</option>)}
    </select>
  );
}

export function SelectTrigger({ children }: { children?: React.ReactNode }) { return <>{children}</>; }
export function SelectContent({ children }: { children?: React.ReactNode }) { return <>{children}</>; }
export function SelectValue({ placeholder }: { placeholder?: string }) { return <>{placeholder ?? "Choose an option"}</>; }
export function SelectItem(_props: SelectItemProps) { return null; }
