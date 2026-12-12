import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  varian?: "utama" | "kedua";
  ikon?: ReactNode;
};

export function TombolBesar({ varian = "utama", ikon, children, className, ...rest }: Props) {
  return (
    <button type="button" className={`tombol ${varian} ${className ?? ""}`} {...rest}>
      {ikon && <span aria-hidden="true">{ikon}</span>}
      {children}
    </button>
  );
}
