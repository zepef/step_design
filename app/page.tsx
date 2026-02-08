"use client";

import dynamic from "next/dynamic";

const CADProvider = dynamic(() => import("./components/CADProvider"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen items-center justify-center bg-zinc-950 text-zinc-400">
      <p className="text-sm">Loading...</p>
    </div>
  ),
});

export default function Home() {
  return <CADProvider />;
}
