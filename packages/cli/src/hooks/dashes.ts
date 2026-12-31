import { confValues, lines, readDeliveryConfig } from "../delivery.ts";

export const dashesKey = "AGENT_DASHES";

export function dashesAllowed(env: NodeJS.ProcessEnv): boolean {
  const config = readDeliveryConfig(env);
  if (config.invalid) return false;
  return confValues(lines(config.content), dashesKey).at(-1) === "allow";
}

export function mostlyNonLatin(line: string): boolean {
  const latinWords = line.match(/\p{Script=Latin}+/gu)?.length ?? 0;
  const otherLetters = line.match(/(?!\p{Script=Latin})\p{L}/gu)?.length ?? 0;
  return otherLetters > latinWords;
}
