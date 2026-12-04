const HERO_SHADOW = "[text-shadow:0_4px_24px_rgba(9,9,16,0.7)]";
const HERO_LINE = `block font-display font-normal text-silver uppercase ${HERO_SHADOW}`;

export function Hero() {
  return (
    <section className="relative z-[3] flex flex-col items-center gap-8 pt-[200px] sm:gap-10 sm:pt-[72px]">
      <div className="sg-hero w-full">
        <h1 className="contents">
          <span className={`sg-hero__l1 ${HERO_LINE} text-[clamp(40px,7.1vw,136px)] leading-[0.92] tracking-[-0.01em]`}>
            За пределами орбиты
          </span>
          <span className={`sg-hero__l2 ${HERO_LINE} text-[clamp(28px,4.4vw,84px)] leading-[0.95] tracking-[-0.005em]`}>
            на энергии ваших токенов
          </span>
        </h1>
      </div>
    </section>
  );
}
