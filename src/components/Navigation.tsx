"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const onglets = [
  {
    href: "/",
    libelle: "Candidatures",
    icone: <path d="M4 7h16M4 12h16M4 17h10" />,
  },
  {
    href: "/experiences",
    libelle: "Expériences",
    icone: <path d="M5 4h11l3 3v13H5zM9 11h6M9 15h6" />,
  },
  {
    href: "/compte",
    libelle: "Compte",
    icone: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-4 3.6-6 8-6s8 2 8 6" />,
  },
];

// Barre du bas sur téléphone, menu latéral sur ordinateur.
export default function Navigation() {
  const chemin = usePathname();
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-filet bg-blanc pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-56 md:border-r md:border-t-0 md:pb-0"
    >
      <ul className="flex md:flex-col md:gap-1 md:p-4 md:pt-8">
        {onglets.map(({ href, libelle, icone }) => {
          const actif = href === "/" ? chemin === "/" : chemin.startsWith(href);
          return (
            <li key={href} className="flex-1 md:flex-none">
              <Link
                href={href}
                aria-current={actif ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs md:min-h-12 md:flex-row md:justify-start md:gap-3 md:rounded-xl md:px-4 md:text-sm ${
                  actif ? "font-bold text-marine md:bg-glace" : "text-brume"
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full md:h-auto md:w-auto ${
                    actif ? "bg-citron md:bg-transparent" : ""
                  }`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    width="22"
                    height="22"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {icone}
                  </svg>
                </span>
                {libelle}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
