"use client";

import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import type { CalculatorTool as CalculatorToolConfig } from "@/lib/microprojects";

type CalculatorToolProps = {
  tool: CalculatorToolConfig;
};

const blockedFormulaTokens = /\b(?:constructor|document|eval|fetch|Function|globalThis|import|process|prototype|window)\b/;
const allowedFormulaCharacters = /^[\d\s+\-*/().,_a-zA-Z]+$/;

function evaluateFormula(formula: string, values: Record<string, number>) {
  if (!allowedFormulaCharacters.test(formula) || blockedFormulaTokens.test(formula)) {
    throw new Error("Formula contains unsupported tokens");
  }

  const keys = Object.keys(values);
  const safeMath = {
    abs: Math.abs,
    ceil: Math.ceil,
    floor: Math.floor,
    max: Math.max,
    min: Math.min,
    pow: Math.pow,
    round: Math.round
  };
  const compute = new Function("Math", ...keys, `"use strict"; return (${formula});`);
  const result = compute(safeMath, ...keys.map((key) => values[key]));

  if (typeof result !== "number" || !Number.isFinite(result)) {
    throw new Error("Formula did not return a finite number");
  }

  return result;
}

function formatResult(value: number, format: CalculatorToolConfig["resultFormat"]) {
  if (format === "integer") {
    return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(Math.round(value));
  }

  if (format === "money") {
    return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(Math.round(value));
  }

  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(value);
}

export function CalculatorTool({ tool }: CalculatorToolProps) {
  const initialValues = Object.fromEntries(tool.fields.map((field) => [field.name, field.defaultValue]));
  const [values, setValues] = useState<Record<string, number>>(initialValues);

  const result = useMemo(() => {
    try {
      return evaluateFormula(tool.formula, values);
    } catch {
      return null;
    }
  }, [tool.formula, values]);

  const formattedResult = result === null ? "Проверьте значения" : formatResult(result, tool.resultFormat);

  return (
    <section className="soft-panel rounded-md p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
          <Calculator size={20} aria-hidden />
        </span>
        <h2 className="font-display text-2xl font-black">Калькулятор</h2>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {tool.fields.map((field) => (
          <label className="label" key={field.name}>
            {field.label}
            {field.inputType === "select" ? (
              <select
                className="field"
                value={values[field.name]}
                onChange={(event) => setValues((current) => ({ ...current, [field.name]: Number(event.target.value) }))}
              >
                {field.options?.map((option) => (
                  <option key={`${field.name}-${option.value}`} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                className="field"
                inputMode="decimal"
                max={field.max}
                min={field.min}
                type="number"
                value={values[field.name]}
                onChange={(event) => setValues((current) => ({ ...current, [field.name]: Number(event.target.value) }))}
              />
            )}
          </label>
        ))}
      </div>

      <div className="mt-5 rounded-md border border-black/10 bg-white/80 p-5">
        <p className="text-sm font-bold uppercase tracking-normal text-[#667275]">Результат</p>
        <p className="mt-2 font-display text-3xl font-black">{tool.resultText.replace("{result}", formattedResult)}</p>
      </div>
    </section>
  );
}
