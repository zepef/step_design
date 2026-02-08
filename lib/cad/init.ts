import { setOC } from "replicad";

let ocInstance: unknown = null;
let initPromise: Promise<void> | null = null;

export async function initCAD(): Promise<void> {
  if (ocInstance) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const initOpenCascade = (await import("replicad-opencascadejs")).default;
    const oc = await initOpenCascade();
    setOC(oc);
    ocInstance = oc;
  })();

  return initPromise;
}

export function isCADReady(): boolean {
  return ocInstance !== null;
}
