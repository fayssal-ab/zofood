"use client";

import { create } from "zustand";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";

interface ToastState {
  msg: string | null;
  id: number;
  show: (msg: string) => void;
}

export const useToast = create<ToastState>((set) => ({
  msg: null,
  id: 0,
  show: (msg) => {
    const id = Date.now();
    set({ msg, id });
    setTimeout(() => set((s) => (s.id === id ? { msg: null } : s)), 2200);
  },
}));

export default function Toast() {
  const { msg, id } = useToast();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4">
      <AnimatePresence>
        {msg && (
          <motion.div
            key={id}
            initial={{ y: 30, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white shadow-2xl"
            role="status"
          >
            <CheckCircle2 size={18} className="text-gold" />
            {msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
