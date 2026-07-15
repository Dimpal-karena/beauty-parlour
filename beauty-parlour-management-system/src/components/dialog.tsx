"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";

/** Modal dialog. `children` may be a render-prop receiving `close()` to dismiss after submit. */
export function Dialog({ trigger, title, sub, children, wide }: {
  trigger: ReactNode;
  title: string;
  sub?: string;
  wide?: boolean;
  children: ReactNode | ((close: () => void) => ReactNode);
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <span role="button" tabIndex={0} className="inline-flex cursor-pointer" onClick={() => setOpen(true)} onKeyDown={(e) => e.key === "Enter" && setOpen(true)}>
        {trigger}
      </span>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
            <motion.div className="absolute inset-0 bg-black/45 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
            <motion.div
              className={`relative max-h-[92vh] w-full ${wide ? "sm:max-w-xl" : "sm:max-w-md"} overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:m-4 sm:rounded-2xl`}
              initial={{ opacity: 0, y: 32, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mb-5 flex items-start justify-between">
                <div>
                  <h3 className="font-display text-xl font-medium tracking-tight">{title}</h3>
                  {sub && <p className="mt-0.5 text-xs text-black/45">{sub}</p>}
                </div>
                <button type="button" onClick={close} className="icon-btn" aria-label="Close"><X size={15} /></button>
              </div>
              {typeof children === "function" ? children(close) : children}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
