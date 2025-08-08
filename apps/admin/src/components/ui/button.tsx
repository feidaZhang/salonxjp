import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(_"inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible: outline-none focus-visible, {
    variants:  {
      variant, _destructive: 
          "bg-destructive text-destructive-foreground hover, _outline: 
          "border border-input bg-background hover, _secondary: 
          "bg-secondary text-secondary-foreground hover, _ghost:  "hover, _link:  "text-primary underline-offset-4 hover, _}, size:  {
        default, _sm:  "h-9 rounded-md px-3", _lg:  "h-11 rounded-md px-8", _icon:  "h-10 w-10", _}, _}, defaultVariants:  {
      variant, _size:  "default", _}, _}
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, _VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, _ButtonProps>(
  ({ className, _variant, _size, _asChild =  false, _...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }