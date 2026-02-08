import Anthropic from "@anthropic-ai/sdk";
import { cadTools } from "@/lib/claude/tools";
import { buildSystemPrompt } from "@/lib/claude/systemPrompt";
import type { ChatRequest, ChatResponse, CADCommand } from "@/lib/types";
import { NextRequest, NextResponse } from "next/server";

const anthropic = new Anthropic();

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { messages, sceneState } = body;

    const systemPrompt = buildSystemPrompt(sceneState);

    // Convert chat messages to Anthropic format
    const anthropicMessages: Anthropic.MessageParam[] = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const commands: CADCommand[] = [];
    let textResponse = "";

    // Run tool-calling loop
    let currentMessages = [...anthropicMessages];

    for (let iteration = 0; iteration < 10; iteration++) {
      const response = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        system: systemPrompt,
        tools: cadTools,
        messages: currentMessages,
      });

      // Collect text and tool-use blocks
      const toolUseBlocks: Anthropic.ContentBlockParam[] = [];

      for (const block of response.content) {
        if (block.type === "text") {
          textResponse += block.text;
        } else if (block.type === "tool_use") {
          const input = block.input as Record<string, unknown>;
          const command = {
            type: block.name,
            ...input,
          } as CADCommand;
          commands.push(command);
          toolUseBlocks.push(block as unknown as Anthropic.ContentBlockParam);
        }
      }

      // If stop reason is end_turn or no tool calls, we're done
      if (response.stop_reason === "end_turn" || toolUseBlocks.length === 0) {
        break;
      }

      // Continue the conversation with tool results
      currentMessages = [
        ...currentMessages,
        { role: "assistant" as const, content: response.content as Anthropic.ContentBlockParam[] },
        {
          role: "user" as const,
          content: toolUseBlocks.map((block) => ({
            type: "tool_result" as const,
            tool_use_id: (block as any).id,
            content: "Command queued for execution.",
          })),
        },
      ];
    }

    const chatResponse: ChatResponse = {
      message: textResponse || "Done.",
      commands,
    };

    return NextResponse.json(chatResponse);
  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
