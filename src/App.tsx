import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import AssetList from "@/pages/AssetList";
import AssetDetail from "@/pages/AssetDetail";
import InventoryList from "@/pages/InventoryList";
import InventoryScan from "@/pages/InventoryScan";
import InventoryReport from "@/pages/InventoryReport";
import BorrowPage from "@/pages/BorrowPage";
import TransferPage from "@/pages/TransferPage";
import SettingsPage from "@/pages/SettingsPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="assets" element={<AssetList />} />
          <Route path="assets/:id" element={<AssetDetail />} />
          <Route path="inventory" element={<InventoryList />} />
          <Route path="inventory/:taskId" element={<InventoryScan />} />
          <Route path="inventory/report/:taskId" element={<InventoryReport />} />
          <Route path="borrow" element={<BorrowPage />} />
          <Route path="transfer" element={<TransferPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </Router>
  );
}
