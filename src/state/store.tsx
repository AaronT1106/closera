import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from "react";
import { seedState } from "../mock/data";
import type { Action, DemoState } from "../types";
import { deadlineUrgency } from "../utils/dates";
import { createCrm } from "../mock/crm";
import { validCollections, validCrm } from "./persistence";
const KEY = "ai-acquisition-demo-v1";
export const cloneSeed = (): DemoState => ({
  ...structuredClone(seedState),
  ...createCrm(seedState.transactions),
});
export function reducer(state: DemoState, action: Action): DemoState {
  switch (action.type) {
    case "REVIEW_ALERT":
      return {
        ...state,
        alerts: state.alerts.map((a) =>
          a.id === action.id ? { ...a, reviewed: true } : a,
        ),
      };
    case "SAVE_OFFER":
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.transactionId ? { ...t, offer: action.offer } : t,
        ),
        activities: [
          {
            id: crypto.randomUUID(),
            transactionId: action.transactionId,
            text: "Draft offer generated and saved",
            time: "Just now",
            actor: "Maya Brooks",
          },
          ...state.activities,
        ],
      };
    case "SET_STATUS":
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.transactionId
            ? {
                ...t,
                status: action.status,
                progress: action.status === "Under Contract" ? 55 : t.progress,
              }
            : t,
        ),
      };
    case "ADD_DOCUMENT":
      return {
        ...state,
        documents: [action.document, ...state.documents],
        alerts: action.alert ? [action.alert, ...state.alerts] : state.alerts,
      };
    case "CHECK_DOCUMENTS":
      return {
        ...state,
        documents: state.documents.map((d) =>
          d.transactionId === action.transactionId &&
          d.name.includes("Disclosure")
            ? {
                ...d,
                status: "Needs Signature",
                issue: "Seller signature missing on page 7",
              }
            : d,
        ),
        activities: [
          {
            id: crypto.randomUUID(),
            transactionId: action.transactionId,
            text: "AI document check completed — 1 issue found",
            time: "Just now",
            actor: "AI Acquisition",
          },
          ...state.activities,
        ],
      };
    case "APPROVE_AMENDMENT":
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.transactionId
            ? {
                ...t,
                closingDate: action.newDate,
                offer: { ...t.offer, closingDate: action.newDate },
              }
            : t,
        ),
        deadlines: state.deadlines.map((d) =>
          d.transactionId === action.transactionId && d.title === "Closing date"
            ? { ...d, date: action.newDate }
            : d,
        ),
        alerts: [
          {
            id: crypto.randomUUID(),
            transactionId: action.transactionId,
            title: "Closing date changed",
            detail: "Amendment approved. Closing moved to Dec 23.",
            severity: "info",
            reviewed: false,
            link: `/transactions/${action.transactionId}`,
          },
          ...state.alerts,
        ],
        activities: [
          {
            id: crypto.randomUUID(),
            transactionId: action.transactionId,
            text: "Closing date amendment approved: Dec 18 → Dec 23",
            time: "Just now",
            actor: "Maya Brooks",
          },
          ...state.activities,
        ],
      };
    case "SAVE_HANDOFF":
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.transactionId ? { ...t, handoff: action.content } : t,
        ),
      };
    case "SHARE_HANDOFF":
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.transactionId ? { ...t, handoffShared: true } : t,
        ),
      };
    case "SAVE_MESSAGE":
      return {
        ...state,
        messages: [
          action.message,
          ...state.messages.filter((m) => m.id !== action.message.id),
        ],
      };
    case "APPROVE_MESSAGE":
      return {
        ...state,
        messages: state.messages.map((m) =>
          m.id === action.id ? { ...m, approved: true } : m,
        ),
      };
    case "SET_TOUR":
      return { ...state, tour: action.tour };
    case "SET_COMPOSER":
      return {
        ...state,
        composers: { ...state.composers, [action.conversationId]: action.body },
      };
    case "SEND_CHAT": {
      if (
        !action.message.body.trim() ||
        state.chatMessages.some((m) => m.id === action.message.id)
      )
        return state;
      const suggestion = action.suggestion;
      return {
        ...state,
        chatMessages: [...state.chatMessages, action.message],
        composers: { ...state.composers, [action.message.conversationId]: "" },
        reminders:
          suggestion &&
          !state.reminders.some(
            (r) => r.sourceMessageId === suggestion.sourceMessageId,
          )
            ? [...state.reminders, suggestion]
            : state.reminders,
      };
    }
    case "SAVE_NOTE":
      return {
        ...state,
        notes: [
          action.note,
          ...state.notes.filter((n) => n.id !== action.note.id),
        ],
      };
    case "DELETE_NOTE":
      return { ...state, notes: state.notes.filter((n) => n.id !== action.id) };
    case "SAVE_SUMMARY":
      return {
        ...state,
        summaries: [
          ...state.summaries.filter(
            (s) => s.conversationId !== action.summary.conversationId,
          ),
          action.summary,
        ],
      };
    case "SAVE_REMINDER":
      return {
        ...state,
        reminders: [
          ...state.reminders.filter((r) => r.id !== action.reminder.id),
          action.reminder,
        ],
      };
    case "RESET":
      return cloneSeed();
  }
}
const Ctx = createContext<{
  state: DemoState;
  dispatch: React.Dispatch<Action>;
} | null>(null);
export function migrateState(raw: unknown): DemoState {
  if (!raw || typeof raw !== "object") return cloneSeed();
  const saved = raw as Partial<DemoState>;
  if (!validCollections(raw, seedState)) return cloneSeed();
  const defaults = { ...cloneSeed(), ...createCrm(saved.transactions!) };
  const result = { ...defaults, ...saved };
  if (!validCrm(saved)) Object.assign(result, createCrm(saved.transactions!));
  if (
    !saved.composers ||
    typeof saved.composers !== "object" ||
    Array.isArray(saved.composers) ||
    !Object.values(saved.composers).every((body) => typeof body === "string")
  )
    result.composers = {};
  if (
    !saved.tour ||
    typeof saved.tour.active !== "boolean" ||
    !Number.isInteger(saved.tour.step)
  )
    result.tour = defaults.tour;
  return result;
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? migrateState(JSON.parse(raw)) : cloneSeed();
  } catch {
    return cloneSeed();
  }
}
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* Demo remains usable when browser storage is unavailable. */
    }
  }, [state]);
  const viewState = {
    ...state,
    deadlines: state.deadlines.map((d) => ({
      ...d,
      urgency: deadlineUrgency(d.date, d.complete),
    })),
  };
  return (
    <Ctx.Provider value={{ state: viewState, dispatch }}>
      {children}
    </Ctx.Provider>
  );
}
export function useDemo() {
  const v = useContext(Ctx);
  if (!v) throw Error("useDemo requires DemoProvider");
  return v;
}
