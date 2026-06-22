import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  type: z.string().min(1),
  priority: z.enum(["low", "medium", "high"]),
  instructions: z.string().min(1),
  targetFiles: z.array(z.string().min(1)).min(1),
  acceptanceCriteria: z.array(z.string().min(1)).min(1),
  createdAt: z.string().datetime(),
  mode: z.enum(["draft", "commit"]).optional()
}).strict();

const taskPath = resolve(process.cwd(), process.argv[2] ?? "agent/tasks/example-task.json");
const rawTask = readFileSync(taskPath, "utf8");
const result = taskSchema.safeParse(JSON.parse(rawTask));

if (!result.success) {
  console.error(JSON.stringify({
    ok: false,
    taskPath,
    errors: result.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message
    }))
  }, null, 2));
  process.exit(1);
}

console.log(JSON.stringify({
  ok: true,
  taskPath,
  taskId: result.data.id,
  acceptanceCriteria: result.data.acceptanceCriteria.length
}, null, 2));
