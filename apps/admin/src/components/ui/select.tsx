"use client"

import * as React from "react"
import * as SelectPrimitive from "@radix-ui/react-select"
import { Check, ChevronDown, ChevronUp } from "lucide-react"

import { cn } from "@/lib/utils"

const Select = SelectPrimitive.Root

const SelectGroup = SelectPrimitive.Group

const SelectValue = SelectPrimitive.Value

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(_({ className, _children, _...props }, _ref) => (_<SelectPrimitive.Trigger
    ref={ref}
    className={cn(
      "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder: text-muted-foreground focus, _className
    )}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      <ChevronDown className = "h-4 w-4 opacity-50" />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
))
SelectTrigger.displayName , _React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, _...props }, _ref) => (_<SelectPrimitive.ScrollUpButton
    ref = {ref}
    className, _className
    )}
    {...props}
  >
    <ChevronUp className = "h-4 w-4" />
  </SelectPrimitive.ScrollUpButton>
))
SelectScrollUpButton.displayName , _React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, _...props }, _ref) => (_<SelectPrimitive.ScrollDownButton
    ref = {ref}
    className, _className
    )}
    {...props}
  >
    <ChevronDown className = "h-4 w-4" />
  </SelectPrimitive.ScrollDownButton>
))
SelectScrollDownButton.displayName , _React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, _children, _position =  "popper", _...props }, _ref) => (_<SelectPrimitive.Portal>
    <SelectPrimitive.Content
      ref={ref}
      className={cn(
        "relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]: animate-in data-[state=closed], _position === "popper" &&
          "data-[side=bottom]: translate-y-1 data-[side=left], _className
      )}
      position = {position}
      {...props}
    >
      <SelectScrollUpButton />
      <SelectPrimitive.Viewport
        className, _position = , _React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, _...props }, _ref) => (_<SelectPrimitive.Label
    ref = {ref}
    className, _className)}
    {...props}
  />
))
SelectLabel.displayName =  SelectPrimitive.Label.displayName

const _SelectItem , _React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, _children, _...props }, _ref) => (_<SelectPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus: bg-accent focus, _className
    )}
    {...props}
  >
    <span className = "absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <SelectPrimitive.ItemIndicator>
        <Check className, _React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, _...props }, _ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn("-mx-1 my-1 h-px bg-muted", className)}
    {...props}
  />
))
SelectSeparator.displayName = SelectPrimitive.Separator.displayName

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
}