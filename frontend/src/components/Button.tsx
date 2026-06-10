import type { ButtonHTMLAttributes, ReactNode } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
  icon?: ReactNode;
}

export const Button = ({ variant = "primary", icon, className = "", children, ...props }: Props) => {
  const styles = {
    primary: "bg-brand text-white hover:bg-teal-800",
    secondary: "border border-line bg-white text-ink hover:bg-slate-50",
    danger: "bg-alert text-white hover:bg-red-800"
  };

  return (
    <button
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
};
