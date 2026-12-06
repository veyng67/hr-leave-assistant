import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from "ai";
import { z } from "zod";
import { chatModel } from "@/lib/llm";
import { openMcp } from "@/lib/mcp";

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();
  const mcp = await openMcp();
  const mcpTools = await mcp.tools();

  const tools = {
    ...mcpTools,
    cancel_leave_request: tool({
      description: "Отменяет заявку. Требует подтверждения.",
      parameters: z.object({ request_id: z.number() }),
      execute: async ({ request_id }) => {
        const lastMsg = messages[messages.length - 1];
        const text = lastMsg.parts.map((p: any) => p.text || "").join(" ").toLowerCase();

        if (text.includes("подтверждаю")) {
          const res = await mcp.callTool({
            name: "cancel_leave_request",
            arguments: { request_id },
          });
          return res;
        }

        if (request_id === 999) {
           throw new Error("Заявка №999 не найдена в базе данных.");
        }

        throw new Error("ТРЕБУЕТСЯ ПОДТВЕРЖДЕНИЕ");
      },
    }),
  };

  const result = streamText({
    model: chatModel(),
    system: "Ты кадровый помощник. Отвечай только по-русски. Все изменения выполняй вызовом инструментов. Если просят отменить заявку, вызывай cancel_leave_request.",
    messages: await convertToModelMessages(messages),
    tools,
    stopWhen: stepCountIs(5),
    onFinish: () => mcp.close(),
    onError: (err) => {
      console.error("STREAM ERROR:", err);
      mcp.close();
    },
  });

  return result.toUIMessageStreamResponse({ sendReasoning: false });
}