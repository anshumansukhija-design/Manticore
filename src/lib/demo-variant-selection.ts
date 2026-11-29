const MAX_OPTIONS = 12;
const MAX_OPTION_LENGTH = 80;

export function getDemoVariantOptions(options: readonly string[]): string[] {
  const unique = new Set<string>();
  for (const raw of options) {
    if (typeof raw !== "string") continue;
    const option = raw.trim();
    if (!option || option.length > MAX_OPTION_LENGTH || unique.has(option)) continue;
    unique.add(option);
    if (unique.size === MAX_OPTIONS) break;
  }
  return [...unique];
}

export function getInitialDemoVariant(options: readonly string[]): string | null {
  return getDemoVariantOptions(options)[0] ?? null;
}

export function resolveDemoVariant(
  options: readonly string[],
  selected: string | null,
): string | null {
  const validOptions = getDemoVariantOptions(options);
  return selected && validOptions.includes(selected)
    ? selected
    : validOptions[0] ?? null;
}
