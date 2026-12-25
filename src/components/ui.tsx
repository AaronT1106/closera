import {
  AlertTriangle,
  Check,
  ChevronRight,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useId,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import type { DocStatus, Severity, Status } from "../types";

export function StatusBadge({ status }: { status: Status | DocStatus }) {
  const map: Record<string, string> = {
    "Under Contract": "bg-blue-50 text-blue-700",
    Inspection: "bg-amber-50 text-amber-700",
    Financing: "bg-violet-50 text-violet-700",
    Closing: "bg-teal-50 text-teal-700",
    Closed: "bg-slate-100 text-slate-600",
    "Draft Offer": "bg-slate-100 text-slate-600",
    "Offer Submitted": "bg-cyan-50 text-cyan-700",
    Complete: "bg-emerald-50 text-emerald-700",
    "Needs Signature": "bg-rose-50 text-rose-700",
    Missing: "bg-rose-50 text-rose-700",
    "Needs Review": "bg-amber-50 text-amber-700",
    Updated: "bg-blue-50 text-blue-700",
    Pending: "bg-slate-100 text-slate-600",
  };
  return (
    <span
      className={`inline-flex rounded px-2 py-1 text-[11px] font-medium ${map[status] || "bg-slate-100"}`}
    >
      {status}
    </span>
  );
}
export function PageHeader({
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">
          {subtitle}
        </p>
      </div>
      {action}
    </div>
  );
}
export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-3 rounded-full bg-slate-50 p-3 text-slate-400">
        <Search size={22} />
      </div>
      <div className="font-bold text-slate-700">{title}</div>
      <p className="mt-1 text-sm text-slate-500">{body}</p>
    </div>
  );
}
export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
  size,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
  size?: "large";
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = dialogRef.current;
    const selector =
      'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]';
    (dialog?.querySelector<HTMLElement>(selector) || dialog)?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
      }
      if (event.key !== "Tab") return;
      const elements = Array.from(
        dialog?.querySelectorAll<HTMLElement>(selector) || [],
      ).filter((el) => el.getClientRects().length);
      const first = elements[0];
      const last = elements.at(-1);
      if (!first) {
        event.preventDefault();
        dialog?.focus();
      } else if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === dialog)
      ) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, [open]);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        aria-labelledby={titleId}
        role="dialog"
        aria-modal
        className={`max-h-[90vh] w-full ${size === "large" ? "max-w-6xl" : wide ? "max-w-3xl" : "max-w-lg"} overflow-auto rounded-2xl bg-white shadow-2xl`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <h2 id={titleId} className="text-base font-semibold text-slate-900">
            {title}
          </h2>
          <button
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
type Toast = { id: number; text: string };
const ToastCtx = createContext<(s: string) => void>(() => {});
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = (text: string) => {
    const id = Date.now();
    setToasts((x) => [...x, { id, text }]);
    setTimeout(() => setToasts((x) => x.filter((t) => t.id !== id)), 2800);
  };
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[100] max-w-[calc(100%-2rem)] space-y-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl"
          >
            <Check size={14} className="text-teal-300" />
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);
export function AlertIcon({ severity }: { severity: Severity }) {
  return (
    <div
      className={`rounded-xl p-2.5 ${severity === "critical" ? "bg-rose-50 text-rose-600" : severity === "warning" ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"}`}
    >
      <AlertTriangle size={18} />
    </div>
  );
}
export function AiNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
      <Sparkles className="mt-0.5 shrink-0 text-teal-600" size={18} />
      <div>{children}</div>
    </div>
  );
}
export function TxLink({ id, address }: { id: string; address: string }) {
  return (
    <Link
      className="group flex items-center justify-between font-semibold text-slate-800 hover:text-blue-700"
      to={`/transactions/${id}`}
    >
      {address}
      <ChevronRight
        className="opacity-0 transition group-hover:opacity-100"
        size={16}
      />
    </Link>
  );
}
