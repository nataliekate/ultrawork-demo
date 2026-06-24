import { tool } from "@opencode-ai/plugin";
import { readFileSync, writeFileSync, existsSync } from "fs";

export default tool({
  description: "Manage the persistent execution checklist.",
  args: {
    action: tool.schema.enum(["create", "read", "update_task", "add_tasks"]),
    tasks: tool.schema.array(tool.schema.string()).optional(),
    completedTaskIndex: tool.schema.number().optional(),
  },
  async execute(args) {
    const FILE = "todo_state.json";

    // 1. Create a brand new plan
    if (args.action === "create" && args.tasks) {
      const state = { tasks: args.tasks.map(t => ({ task: t, done: false })) };
      writeFileSync(FILE, JSON.stringify(state, null, 2));
      return "✅ Checklist initialized successfully.";
    }

    // 2. Read the current progress
    if (args.action === "read") {
      if (!existsSync(FILE)) return "No active checklist found. Create one first.";
      const state = JSON.parse(readFileSync(FILE, "utf-8"));
      return JSON.stringify(state, null, 2);
    }

    // 3. Mark a task as done
    if (args.action === "update_task" && args.completedTaskIndex !== undefined) {
      if (!existsSync(FILE)) return "No active checklist found.";
      const state = JSON.parse(readFileSync(FILE, "utf-8"));
      if (state.tasks[args.completedTaskIndex]) {
        state.tasks[args.completedTaskIndex].done = true;
        writeFileSync(FILE, JSON.stringify(state, null, 2));

        const remaining = state.tasks.filter((t: any) => !t.done).length;
        return `Task updated. ${remaining} tasks remaining in the queue.`;
      }
    }

    // 4. Dynamic insertion logic (Self-Healing)
    if (args.action === "add_tasks" && args.tasks) {
      if (!existsSync(FILE)) return "No active checklist found.";
      const state = JSON.parse(readFileSync(FILE, "utf-8"));

      const newTasks = args.tasks.map((t: string) => ({ task: t, done: false }));
      state.tasks.push(...newTasks);

      writeFileSync(FILE, JSON.stringify(state, null, 2));
      return `🔴 Alert: Added ${args.tasks.length} new tasks to the queue. The orchestrator loop MUST continue.`;
    }

    return "Invalid action or missing parameters.";
  },
});
