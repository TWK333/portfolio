import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

type AnimatedRevealProps<T extends ElementType> = {
  as?: T;
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "className">;

export function AnimatedReveal<T extends ElementType = "div">({
  as,
  children,
  className = "",
  ...props
}: AnimatedRevealProps<T>) {
  const Component = as ?? "div";
  return (
    <Component className={`reveal ${className}`.trim()} {...props}>
      {children}
    </Component>
  );
}
