export type Status =
  | "Draft Offer"
  | "Offer Submitted"
  | "Under Contract"
  | "Inspection"
  | "Financing"
  | "Closing"
  | "Closed";
export type DocStatus =
  | "Complete"
  | "Needs Signature"
  | "Missing"
  | "Needs Review"
  | "Updated"
  | "Pending";
export type Severity = "critical" | "warning" | "info";
export interface Party {
  id: string;
  name: string;
  email: string;
}
export interface Property {
  address: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
}
export interface Offer {
  price: number;
  earnest: number;
  closingDate: string;
  inspectionDays: number;
  financingDays: number;
  appraisal: boolean;
  concessions: number;
  possession: string;
  terms: string;
  generated: boolean;
}
export interface Document {
  id: string;
  transactionId: string;
  name: string;
  category: string;
  uploaded: string;
  status: DocStatus;
  signature: string;
  version: number;
  issue?: string;
}
export interface Deadline {
  id: string;
  transactionId: string;
  title: string;
  date: string;
  urgency: "Overdue" | "Approaching" | "On Track";
  complete: boolean;
}
export interface Alert {
  id: string;
  transactionId: string;
  title: string;
  detail: string;
  severity: Severity;
  reviewed: boolean;
  link: string;
}
export interface Activity {
  id: string;
  transactionId: string;
  text: string;
  time: string;
  actor: string;
}
export interface MessageDraft {
  id: string;
  transactionId: string;
  type: string;
  body: string;
  approved: boolean;
}
export interface Transaction {
  id: string;
  property: Property;
  buyer: Party;
  seller: Party;
  agent: Party;
  tc: Party;
  status: Status;
  closingDate: string;
  progress: number;
  offer: Offer;
  handoff?: string;
  handoffShared?: boolean;
}
export interface TourState {
  active: boolean;
  step: number;
}
export interface DemoState {
  transactions: Transaction[];
  documents: Document[];
  deadlines: Deadline[];
  alerts: Alert[];
  activities: Activity[];
  messages: MessageDraft[];
  tour: TourState;
  clients: Client[];
  conversations: Conversation[];
  chatMessages: ChatMessage[];
  notes: ClientNote[];
  summaries: ConversationSummary[];
  reminders: Reminder[];
  composers: Record<string, string>;
}
export type Action =
  | { type: "REVIEW_ALERT"; id: string }
  | { type: "SAVE_OFFER"; transactionId: string; offer: Offer }
  | { type: "SET_STATUS"; transactionId: string; status: Status }
  | { type: "ADD_DOCUMENT"; document: Document; alert?: Alert }
  | { type: "CHECK_DOCUMENTS"; transactionId: string }
  | { type: "APPROVE_AMENDMENT"; transactionId: string; newDate: string }
  | { type: "SAVE_HANDOFF"; transactionId: string; content: string }
  | { type: "SHARE_HANDOFF"; transactionId: string }
  | { type: "SAVE_MESSAGE"; message: MessageDraft }
  | { type: "APPROVE_MESSAGE"; id: string }
  | { type: "SET_TOUR"; tour: TourState }
  | { type: "SEND_CHAT"; message: ChatMessage; suggestion?: Reminder }
  | { type: "SET_COMPOSER"; conversationId: string; body: string }
  | { type: "SAVE_NOTE"; note: ClientNote }
  | { type: "DELETE_NOTE"; id: string }
  | { type: "SAVE_SUMMARY"; summary: ConversationSummary }
  | { type: "SAVE_REMINDER"; reminder: Reminder }
  | { type: "RESET" };

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "Buyer" | "Seller";
  transactionId?: string;
  budget: string;
  preferences: string;
}
export interface Conversation {
  id: string;
  clientId: string;
}
export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: "client" | "agent";
  body: string;
  createdAt: string;
}
export interface ClientNote {
  id: string;
  clientId: string;
  body: string;
  createdAt: string;
}
export interface ConversationSummary {
  conversationId: string;
  generatedAt: string;
  messageCount: number;
  points: string[];
}
export interface Reminder {
  id: string;
  conversationId: string;
  title: string;
  dueDate: string;
  status: "suggested" | "active" | "dismissed" | "completed";
  sourceMessageId?: string;
}
