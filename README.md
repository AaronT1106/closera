# AI Acquisition

A local frontend demonstration for real estate agents, transaction coordinators, and brokers. All clients, properties, documents, messages, and automation are fictional. Nothing is sent to a real person or external service.

## Run it

Install Node.js (including npm), then download or clone this entire project.
From the project folder, run:

```sh
# macOS / Linux
sh start.sh
```

The script installs the exact dependencies from `package-lock.json` and starts
the app. Keep the terminal open while using it; press Ctrl+C to stop.

On Windows, or to run the steps manually:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Other commands:

```sh
npm test          # Vitest state, automation, migration, and route-rendering tests
npm run typecheck # TypeScript checks
npm run build     # TypeScript checks plus production files in dist/
```

The stack is React 19, TypeScript, Vite, React Router, Tailwind CSS, and Lucide icons. There are no new runtime dependencies, backend, authentication service, or AI APIs.

## Finding your way around the code

| Location                    | Responsibility                                                                                                                                                                                |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/main.tsx`              | Mounts React and wraps the application in routing and demo state.                                                                                                                             |
| `src/App.tsx`               | Defines routes and keeps existing transaction-specific URLs working.                                                                                                                          |
| `src/layouts/Layout.tsx`    | Shared navigation, responsive sidebar, header, guided demo, and toast provider.                                                                                                               |
| `src/pages/`                | Page-level composition for Dashboard, Transactions, TransactionDetail, Offers, Documents, Deadlines, Handoffs, Messages, and Settings.                                                        |
| `src/components/ui.tsx`     | Shared headers, badges, dialogs, empty states, links, and toast feedback. Dialogs support Escape, focus trapping, and focus restoration.                                                      |
| `src/components/messaging/` | ClientPanel owns client information, summaries, and note editing; ReminderList is shared by Messages and Dashboard; DraftAssistant preserves the original transaction communication workflow. |
| `src/state/store.tsx`       | The context provider, reducer, storage loading/migration, and reset behavior.                                                                                                                 |
| `src/state/persistence.ts`  | Checks browser-owned JSON and relationships before the UI uses stored data.                                                                                                                   |
| `src/mock/data.ts`          | Existing fictional transactions, documents, deadlines, alerts, and activities.                                                                                                                |
| `src/mock/crm.ts`           | Fictional clients, conversations, messages, notes, and initial reminders.                                                                                                                     |
| `src/types.ts`              | TypeScript data models and reducer action definitions.                                                                                                                                        |
| `src/utils/services.ts`     | Simulated offer, document, handoff, and communication generation; currency and date formatting. No network requests.                                                                          |
| `src/utils/crm.ts`          | Deterministic conversation summaries and commitment-to-reminder suggestions.                                                                                                                  |
| `src/utils/dates.ts`        | Local calendar date helpers and derived reminder/deadline urgency.                                                                                                                            |
| `src/styles.css`            | Design tokens, shared controls/surfaces, messaging layout, responsive rules, and reduced-motion behavior.                                                                                     |

## How state flows

1. `DemoProvider` loads valid saved state or creates fictional seed state.
2. A page reads it through `useDemo()`.
3. A user action dispatches an `Action`, such as `SAVE_NOTE`, `SEND_CHAT`, or `SAVE_REMINDER`.
4. The reducer returns updated state. Components using that state render again, including the dashboard.
5. The provider saves state under the existing `ai-acquisition-demo-v1` localStorage key. If storage fails, the application continues in memory.

Use local component state for temporary UI such as a modal, search text, or an unsaved note edit. Use the shared reducer for data that should survive navigation or reload. Avoid mutating state directly.

Old saved demo state gains CRM records without losing saved offers, documents, deadline amendments, handoffs, or approved communication drafts. Structurally invalid legacy data falls back to the seed. Invalid CRM collections are restored together so client and conversation relationships stay valid; valid transaction data remains intact.

Reset Demo Data in Settings restores both the original transaction workflows and the CRM seed. It discards local edits after a confirmation dialog.

## Messages and CRM

A **Client** is independent of a transaction and optionally links to one by `transactionId`. A **Conversation** points to a client. Chat messages, summaries, reminders, and unsent composer text belong to a conversation. Notes belong to a client. This lets the prospect Taylor Ellis have a full CRM record without a deal.

On wide desktop screens, Messages shows the client list, active conversation, and CRM panel together. Below 1280px, the inbox opens a conversation, and the Client button switches to its CRM panel. Back controls return to the conversation or inbox.

- Search the client list and select a conversation.
- Sending appends an outgoing message locally and clears only that thread's composer. Other threads retain their unsent text.
- Add, edit, or delete client notes; editing preserves their original creation dates.
- Generate or refresh a summary. The helper combines client preferences, recent messages, questions, and commitments. New messages mark the previous summary as needing refresh.
- Follow-up suggestions remain separate from scheduled reminders. Accept one to schedule it, edit its date or reason, or dismiss it. Manual reminders need a reason and date. Complete active reminders when done; completed items can be shown in the client panel.
- Dashboard shows active reminders ordered by due date. Suggested, dismissed, and completed reminders are excluded. A reminder link opens its conversation.

Reminder detection deliberately recognizes a small set of phrases: an agent commitment such as “I'll” or “I will,” an action such as “follow up,” “send,” or “confirm,” and a date such as “tomorrow,” “today,” `2027-01-05`, or “January 5.” Dates are based on the message timestamp. A month/day without a year uses the next occurrence. Unsupported wording does not create a suggestion; use Add in Follow-ups instead. A message can produce only one suggestion, and dismissing it persists.

The document icon beside a transaction client's name opens Draft Assistant. Its six templates generate editable transaction-team drafts, which can be copied, saved, and marked approved. These drafts remain separate from simulated chat messages. Prospects have no transaction draft assistant.

Existing `/messages?transaction=redwood` links still select the linked client. `/messages?conversation=thread-client-redwood` selects a specific conversation and takes precedence when both parameters exist.

## Dates and demo data

The header uses the browser's current local date. New CRM seed timestamps and reminders are relative to initialization/reset, then persist as saved. Reminder urgency and deadline urgency derive from calendar dates; incomplete deadlines within seven days are approaching. The original transaction dates remain fictional historical demo data and may show overdue as time passes. The calendar view is a date-card overview, preserving the original prototype behavior.

## Making changes yourself

- **Change visual styling:** start with the tokens and shared classes in `styles.css`, then adjust page layouts. Keep status labels readable without relying on color alone.
- **Change fictional transaction data:** edit `mock/data.ts`; maintain stable IDs and references from documents, deadlines, and alerts.
- **Change client examples or initial reminders:** edit `mock/crm.ts`. Reset Demo Data to see changed seeds in a browser with saved data.
- **Add a persisted feature:** define its type and action in `types.ts`, add a reducer case and seed data, then update migration validation and tests.
- **Add a page:** create a page component, add its route in `App.tsx`, and add its navigation entry in `Layout.tsx`.
- **Change automation:** edit the small helpers in `utils/crm.ts` or `utils/services.ts`; keep results local and predictable.

## Validation and limitations

Tests cover the existing reducer behavior, CRM data isolation, reminder lifecycle, duplicate message prevention, date boundaries, summary generation, persistence migration, reset, and rendering every main route. Build and type checks validate the complete application.

Browser screenshot, click-through, viewport, and keyboard verification requires a connected browser and was unavailable in the implementation session. Responsive layouts and focus handling have been implemented, but still need that visual/manual pass. A useful demo walkthrough is: generate an offer, inspect a document, approve an amendment, generate/share a handoff, open its message thread, use Draft Assistant, send “I'll follow up tomorrow,” accept the suggestion, add a note, refresh the summary, and check Dashboard. Repeat Messages at phone width and confirm changes survive reload.
