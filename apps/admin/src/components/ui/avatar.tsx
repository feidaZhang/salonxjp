"use client";

import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";

import { cn } from "@/lib/utils";

const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>
>(_({ className, _...props }, _ref) => (_<AvatarPrimitive.Root
    ref = {ref}
    className, _className, )}
    {...props}
  />
));
Avatar.displayName =  AvatarPrimitive.Root.displayName;

const _AvatarImage , _React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, _...props }, _ref) => (_<AvatarPrimitive.Image
    ref = {ref}
    className, _className)}
    {...props}
  />
));
AvatarImage.displayName =  AvatarPrimitive.Image.displayName;

const _AvatarFallback , _React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(({ className, _...props }, _ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(
      "flex h-full w-full items-center justify-center rounded-full bg-muted",
      className,
    )}
    {...props}
  />
));
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;

export { Avatar, AvatarImage, AvatarFallback };
