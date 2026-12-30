import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "@/components/icons/Icons";

interface ButtonBaseProps {
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "lg";
  withArrow?: boolean;
  className?: string;
  children: React.ReactNode;
}

type ButtonAsButton = ButtonBaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = ButtonBaseProps & {
  href: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  "aria-label"?: string;
  "data-cursor"?: string;
};

export function Button(props: ButtonAsButton | ButtonAsLink) {
  const {
    variant = "primary",
    size = "md",
    withArrow = false,
    className = "",
    children,
  } = props;

  const sizeStyles =
    size === "lg"
      ? "min-h-[52px] px-7 py-3.5 text-[0.9375rem]"
      : "min-h-[46px] px-5 py-2.5 text-[0.875rem]";

  // Solid amber strictly pairs with #0E0D0B ink (7.97:1 AAA contrast).
  const variantStyles = {
    primary:
      "bg-accent text-bg border border-accent hover:bg-ink hover:border-ink hover:text-bg",
    secondary:
      "bg-transparent text-ink border border-line hover:border-accent hover:text-accent",
    ghost:
      "bg-transparent text-ink border border-transparent hover:text-accent px-0",
  }[variant];

  const classes = [
    "group relative inline-flex items-center justify-center gap-3 font-medium tracking-[0.01em]",
    "rounded-none transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
    "cursor-pointer select-none whitespace-nowrap",
    "disabled:opacity-50 disabled:cursor-not-allowed",
    sizeStyles,
    variantStyles,
    className,
  ].join(" ");

  const inner = (
    <>
      <span>{children}</span>
      {withArrow ? (
        <ArrowUpRight
          size={16}
          className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px] group-hover:-translate-y-[3px] shrink-0"
        />
      ) : null}
    </>
  );

  if (typeof props.href === "string") {
    return (
      <Link
        href={props.href}
        target={props.target}
        rel={props.rel}
        onClick={props.onClick}
        aria-label={props["aria-label"]}
        data-cursor={props["data-cursor"]}
        className={classes}
      >
        {inner}
      </Link>
    );
  }

  const {
    variant: _v,
    size: _s,
    withArrow: _a,
    className: _c,
    children: _ch,
    href: _h,
    ...buttonProps
  } = props;

  return (
    <button className={classes} {...buttonProps}>
      {inner}
    </button>
  );
}
