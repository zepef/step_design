"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import ChatPanel from "./ChatPanel";
import {
  initCAD,
  isCADReady,
} from "@/lib/cad/init";
import {
  executeCommands,
  getAllMeshData,
  getShapeIds,
  clearScene,
  exportSceneSTEP,
} from "@/lib/cad/engine";
import type {
  ChatMessage,
  ChatRequest,
  ChatResponse,
  CADCommand,
  CADMeshData,
  SceneState,
  SceneObject,
} from "@/lib/types";

// Dynamic import for Viewport to avoid SSR issues with Three.js
const Viewport = dynamic(() => import("./Viewport"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#1a1a2e] text-zinc-500">
      Loading 3D viewport...
    </div>
  ),
});

export default function CADProvider() {
  const [cadReady, setCadReady] = useState(false);
  const [cadError, setCadError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [meshes, setMeshes] = useState<CADMeshData[]>([]);
  const [sceneObjects, setSceneObjects] = useState<SceneObject[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize OpenCascade WASM
  useEffect(() => {
    initCAD()
      .then(() => setCadReady(true))
      .catch((err) => {
        console.error("Failed to init CAD:", err);
        setCadError(err.message || "Failed to initialize CAD engine");
      });
  }, []);

  const refreshMeshes = useCallback(() => {
    const allMeshes = getAllMeshData();
    setMeshes(allMeshes);

    const ids = getShapeIds();
    setSceneObjects(
      ids.map((id) => ({
        id,
        name: id,
        type: "solid",
        visible: true,
      }))
    );
  }, []);

  const handleSend = useCallback(
    async (text: string) => {
      if (!cadReady) return;

      const userMessage: ChatMessage = { role: "user", content: text };
      const newMessages = [...messages, userMessage];
      setMessages(newMessages);
      setIsLoading(true);

      try {
        const sceneState: SceneState = { objects: sceneObjects };
        const request: ChatRequest = {
          messages: newMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          sceneState,
        };

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(request),
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || `HTTP ${res.status}`);
        }

        const data: ChatResponse = await res.json();

        // Execute CAD commands
        if (data.commands.length > 0) {
          executeCommands(data.commands);
          refreshMeshes();
        }

        const assistantMessage: ChatMessage = {
          role: "assistant",
          content: data.message,
          commands: data.commands,
        };

        setMessages([...newMessages, assistantMessage]);
      } catch (err: any) {
        console.error("Chat error:", err);
        const errorMessage: ChatMessage = {
          role: "assistant",
          content: `Error: ${err.message}`,
        };
        setMessages([...newMessages, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    },
    [cadReady, messages, sceneObjects, refreshMeshes]
  );

  const handleExportSTEP = useCallback(async () => {
    try {
      const blob = await exportSceneSTEP();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "model.step";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error("Export error:", err);
      alert("Failed to export: " + err.message);
    }
  }, []);

  const handleClearScene = useCallback(() => {
    clearScene();
    setMeshes([]);
    setSceneObjects([]);
    setMessages([]);
  }, []);

  // Loading screen while WASM initializes
  if (cadError) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-950 text-red-400">
        <div className="text-center">
          <p className="text-lg font-semibold">CAD Engine Error</p>
          <p className="mt-2 text-sm text-zinc-500">{cadError}</p>
        </div>
      </div>
    );
  }

  if (!cadReady) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-950 text-zinc-400">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 mx-auto animate-spin rounded-full border-2 border-zinc-600 border-t-indigo-500" />
          <p className="text-sm">Loading CAD engine...</p>
          <p className="mt-1 text-xs text-zinc-600">
            Initializing OpenCascade WASM (~30MB)
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-zinc-950">
      {/* Left: Chat Panel */}
      <div className="flex w-80 flex-col border-r border-zinc-800">
        <ChatPanel
          messages={messages}
          onSend={handleSend}
          isLoading={isLoading}
        />
      </div>

      {/* Right: Viewport + Toolbar */}
      <div className="flex flex-1 flex-col">
        {/* Toolbar */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold text-zinc-200">
              Step Design
            </h1>
            <span className="rounded bg-green-900/50 px-2 py-0.5 text-xs text-green-400 border border-green-800/50">
              Ready
            </span>
            {sceneObjects.length > 0 && (
              <span className="text-xs text-zinc-500">
                {sceneObjects.length} object{sceneObjects.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleClearScene}
              className="rounded px-3 py-1 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
            >
              Clear
            </button>
            <button
              onClick={handleExportSTEP}
              disabled={sceneObjects.length === 0}
              className="rounded bg-indigo-600 px-3 py-1 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Export STEP
            </button>
          </div>
        </div>

        {/* 3D Viewport */}
        <div className="flex-1">
          <Viewport meshes={meshes} />
        </div>
      </div>
    </div>
  );
}
