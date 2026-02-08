"use client";

import { useState, useRef, useEffect } from "react";
import type { ChatMessage, CADCommand } from "@/lib/types";

interface ChatPanelProps {
  messages: ChatMessage[];
  onSend: (message: string) => void;
  isLoading: boolean;
}

function CommandBadge({ command }: { command: CADCommand }) {
  const labels: Record<string, string> = {
    create_box: "Box",
    create_cylinder: "Cylinder",
    create_sphere: "Sphere",
    boolean_union: "Union",
    boolean_subtract: "Subtract",
    boolean_intersect: "Intersect",
    fillet: "Fillet",
    chamfer: "Chamfer",
    translate: "Move",
    rotate: "Rotate",
    scale: "Scale",
    extrude_sketch: "Extrude",
  };

  return (
    <span className="inline-block rounded bg-indigo-900/50 px-2 py-0.5 text-xs text-indigo-300 border border-indigo-800/50">
      {labels[command.type] || command.type}
      {"name" in command ? `: ${(command as any).name}` : ""}
    </span>
  );
}

export default function ChatPanel({
  messages,
  onSend,
  isLoading,
}: ChatPanelProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInput("");
  };

  return (
    <div className="flex h-full flex-col bg-zinc-950">
      <div className="border-b border-zinc-800 px-4 py-3">
        <h2 className="text-sm font-semibold text-zinc-200">Chat</h2>
        <p className="text-xs text-zinc-500">
          Describe 3D shapes in natural language
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {messages.length === 0 && (
          <div className="text-sm text-zinc-600 mt-8 text-center">
            <p className="mb-2">Try something like:</p>
            <p className="text-zinc-500 italic">&quot;Create a box 50x50x50mm&quot;</p>
            <p className="text-zinc-500 italic">
              &quot;Add a cylinder with radius 15 and height 80&quot;
            </p>
            <p className="text-zinc-500 italic">
              &quot;Subtract the cylinder from the box&quot;
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex flex-col ${
              msg.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[90%] rounded-lg px-3 py-2 text-sm ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white"
                  : "bg-zinc-800 text-zinc-200"
              }`}
            >
              {msg.content}
            </div>
            {msg.commands && msg.commands.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1">
                {msg.commands.map((cmd, j) => (
                  <CommandBadge key={j} command={cmd} />
                ))}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start">
            <div className="rounded-lg bg-zinc-800 px-3 py-2 text-sm text-zinc-400">
              <span className="inline-flex gap-1">
                <span className="animate-pulse">Thinking</span>
                <span className="animate-bounce">...</span>
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="border-t border-zinc-800 px-4 py-3"
      >
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe a shape..."
            disabled={isLoading}
            className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-500 outline-none focus:border-indigo-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
