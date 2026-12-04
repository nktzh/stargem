import deepseek from "../assets/labs/deepseek.svg";
import google from "../assets/labs/google.svg";
import meta from "../assets/labs/meta.svg";
import minimax from "../assets/labs/minimax.svg";
import mistral from "../assets/labs/mistral.svg";
import moonshot from "../assets/labs/moonshot.svg";
import nvidia from "../assets/labs/nvidia.svg";
import openai from "../assets/labs/openai.svg";
import qwen from "../assets/labs/qwen.svg";
import zai from "../assets/labs/zai.svg";

const RULES: [RegExp, string][] = [
  [/moonshot|kimi/, moonshot],
  [/mistral|mixtral|codestral|devstral/, mistral],
  [/nvidia|nemotron/, nvidia],
  [/z\.?ai|zhipu|glm/, zai],
  [/deepseek/, deepseek],
  [/qwen|alibaba/, qwen],
  [/meta|llama/, meta],
  [/google|gemma|gemini/, google],
  [/openai|gpt/, openai],
  [/minimax/, minimax],
];

export function labLogo(...hints: (string | undefined | null)[]): string | null {
  const text = hints.filter(Boolean).join(" ").toLowerCase();
  if (!text) return null;
  for (const [re, src] of RULES) if (re.test(text)) return src;
  return null;
}
