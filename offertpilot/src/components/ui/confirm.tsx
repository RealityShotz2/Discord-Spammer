import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";

interface ConfirmOptions { title: string; description?: ReactNode; confirmLabel?: string; destructive?: boolean }
type Ask = (o: ConfirmOptions) => Promise<boolean>;
const Ctx = createContext<Ask>(async () => false);

/** Appens egen bekräftelsedialog i stället för webbläsarens confirm(). Används via useConfirm(). */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [opts, setOpts] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);
  const ask = useCallback<Ask>((o) => new Promise<boolean>((resolve) => { resolver.current?.(false); resolver.current = resolve; setOpts(o); }), []);
  const close = (v: boolean) => { resolver.current?.(v); resolver.current = null; setOpts(null); };
  return (
    <Ctx.Provider value={ask}>
      {children}
      <Dialog open={!!opts} onOpenChange={(o) => !o && close(false)} title={opts?.title ?? ""} description={opts?.description} className="max-w-md"
        footer={<><Button variant="ghost" onClick={() => close(false)}>Avbryt</Button><Button variant={opts?.destructive === false ? "brand" : "destructive"} autoFocus onClick={() => close(true)}>{opts?.confirmLabel ?? "Radera"}</Button></>} />
    </Ctx.Provider>
  );
}
export const useConfirm = () => useContext(Ctx);
