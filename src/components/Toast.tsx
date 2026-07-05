import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

type ToastCallback = (message: string, type: 'success' | 'error' | 'info') => void;
let toastCallback: ToastCallback | null = null;

export const toast = {
  success: (msg: string) => {
    if (toastCallback) toastCallback(msg, 'success');
  },
  error: (msg: string) => {
    if (toastCallback) toastCallback(msg, 'error');
  },
  info: (msg: string) => {
    if (toastCallback) toastCallback(msg, 'info');
  }
};

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    toastCallback = (message, type) => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, message, type }]);

      // Auto remove after 4 seconds
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    };

    return () => {
      toastCallback = null;
    };
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div id="toast-container" className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 md:px-0">
      <AnimatePresence>
        {toasts.map((t) => {
          const bgClass =
            t.type === 'success'
              ? 'bg-emerald-500 text-white border-emerald-600'
              : t.type === 'error'
              ? 'bg-rose-500 text-white border-rose-600'
              : 'bg-zinc-800 text-zinc-100 border-zinc-700';

          const Icon =
            t.type === 'success'
              ? CheckCircle
              : t.type === 'error'
              ? XCircle
              : AlertCircle;

          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              className={`flex items-start gap-3 p-4 rounded-xl shadow-xl border pointer-events-auto ${bgClass}`}
            >
              <Icon className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="flex-1 text-sm font-medium leading-relaxed">
                {t.message}
              </div>
              <button
                id={`close-toast-${t.id}`}
                onClick={() => removeToast(t.id)}
                className="hover:opacity-75 transition-opacity"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
