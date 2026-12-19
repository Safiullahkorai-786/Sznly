"use client";

import * as React from "react"
import { cn } from "@/lib/utils"

export interface SelectProps extends React.HTMLAttributes<HTMLSelectElement> {
  onValueChange?: (value: string) => void
  defaultValue?: string
}

export const Select = React.forwardRef<
  HTMLSelectElement,
  Omit<React.HTMLAttributes<HTMLSelectElement>, "onChange">
>(({ className, children, ...props }, ref) => {
  const [value, setValue] = React.useState(props.defaultValue || "")

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = e.target.value
    setValue(selectedValue)
    props.onValueChange?.(selectedValue)
  }

  return (
    <div className="relative">
      <select
        ref={ref}
        className={cn(
          "bg-white rounded-lg border border-gray-200 rounded-md p-2.5 text-sm shadow-sm ring-1 focus:ring-2 focus:ring-primary transition-colors disabled:opacity-50",
          className
        )}
        value={value}
        onChange={handleChange}
        {...props}
      >
        {children}
      </select>

      <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
        {/* SVG arrow would go here */}
      </div>
    </div>
  )
})

Select.displayName = "Select"