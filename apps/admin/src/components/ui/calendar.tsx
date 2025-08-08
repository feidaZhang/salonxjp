"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export type _CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className, _classNames, _showOutsideDays =  true, _...props
}:  CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", _className)}
      classNames={{
        months:  "flex flex-col sm, _month:  "space-y-4", _caption:  "flex justify-center pt-1 relative items-center", _caption_label:  "text-sm font-medium", _nav:  "space-x-1 flex items-center", _nav_button:  cn(
          buttonVariants({ variant, _"h-7 w-7 bg-transparent p-0 opacity-50 hover: opacity-100"
        ), _nav_button_previous:  "absolute left-1", _nav_button_next:  "absolute right-1", _table:  "w-full border-collapse space-y-1", _head_row:  "flex", _head_cell: 
          "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]", _row:  "flex w-full mt-2", _cell:  "h-9 w-9 text-center text-sm p-0 relative [&, _day:  cn(
          buttonVariants({ variant, _"h-9 w-9 p-0 font-normal aria-selected: opacity-100"
        ), _day_range_end:  "day-range-end", _day_selected: 
          "bg-primary text-primary-foreground hover, _day_today:  "bg-accent text-accent-foreground", _day_outside: 
          "day-outside text-muted-foreground opacity-50 aria-selected, _day_disabled:  "text-muted-foreground opacity-50", _day_range_middle: 
          "aria-selected, _day_hidden:  "invisible", _...classNames, _}}
      components={{
        IconLeft:  ({ ...props }) => <ChevronLeft className="h-4 w-4" />,
        IconRight: ({ ...props }) => <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }