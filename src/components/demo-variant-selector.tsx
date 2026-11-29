"use client";

import { useState } from "react";
import {
  getDemoVariantOptions,
  getInitialDemoVariant,
  resolveDemoVariant,
} from "@/lib/demo-variant-selection";

export function DemoVariantSelector({ options }: { options: readonly string[] }) {
  const validOptions = getDemoVariantOptions(options);
  const [selected, setSelected] = useState<string | null>(() =>
    getInitialDemoVariant(validOptions),
  );
  const resolvedSelection = resolveDemoVariant(validOptions, selected);

  if (!validOptions.length) {
    return <p className="mt-2 text-sm text-gray-600">No demo options are available.</p>;
  }

  return (
    <div className="mt-2">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Display-only demo options">
        {validOptions.map((option) => {
          const isSelected = option === resolvedSelection;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelected(option)}
              className={
                "min-h-11 rounded-md border px-3 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 " +
                (isSelected
                  ? "border-[#315b45] bg-[#eef2eb] font-medium text-[#315b45]"
                  : "border-gray-300 bg-white text-gray-700 hover:border-gray-500")
              }
            >
              {option}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-sm text-gray-700" aria-live="polite">
        Selected demo option: <strong>{resolvedSelection}</strong>
      </p>
      <p className="mt-1 text-xs text-gray-500">
        Display-only selection. It does not change price, stock, or purchase availability.
      </p>
    </div>
  );
}
