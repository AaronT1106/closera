import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./layouts/Layout";
import { Dashboard } from "./pages/Dashboard";
import { Deadlines } from "./pages/Deadlines";
import { Documents } from "./pages/Documents";
import { Handoffs } from "./pages/Handoffs";
import { Messages } from "./pages/Messages";
import { Offers } from "./pages/Offers";
import { Settings } from "./pages/Settings";
import { Transactions } from "./pages/Transactions";
import { TransactionDetail } from "./pages/TransactionDetail";
export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="offers" element={<Offers />} />
        <Route path="offers/:transactionId" element={<Offers />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="transactions/:id" element={<TransactionDetail />} />
        <Route path="documents" element={<Documents />} />
        <Route path="deadlines" element={<Deadlines />} />
        <Route path="handoffs" element={<Handoffs />} />
        <Route path="messages" element={<Messages />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
