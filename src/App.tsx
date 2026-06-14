import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Layout from "@/components/Layout";
import CaseList from "@/pages/CaseList";
import ReportForm from "@/pages/ReportForm";
import Evidence from "@/pages/Evidence";
import Liability from "@/pages/Liability";
import CostAccount from "@/pages/CostAccount";
import Communication from "@/pages/Communication";
import Statistics from "@/pages/Statistics";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<CaseList />} />
          <Route path="report" element={<ReportForm />} />
          <Route path="report/:id" element={<ReportForm />} />
          <Route path="evidence/:id" element={<Evidence />} />
          <Route path="liability/:id" element={<Liability />} />
          <Route path="cost/:id" element={<CostAccount />} />
          <Route path="communication/:id" element={<Communication />} />
          <Route path="statistics" element={<Statistics />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}
