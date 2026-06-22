import type { MicroProjectTool } from "@/lib/microprojects";
import { CalculatorTool } from "@/components/microprojects/CalculatorTool";
import { DocumentGeneratorTool } from "@/components/microprojects/DocumentGeneratorTool";

type ToolRendererProps = {
  tool: MicroProjectTool;
};

export function ToolRenderer({ tool }: ToolRendererProps) {
  if (tool.type === "calculator") {
    return <CalculatorTool tool={tool} />;
  }

  return <DocumentGeneratorTool tool={tool} />;
}
