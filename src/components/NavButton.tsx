"use client";

import { useRouter } from "next/navigation";

export function NavButton({
  href,
  className = "",
  onClick,
  children,
}: {
  href: string;
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        if (onClick) onClick();
        if (href.startsWith("tel:") || href.startsWith("mailto:")) {
          window.location.href = href;
        } else {
          router.push(href);
        }
      }}
      className={`cursor-pointer text-left ${className}`}
    >
      {children}
    </button>
  );
}
