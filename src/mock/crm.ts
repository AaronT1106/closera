import type { Client, DemoState, Transaction } from "../types";
import { offsetDate } from "../utils/dates";
export function createCrm(
  transactions: Transaction[],
): Pick<
  DemoState,
  | "clients"
  | "conversations"
  | "chatMessages"
  | "notes"
  | "summaries"
  | "reminders"
  | "composers"
> {
  const clients: Client[] = transactions.map((t, i) => ({
    id: `client-${t.id}`,
    name: i === 4 ? t.seller.name : t.buyer.name,
    email: i === 4 ? t.seller.email : t.buyer.email,
    phone: `(919) 555-01${String(i + 10)}`,
    role: i === 4 ? "Seller" : "Buyer",
    transactionId: t.id,
    budget:
      i === 4
        ? "$895,000 target sale"
        : `$${(t.property.price + 15000).toLocaleString()} maximum`,
    preferences:
      i === 4
        ? "Flexible possession; prefers a weekday closing."
        : [
            "Home office, fenced yard, and a quiet neighborhood.",
            "Inspection repairs resolved before closing.",
            "Four bedrooms and space for a home office.",
          ][i % 3],
  }));
  clients.push({
    id: "client-prospect",
    name: "Taylor Ellis",
    email: "taylor@example.com",
    phone: "(919) 555-0119",
    role: "Buyer",
    budget: "$450,000–$525,000",
    preferences: "Three bedrooms near greenways; planning to buy in spring.",
  });
  const conversations = clients.map((c) => ({
    id: `thread-${c.id}`,
    clientId: c.id,
  }));
  const exchanges = [
    [
      "Hi Maya, is the Redwood inspection report ready? We'd like to review the roof findings before agreeing to repairs.",
      "I'll follow up tomorrow with the inspector and send you the report. We can review repair requests together before contacting the seller.",
      "Thank you. Please also check whether the seller disclosure has been signed. We prefer updates here rather than phone calls.",
    ],
    [
      "The Maple inspection mentions drainage near the foundation. Can we ask the seller to address it?",
      "Yes. I'll send a repair priority list tomorrow so we can decide what to request before the response deadline.",
      "Let's prioritize drainage and the electrical panel. Cosmetic items are less important to us.",
    ],
    [
      "Pinecrest has the office space I need. Could we offer below asking while keeping an inspection contingency?",
      "I'll send an offer comparison tomorrow. We can include inspection and financing contingencies in the draft for your review.",
      "My ceiling is $757,000 including any immediate repairs. Please ask about a home warranty too.",
    ],
    [
      "My lender needs an updated statement for Oakridge. Which documents are still outstanding?",
      "I'll confirm the lender's checklist tomorrow and update you before the financing commitment deadline.",
      "I can provide statements this afternoon. Please confirm whether the pre-approval needs to be refreshed.",
    ],
    [
      "For the Harbor sale, can we arrange a weekday closing? I also need a little flexibility on possession.",
      "I'll confirm the title team's availability tomorrow and check the possession terms with the buyer's agent.",
      "Thanks. Please let me know before scheduling the final walkthrough so I can arrange access.",
    ],
    [
      "Have we heard back on the Willow offer? We can be flexible on closing if it helps.",
      "I'll follow up tomorrow with the listing agent. I'll bring any proposed changes to you before we respond.",
      "Sounds good. We want to keep the financing contingency and stay within our current budget.",
    ],
    [
      "We are starting to look for a three-bedroom home near the greenway. Can you explain what we need for pre-approval?",
      "Absolutely. I'll send you a pre-approval checklist tomorrow.",
      "Thank you! We would also love a short list of neighborhoods to explore.",
    ],
  ];
  const chatMessages = conversations.flatMap((c, i) => {
    const exchange =
      i === clients.length - 1 ? exchanges[6] : exchanges[i] || exchanges[6];
    return [
      {
        id: `${c.id}-1`,
        conversationId: c.id,
        sender: "client" as const,
        body: exchange[0],
        createdAt: `${offsetDate(-2)}T10:20:00`,
      },
      {
        id: `${c.id}-2`,
        conversationId: c.id,
        sender: "agent" as const,
        body: exchange[1],
        createdAt: `${offsetDate(-1)}T14:15:00`,
      },
      {
        id: `${c.id}-3`,
        conversationId: c.id,
        sender: "client" as const,
        body: exchange[2],
        createdAt: `${offsetDate(0)}T08:45:00`,
      },
    ];
  });
  return {
    clients,
    conversations,
    chatMessages,
    composers: {},
    summaries: [],
    notes: [
      {
        id: "note-redwood",
        clientId: clients[0].id,
        body: "Prefers updates by message. Discuss repair requests together before contacting the seller.",
        createdAt: `${offsetDate(-2)}T11:00:00`,
      },
    ],
    reminders: [
      {
        id: "reminder-overdue",
        conversationId: conversations[0].id,
        title: "Confirm inspection report availability",
        dueDate: offsetDate(-1),
        status: "active",
      },
      {
        id: "reminder-upcoming",
        conversationId: conversations[Math.min(1, conversations.length - 1)].id,
        title: "Review inspection repair priorities",
        dueDate: offsetDate(1),
        status: "active",
      },
      {
        id: "reminder-suggested",
        conversationId: conversations.at(-1)!.id,
        title: "Send pre-approval checklist",
        dueDate: offsetDate(0),
        status: "suggested",
        sourceMessageId: `${conversations.at(-1)!.id}-2`,
      },
    ],
  };
}
