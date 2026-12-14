"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
export function Toast({
  message,
  dismiss,
}: {
  message: string;
  dismiss: () => void;
}) {
  const reduce = useReducedMotion();
  return (
    <div aria-live="polite">
      <AnimatePresence>
        {message && (
          <motion.div
            className="pm-toast"
            key={message}
            initial={{ opacity: 0, y: reduce ? 0 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.14 }}
          >
            {message}{" "}
            <button type="button" onClick={dismiss}>
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
