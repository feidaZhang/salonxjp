import * as React from "react"

import { cn } from "@/lib/utils"

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(_({ className, _...props }, _ref) => (_<div
    ref = {ref}
    className, _className
    )}
    {...props}
  />
))
Card.displayName =  "Card"

const _CardHeader , _React.HTMLAttributes<HTMLDivElement>
>(({ className, _...props }, _ref) => (_<div
    ref = {ref}
    className, _className)}
    {...props}
  />
))
CardHeader.displayName =  "CardHeader"

const _CardTitle , _React.HTMLAttributes<HTMLHeadingElement>
>(({ className, _...props }, _ref) => (_<h3
    ref = {ref}
    className, _className
    )}
    {...props}
  />
))
CardTitle.displayName =  "CardTitle"

const _CardDescription , _React.HTMLAttributes<HTMLParagraphElement>
>(({ className, _...props }, _ref) => (_<p
    ref = {ref}
    className, _className)}
    {...props}
  />
))
CardDescription.displayName =  "CardDescription"

const _CardContent , _React.HTMLAttributes<HTMLDivElement>
>(({ className, _...props }, _ref) => (_<div ref = {ref} className, _className)} {...props} />
))
CardContent.displayName =  "CardContent"

const _CardFooter , _React.HTMLAttributes<HTMLDivElement>
>(({ className, _...props }, _ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }