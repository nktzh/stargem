import { PAGE_TITLE } from "@/components/ui/styles";

export function AgentIntro() {
  return (
    <section className="flex flex-col gap-6 sm:gap-8">
      <span className="sg-label text-moon">ИИ-агент</span>
      <h1 className={`${PAGE_TITLE} max-w-[1100px] text-[clamp(40px,5vw,96px)]`}>Агент, который работает у вас на глазах</h1>
      <p className="m-0 max-w-[760px] text-lg leading-7 text-moon sm:text-xl sm:leading-8">
        Опишите задачу обычными словами. Агент составит план, изучит проект, предложит правки в виде diff и проверит их тестами.
        Каждый шаг виден, а изменения файлов и запуск команд ждут вашего решения.
      </p>
    </section>
  );
}
