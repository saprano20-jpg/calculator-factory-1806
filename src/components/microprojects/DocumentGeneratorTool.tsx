"use client";

import { useMemo, useState } from "react";
import { ClipboardCopy, FileText } from "lucide-react";
import type { DocumentGeneratorTool as DocumentGeneratorToolConfig } from "@/lib/microprojects";

type DocumentGeneratorToolProps = {
  tool: DocumentGeneratorToolConfig;
};

function renderTemplate(template: string, values: Record<string, string>, labels: Record<string, string>) {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key: string) => {
    const value = values[key]?.trim();

    return value && value.length > 0 ? value : `[${labels[key] ?? key}]`;
  });
}

export function DocumentGeneratorTool({ tool }: DocumentGeneratorToolProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const labels = useMemo(() => Object.fromEntries(tool.fields.map((field) => [field.name, field.label])), [tool.fields]);
  const documentText = useMemo(() => renderTemplate(tool.template, values, labels), [labels, tool.template, values]);

  async function copyDocument() {
    await navigator.clipboard.writeText(documentText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <section className="soft-panel rounded-md p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
          <FileText size={20} aria-hidden />
        </span>
        <h2 className="font-display text-2xl font-black">Генератор документа</h2>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="grid gap-4">
          {tool.fields.map((field) => (
            <label className="label" key={field.name}>
              {field.label}
              {field.inputType === "textarea" ? (
                <textarea
                  className="field min-h-28 resize-y"
                  placeholder={field.placeholder}
                  value={values[field.name] ?? ""}
                  onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
                />
              ) : (
                <input
                  className="field"
                  placeholder={field.placeholder}
                  type="text"
                  value={values[field.name] ?? ""}
                  onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
                />
              )}
            </label>
          ))}
        </div>

        <div className="rounded-md border border-black/10 bg-white/80 p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-xl font-black">{tool.resultTitle}</h3>
            <button className="secondary-button px-3 py-2 text-sm" type="button" onClick={copyDocument}>
              <ClipboardCopy size={15} aria-hidden />
              {copied ? "Скопировано" : "Копировать"}
            </button>
          </div>
          <pre className="mt-4 whitespace-pre-wrap rounded-md bg-[#f7f5ef] p-4 text-sm leading-6 text-[#101314]">{documentText}</pre>
        </div>
      </div>
    </section>
  );
}
