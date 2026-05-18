import { Routes, Route } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardPage from "../pages/DashboardPage";
import LoginPage from "../pages/LoginPage";
import BackendLayout from "../layouts/BackendLayout";
import BackendDashboard from "../pages/backend/BackendDashboard";
import BotControlPage from "../pages/backend/BotControl/BotControlPage";
import ConfigPage from "../pages/backend/ConfigPage";
import DataExploer_URL_Page from "../pages/backend/DataExplorer/URL/DataExploer_URL_Page";
import DataExploer_WORD_Page from "../pages/backend/DataExplorer/Keyword/DataExploer_WORD_Page";
import DataExploer_WORD_2_Page from "../pages/backend/DataExplorer/Keyword/DataExploer_WORD_2_Page";
import TaskScheduler from "../pages/backend/TaskScheduler";
import WorkFlowBuilder from "../pages/backend/WorkFlowBuilder";
import TaskControlPage from "../pages/backend/BotControl/TaskControlPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route index element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<DashboardLayout />}>
        <Route element={<DashboardPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Route>

      <Route path="/" element={<BackendLayout />}>
        <Route path="/bos/dashboard" element={<BackendDashboard />} />
        <Route path="/bos/task-schedule" element={<TaskScheduler />} />
         <Route path="/bos/task-schedule/add-task" element={<WorkFlowBuilder />} />
        <Route path="/bos/bot-control" element={<BotControlPage />} />
        <Route path="/bos/task-control" element={<TaskControlPage />} />
        <Route
          path="/bos/data-explorer/by-url"
          element={<DataExploer_URL_Page />}
        />
        <Route
          path="/bos/data-explorer/by-keyword"
          element={<DataExploer_WORD_Page />}
        />
        <Route
          path="/bos/data-explorer/by-keyword/:keyword"
          element={<DataExploer_WORD_2_Page />}
        />
        <Route path="/bos/config" element={<ConfigPage />} />
      </Route>
    </Routes>
  );
}
