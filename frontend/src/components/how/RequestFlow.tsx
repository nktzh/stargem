import { SectionHeading } from "@/components/ui/SectionHeading";
import { DIVIDER_TOP } from "@/components/ui/styles";
import { requestFlow } from "./content";

export function RequestFlow() {
  return (
    <section aria-labelledby="flow-title" className="flex flex-col gap-8 sm:gap-10">
      <SectionHeading
        id="flow-title"
        eyebrow="Один запрос"
        title="Путь сообщения агента"
        lead="Что происходит между нажатием «Отправить» и ответом агента."
      />
      <ol className="m-0 flex list-none flex-col p-0">
        {requestFlow.map((text, i) => (
          <li key={text} className={`grid grid-cols-[48px_minmax(0,1fr)] gap-4 py-5 sm:grid-cols-[96px_minmax(0,1fr)] sm:py-6 ${DIVIDER_TOP}`}>
            <span className="sg-label text-moon">{String(i + 1).padStart(2, "0")}</span>
            <p className="m-0 max-w-[880px] text-base leading-[26px] text-silver sm:text-lg sm:leading-7">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
