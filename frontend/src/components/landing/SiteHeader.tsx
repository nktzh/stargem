import Link from "next/link";

export type SiteSection = "agent" | "how";

const links: { id: SiteSection; href: string; label: string }[] = [
  { id: "agent", href: "/agent", label: "Агент" },
  { id: "how", href: "/how-it-works", label: "Как это работает" },
];

export function SiteHeader({ current }: { current?: SiteSection }) {
  return (
    <header className="relative z-[3] flex flex-wrap items-center justify-between gap-x-12 gap-y-4 py-6">
      <Link href="/" className="inline-flex items-center">
        <img src="/images/logo-full.svg" alt="Stargem" className="block h-9 w-auto" />
      </Link>
      <nav aria-label="Основная навигация" className="max-sm:order-last max-sm:w-full">
        <ul className="sg-label m-0 flex list-none flex-wrap justify-between gap-x-4 gap-y-2 p-0 sm:justify-start sm:gap-x-8">
          {links.map((link) => (
            <li key={link.id}>
              <Link href={link.href} aria-current={link.id === current ? "page" : undefined}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
