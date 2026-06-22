import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const outputPath = resolve(process.cwd(), process.argv[2] ?? "agent/tasks/example-task.json");
const task = {
  id: `task-${new Date().toISOString().replace(/[:.]/g, "-")}`,
  title: "Add 10 new JSON microprojects",
  type: "content",
  priority: "medium",
  instructions: "Добавить 10 новых JSON-микропроектов в src/data/microprojects без изменения архитектуры сайта.",
  targetFiles: [
    "src/data/microprojects/business-ideas.json",
    "src/data/microprojects/calculators.json",
    "src/data/microprojects/checklists.json",
    "src/data/microprojects/directories.json",
    "src/data/microprojects/document-generators.json"
  ],
  acceptanceCriteria: [
    "Добавлено ровно 10 новых микропроектов.",
    "Изменения ограничены JSON-файлами в src/data/microprojects.",
    "Архитектура приложения, компоненты и маршруты не изменены.",
    "JSON остается валидным и сборка проекта проходит успешно."
  ],
  createdAt: new Date().toISOString()
};

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(task, null, 2)}\n`, "utf8");

console.log(JSON.stringify({
  ok: true,
  taskPath: outputPath,
  taskId: task.id
}, null, 2));

