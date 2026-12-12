import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import IssueDetailPage from './pages/IssueDetailPage.jsx';
import IssueEditorPage from './pages/IssueEditorPage.jsx';
import IssuesPage from './pages/IssuesPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="issues" element={<IssuesPage />} />
        <Route path="issues/new" element={<IssueEditorPage />} />
        <Route path="issues/:id" element={<IssueDetailPage />} />
        <Route path="issues/:id/edit" element={<IssueEditorPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
