import type { ButtonHTMLAttributes } from "react";
import clsx from "clsx";
type Variant = "primary" | "secondary" | "accent" | "ghost" | "danger";
export function Button({ variant = "secondary", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) { return <button className={clsx("button", variant === "primary" && "button-primary", variant === "accent" && "button-yellow", variant === "ghost" && "button-ghost", variant === "danger" && "button-danger", className)} {...props} />; }
