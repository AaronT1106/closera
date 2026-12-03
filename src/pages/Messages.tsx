import { useEffect, useRef, useState } from "react";
import {
  Search,
  Send,
  ChevronLeft,
  FileText,
  MessageSquare,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useDemo } from "../state/store";
import { PageHeader, useToast } from "../components/ui";
import { ClientPanel } from "../components/messaging/ClientPanel";
import { DraftAssistant } from "../components/messaging/DraftAssistant";
import { suggestFollowUp } from "../utils/crm";
import type { ChatMessage } from "../types";
export function Messages() {
  const { state, dispatch } = useDemo();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [mobileView, setMobileView] = useState<
    "list" | "conversation" | "client"
  >("list");
  const [assistant, setAssistant] = useState(false);
  const scrollEnd = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const requested = params.get("conversation");
  const transactionId = params.get("transaction");
  const conversation =
    state.conversations.find((c) => c.id === requested) ||
    state.conversations.find(
      (c) =>
        state.clients.find((client) => client.id === c.clientId)
          ?.transactionId === transactionId,
    ) ||
    state.conversations[0];
  const client = state.clients.find((c) => c.id === conversation.clientId)!;
  const transaction = state.transactions.find(
    (t) => t.id === client.transactionId,
  );
  const messages = state.chatMessages.filter(
    (m) => m.conversationId === conversation.id,
  );
  const body = state.composers[conversation.id] || "";
  useEffect(() => {
    scrollEnd.current?.scrollIntoView({ block: "nearest" });
  }, [conversation.id, messages.length]);
  useEffect(() => {
    if (requested || transactionId) setMobileView("conversation");
  }, [requested, transactionId]);
  const send = () => {
    if (!body.trim()) return;
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      conversationId: conversation.id,
      sender: "agent",
      body: body.trim(),
      createdAt: new Date().toISOString(),
    };
    const suggestion = suggestFollowUp(message);
    dispatch({ type: "SEND_CHAT", message, suggestion });
    toast(
      suggestion
        ? "Message added. A follow-up was suggested."
        : "Message added to demo conversation",
    );
  };
  return (
    <div className="page-enter">
      <PageHeader
        title="Messages"
        subtitle="Conversations, client context, and the next step — together."
        action={<span className="demo-label">Demo inbox</span>}
      />
      <div className="messages-workspace">
        <aside
          aria-label="Client conversations"
          className={`conversation-list ${mobileView !== "list" ? "mobile-hidden" : ""}`}
        >
          <div className="section-heading">
            <h2>Inbox</h2>
            <span className="text-xs text-slate-500">
              {state.conversations.length} clients
            </span>
          </div>
          <div className="relative px-4 pb-4">
            <Search
              size={15}
              className="absolute left-7 top-3 text-slate-500"
            />
            <input
              aria-label="Search conversations"
              className="input pl-9 text-sm"
              placeholder="Search clients…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="conversation-items">
            {state.conversations
              .filter((c) => {
                const person = state.clients.find((p) => p.id === c.clientId)!;
                return `${person.name} ${person.email}`
                  .toLowerCase()
                  .includes(query.toLowerCase());
              })
              .map((c) => {
                const person = state.clients.find((p) => p.id === c.clientId)!;
                const last = state.chatMessages
                  .filter((m) => m.conversationId === c.id)
                  .at(-1);
                return (
                  <button
                    className={`conversation-item ${conversation.id === c.id ? "selected" : ""}`}
                    aria-current={conversation.id === c.id ? "true" : undefined}
                    key={c.id}
                    onClick={() => {
                      setParams({ conversation: c.id });
                      setMobileView("conversation");
                      setAssistant(false);
                    }}
                  >
                    <span className="avatar">
                      {person.name
                        .split(" ")
                        .filter((p) => p !== "&")
                        .slice(0, 2)
                        .map((p) => p[0])
                        .join("")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold">
                          {person.name}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {person.role}
                        </span>
                      </span>
                      <span className="mt-1 block truncate text-xs text-slate-500">
                        {last?.body || "Start a conversation"}
                      </span>
                    </span>
                  </button>
                );
              })}
          </div>
          {!state.clients.some((c) =>
            `${c.name} ${c.email}`.toLowerCase().includes(query.toLowerCase()),
          ) && (
            <p className="p-5 text-sm text-slate-500">
              No clients match your search.
            </p>
          )}
        </aside>
        <section
          className={`active-conversation ${mobileView !== "conversation" ? "mobile-hidden" : ""}`}
          aria-label={`Conversation with ${client.name}`}
        >
          <div className="conversation-header">
            <div className="flex min-w-0 items-center gap-2">
              <button
                aria-label="Back to inbox"
                className="icon-button xl:hidden"
                onClick={() => setMobileView("list")}
              >
                <ChevronLeft size={18} />
              </button>
              <div className="min-w-0">
                <h2 className="truncate font-semibold">{client.name}</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {transaction?.property.address || "Buyer prospect"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                className="btn btn-secondary xl:hidden"
                onClick={() => setMobileView("client")}
              >
                Client
              </button>
              {transaction && (
                <button
                  className="icon-button"
                  aria-label="Open draft assistant"
                  title="Draft assistant"
                  onClick={() => setAssistant(true)}
                >
                  <FileText size={18} />
                </button>
              )}
            </div>
          </div>
          <div
            className="chat-history scrollbar"
            role="log"
            aria-label="Message history"
          >
            <div className="mb-7 text-center text-xs text-slate-500">
              Beginning of conversation
            </div>
            {messages.map((m, i) => (
              <div
                className={`chat-row ${m.sender === "agent" ? "outgoing" : ""}`}
                key={m.id}
              >
                {(i === 0 ||
                  messages[i - 1].createdAt.slice(0, 10) !==
                    m.createdAt.slice(0, 10)) && (
                  <div className="chat-day">
                    {new Date(m.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                )}
                <div className="chat-bubble">
                  <p className="whitespace-pre-wrap text-sm leading-6">
                    {m.body}
                  </p>
                </div>
                <div className="mt-1.5 text-[11px] text-slate-500">
                  {m.sender === "agent" ? "Maya" : client.name.split(" ")[0]} ·{" "}
                  {new Date(m.createdAt).toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            ))}
            <div ref={scrollEnd} />
          </div>
          <form
            className="message-composer"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <label className="sr-only" htmlFor="chat-compose">
              Message {client.name}
            </label>
            <textarea
              id="chat-compose"
              rows={3}
              placeholder={`Message ${client.name.split(" ")[0]}…`}
              value={body}
              onChange={(e) =>
                dispatch({
                  type: "SET_COMPOSER",
                  conversationId: conversation.id,
                  body: e.target.value,
                })
              }
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Local demo · No delivery
              </span>
              <button className="btn btn-primary" disabled={!body.trim()}>
                <Send size={14} />
                Send message
              </button>
            </div>
          </form>
        </section>
        <aside
          className={`client-panel scrollbar ${mobileView !== "client" ? "mobile-hidden" : ""}`}
          aria-label="Client CRM"
        >
          <div className="flex items-center justify-between border-b px-5 py-3 xl:hidden">
            <button
              className="text-link flex items-center gap-1"
              onClick={() => setMobileView("conversation")}
            >
              <ChevronLeft size={15} />
              Conversation
            </button>
            <MessageSquare size={16} />
          </div>
          <ClientPanel
            key={client.id}
            client={client}
            conversation={conversation}
          />
        </aside>
      </div>
      {assistant && transaction && (
        <DraftAssistant
          key={transaction.id}
          transaction={transaction}
          onClose={() => setAssistant(false)}
        />
      )}
    </div>
  );
}
