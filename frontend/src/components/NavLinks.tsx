"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/voices", label: "Voices" },
  { href: "/record", label: "Record" },
  { href: "/generate", label: "Generate" },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <div className="flex gap-6 text-sm font-medium">
      {links.map(({ href, label }) => {
        const isActive = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={
              isActive
                ? "text-gray-900 dark:text-white"
                : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
            }
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
