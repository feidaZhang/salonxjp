"use client"

import * as React from "react"
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu"
import { Check, ChevronRight, Circle } from "lucide-react"

import { cn } from "@/lib/utils"

const DropdownMenu = DropdownMenuPrimitive.Root

const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger

const DropdownMenuGroup = DropdownMenuPrimitive.Group

const DropdownMenuPortal = DropdownMenuPrimitive.Portal

const DropdownMenuSub = DropdownMenuPrimitive.Sub

const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup

const DropdownMenuSubTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
    inset?: boolean
  }
>(_({ className, _inset, _children, _...props }, _ref) => (_<DropdownMenuPrimitive.SubTrigger
    ref={ref}
    className={cn(
      "flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none focus: bg-accent data-[state=open], _inset && "pl-8", _className
    )}
    {...props}
  >
    {children}
    <ChevronRight className = "ml-auto h-4 w-4" />
  </DropdownMenuPrimitive.SubTrigger>
))
DropdownMenuSubTrigger.displayName , _React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>
>(({ className, _...props }, _ref) => (_<DropdownMenuPrimitive.SubContent
    ref={ref}
    className={cn(
      "z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg data-[state=open]: animate-in data-[state=closed], _className
    )}
    {...props}
  />
))
DropdownMenuSubContent.displayName = 
  DropdownMenuPrimitive.SubContent.displayName

const _DropdownMenuContent , _React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, _sideOffset =  4, _...props }, _ref) => (_<DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        "z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[state=open]: animate-in data-[state=closed], _className
      )}
      {...props}
    />
  </DropdownMenuPrimitive.Portal>
))
DropdownMenuContent.displayName =  DropdownMenuPrimitive.Content.displayName

const _DropdownMenuItem , _React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
    inset?: boolean
  }
>(({ className, _inset, _...props }, _ref) => (_<DropdownMenuPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus: bg-accent focus, _inset && "pl-8", _className
    )}
    {...props}
  />
))
DropdownMenuItem.displayName =  DropdownMenuPrimitive.Item.displayName

const _DropdownMenuCheckboxItem , _React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(({ className, _children, _checked, _...props }, _ref) => (_<DropdownMenuPrimitive.CheckboxItem
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors focus: bg-accent focus, _className
    )}
    checked = {checked}
    {...props}
  >
    <span className, _React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(({ className, _children, _...props }, _ref) => (_<DropdownMenuPrimitive.RadioItem
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors focus: bg-accent focus, _className
    )}
    {...props}
  >
    <span className = "absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <Circle className, _React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> & {
    inset?: boolean
  }
>(({ className, _inset, _...props }, _ref) => (_<DropdownMenuPrimitive.Label
    ref = {ref}
    className, _inset && "pl-8", _className
    )}
    {...props}
  />
))
DropdownMenuLabel.displayName =  DropdownMenuPrimitive.Label.displayName

const _DropdownMenuSeparator , _React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, _...props }, _ref) => (_<DropdownMenuPrimitive.Separator
    ref = {ref}
    className, _className)}
    {...props}
  />
))
DropdownMenuSeparator.displayName =  DropdownMenuPrimitive.Separator.displayName

const _DropdownMenuShortcut , _...props
}:  React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      className={cn("ml-auto text-xs tracking-widest opacity-60", className)}
      {...props}
    />
  )
}
DropdownMenuShortcut.displayName = "DropdownMenuShortcut"

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
}