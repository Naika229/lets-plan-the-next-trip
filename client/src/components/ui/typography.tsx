import { cn } from "@/lib/utils";
import { forwardRef, type HTMLAttributes } from "react";

interface TypographyProps extends HTMLAttributes<HTMLElement> {
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div";
}

const H1 = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h1
      ref={ref}
      className={cn(
        "scroll-m-20 font-serif text-4xl font-bold tracking-tight lg:text-5xl",
        className
      )}
      {...props}
    />
  )
);
H1.displayName = "H1";

const H2 = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h2
      ref={ref}
      className={cn(
        "scroll-m-20 font-sans text-3xl font-semibold tracking-tight first:mt-0",
        className
      )}
      {...props}
    />
  )
);
H2.displayName = "H2";

const H3 = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn(
        "scroll-m-20 font-sans text-2xl font-semibold tracking-tight",
        className
      )}
      {...props}
    />
  )
);
H3.displayName = "H3";

const H4 = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h4
      ref={ref}
      className={cn(
        "scroll-m-20 font-sans text-xl font-semibold tracking-tight",
        className
      )}
      {...props}
    />
  )
);
H4.displayName = "H4";

const Body = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn("font-sans text-base leading-7", className)}
      {...props}
    />
  )
);
Body.displayName = "Body";

const BodyLarge = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn("font-sans text-lg leading-7", className)}
      {...props}
    />
  )
);
BodyLarge.displayName = "BodyLarge";

const Small = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn("font-sans text-sm leading-5", className)}
      {...props}
    />
  )
);
Small.displayName = "Small";

const Muted = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn("font-sans text-sm text-muted-foreground", className)}
      {...props}
    />
  )
);
Muted.displayName = "Muted";

const Lead = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn("font-sans text-xl text-muted-foreground", className)}
      {...props}
    />
  )
);
Lead.displayName = "Lead";

export { H1, H2, H3, H4, Body, BodyLarge, Small, Muted, Lead };
