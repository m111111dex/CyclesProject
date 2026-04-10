import { HashRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { tgReady, tgSetBackButton } from "@/lib/telegram";
import { bootstrapSession } from "@/lib/bootstrapSession";

import AppShell from "@/components/AppShell";

import Billing from "@/pages/Billing";
import Admin from "@/pages/Admin";
import Welcome from "@/pages/Welcome";
import Main from "@/pages/Main";
import History from "@/pages/History";
import HistoryJob from "@/pages/HistoryJob";
import Generation from "@/pages/Generation";
import News from "@/pages/News";
import NewsItem from "@/pages/NewsItem";
import Profile from "@/pages/Profile";

function TgBackButtonBinder() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    tgReady();

    const isRoot = location.pathname === "/";
    tgSetBackButton(!isRoot, () => navigate(-1));

    return () => tgSetBackButton(false);
  }, [location.pathname, navigate]);

  return null;
}

function SessionBootstrapper() {
  useEffect(() => {
    void bootstrapSession();
  }, []);

  return null;
}

export default function App() {
  return (
    <Router>
      <TgBackButtonBinder />
      <SessionBootstrapper />
      <Routes>
        <Route path="/welcome" element={<Welcome />} />

        <Route element={<AppShell />}>
          <Route path="/" element={<Main />} />
          <Route path="/history" element={<History />} />
          <Route path="/history/:jobId" element={<HistoryJob />} />
          <Route path="/generation" element={<Generation />} />
          <Route path="/news" element={<News />} />
          <Route path="/news/:newsId" element={<NewsItem />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/billing" element={<Billing />} />
          <Route path="/admin" element={<Admin />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
