type Priority = "Low" | "Medium" | "High";

interface WZRDFormInput {
  taskTitle: string;
  description?: string;
  priority: string;
  dueDate: string;
  owner?: string;
  sourceForm?: string;
}

interface NotionPayload {
  parent: { database_id: string };
  properties: {
    Name: { title: [{ text: { content: string } }] };
    Priority: { select: { name: Priority } };
    "Due Date": { date: { start: string } };
    Owner: { rich_text: [{ text: { content: string } }] };
    Description: { rich_text: [{ text: { content: string } }] };
    Source: { rich_text: [{ text: { content: string } }] };
    "Created At": { date: { start: string } };
  };
}

function normalizePriority(raw: string): Priority {
  const lower = raw.toLowerCase().trim();
  if (["urgent", "high", "critical"].includes(lower)) return "High";
  if (["medium", "normal", "moderate"].includes(lower)) return "Medium";
  if (["low", "minimal"].includes(lower)) return "Low";
  throw new Error(
    `Unknown priority: "${raw}". Use low, medium, high, or urgent.`
  );
}

export function convertToNotionTask(input: WZRDFormInput): NotionPayload {
  const required: (keyof WZRDFormInput)[] = ["taskTitle", "priority", "dueDate"];
  const missing = required.filter((f) => input[f] == null || input[f] === "");
  if (missing.length > 0) {
    throw new Error(`Missing required fields: ${missing.join(", ")}`);
  }

  return {
    parent: { database_id: "mock_database_id" },
    properties: {
      Name: { title: [{ text: { content: input.taskTitle } }] },
      Priority: { select: { name: normalizePriority(input.priority) } },
      "Due Date": { date: { start: input.dueDate } },
      Owner: { rich_text: [{ text: { content: input.owner ?? "" } }] },
      Description: { rich_text: [{ text: { content: input.description ?? "" } }] },
      Source: { rich_text: [{ text: { content: input.sourceForm ?? "" } }] },
      "Created At": { date: { start: new Date().toISOString() } },
    },
  };
}
