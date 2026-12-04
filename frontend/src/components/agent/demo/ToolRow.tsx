import { Icon } from "@/components/ui/Icon";

type ToolRowProps = { icon: string; tool: string; target: string; result: string };

export function ToolRow({ icon, tool, target, result }: ToolRowProps) {
  return (
    <div className="flex items-start gap-2 text-xs leading-5 text-moon">
      <Icon name={icon} size={16} className="mt-0.5" />
      <span className="min-w-0">
        <span className="font-code text-silver">{tool}</span> <span className="font-code break-all">{target}</span>
        <span className="block text-stardust">{result}</span>
      </span>
    </div>
  );
}
