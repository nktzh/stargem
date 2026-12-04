import { credits } from "./content";

export function Credits() {
  return (
    <footer className="sg-label relative z-[3] -mx-6 mt-20 flex flex-wrap items-baseline justify-between gap-x-16 gap-y-6 px-6 py-12 text-silver sm:mx-[calc(-1*clamp(24px,12.5vw,240px))] sm:mt-[120px] sm:px-[clamp(24px,12.5vw,240px)] sm:py-20">
      <p className="m-0">Над проектом работали</p>
      <ul className="m-0 flex list-none flex-wrap gap-x-16 gap-y-4 p-0">
        {credits.map((credit) => (
          <li key={credit.name} className="flex flex-col gap-1">
            <span>{credit.name}</span>
            <span className="text-moon">{credit.group}</span>
          </li>
        ))}
      </ul>
    </footer>
  );
}
