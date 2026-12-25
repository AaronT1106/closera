import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { App } from "./App";
import { DemoProvider } from "./state/store";
function renderRoute(path: string) {
  return renderToString(
    <MemoryRouter initialEntries={[path]}>
      <DemoProvider>
        <App />
      </DemoProvider>
    </MemoryRouter>,
  );
}
describe("demo route rendering", () => {
  it.each([
    ["/dashboard", "Follow-ups"],
    ["/transactions", "Filter by transaction stage"],
    ["/transactions/redwood", "Transaction team"],
    ["/offers/pinecrest", "Offer terms"],
    ["/documents", "Add sample document"],
    ["/deadlines", "Deadlines &amp; timeline"],
    ["/handoffs", "Handoff packet"],
    ["/messages", "Client information"],
    ["/settings", "Reset demo data"],
  ])("renders %s with its primary workflow", (path, content) => {
    expect(renderRoute(path)).toContain(content);
  });
  it("opens a prospect through a conversation link without a draft assistant", () => {
    const html = renderRoute("/messages?conversation=thread-client-prospect");
    expect(html).toContain("Conversation with Taylor Ellis");
    expect(html).toContain("No transaction yet");
    expect(html).not.toContain("Open draft assistant");
  });
  it("keeps transaction deep links and gives explicit conversation links precedence", () => {
    expect(renderRoute("/messages?transaction=maple")).toContain(
      "Conversation with Kelly Nguyen",
    );
    expect(
      renderRoute(
        "/messages?transaction=maple&conversation=thread-client-redwood",
      ),
    ).toContain("Conversation with Jordan &amp; Morgan Carter");
  });
  it("shows a useful missing transaction state", () => {
    expect(renderRoute("/transactions/missing")).toContain(
      "Transaction not found",
    );
  });
  it("uses modal buttons for dashboard warnings instead of navigation links", () => {
    const html = renderRoute("/dashboard");
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(4);
    expect(html).not.toContain('href="/documents?transaction=redwood"');
    expect(html).not.toContain(
      'href="/offers/pinecrest">Offer information incomplete',
    );
    expect(html).toContain("Mark reviewed");
  });
});
