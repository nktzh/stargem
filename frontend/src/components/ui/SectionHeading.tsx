type SectionHeadingProps = { id: string; eyebrow: string; title: string; lead?: string };

export function SectionHeading({ id, eyebrow, title, lead }: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <span className="sg-label text-moon">{eyebrow}</span>
      <h2
        id={id}
        className="m-0 font-display text-[clamp(32px,3.33vw,64px)] leading-none font-normal tracking-[-0.01em] text-balance uppercase"
      >
        {title}
      </h2>
      {lead && <p className="m-0 max-w-[760px] text-base leading-[26px] text-moon sm:text-lg sm:leading-7">{lead}</p>}
    </div>
  );
}
