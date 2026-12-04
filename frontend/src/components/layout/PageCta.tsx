import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { CARD_OUTLINE } from "@/components/ui/styles";

type CtaLink = { href: string; label: string };
type PageCtaProps = { title: string; text: string; primary: CtaLink };

const BUTTON = "sg-label inline-flex h-10 items-center justify-center gap-2 rounded-sm px-5 max-sm:w-full";

export function PageCta({ title, text, primary }: PageCtaProps) {
  return (
    <section className={`flex flex-col gap-6 rounded-xl bg-obsidian p-6 ${CARD_OUTLINE} sm:flex-row sm:items-end sm:justify-between sm:gap-12 sm:p-10`}>
      <div className="flex max-w-[680px] flex-col gap-4">
        <h2 className="m-0 font-display text-[clamp(28px,2.5vw,48px)] leading-none font-normal uppercase">{title}</h2>
        <p className="m-0 text-base leading-[26px] text-moon">{text}</p>
      </div>
      <div className="flex flex-none flex-wrap gap-3">
        <Link href={primary.href} className={`sg-primary ${BUTTON}`}>
          {primary.label}
          <Icon name="arrow_forward" size={18} />
        </Link>
      </div>
    </section>
  );
}
