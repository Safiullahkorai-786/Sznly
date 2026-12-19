"use client";

import * as React from "react"
import { cn } from "@/lib/utils"

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>({
  className,
  checked: undefined,
  ...props
}) => {
  const [checked, setChecked] = React.useState(props.checked || false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newChecked = e.target.checked
    setChecked(newChecked)
    props.onCheckedChange?.(newChecked)
  }

  return (
    <div className="flex items-center space-x-2">
      <input
        type="checkbox"
        className={cn(
          "h-4 w-4 rounded border border-gray-300 rounded-sm focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          checked && "bg-plum checked:bg-plum checked:shadow-plum",
          className
        )}
        checked={checked}
        onChange={handleChange}
      />
      <span className="text-sm text-muted-foreground">{props.label || ""}</span>
    </div>
  )
})

Checkbox.displayName = "Checkbox"