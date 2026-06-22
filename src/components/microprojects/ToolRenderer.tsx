import type { MicroProjectTool } from "@/lib/microprojects";
import { CalculatorTool } from "@/components/microprojects/CalculatorTool";

type ToolRendererProps = {
  tool: MicroProjectTool;
};

export function ToolRenderer({ tool }: ToolRendererProps) {
  return <CalculatorTool tool={tool} />;
}
