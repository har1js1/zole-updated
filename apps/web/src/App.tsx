import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminPage } from './pages/AdminPage';
import { HomePage } from './pages/HomePage';
import { LivePage } from './pages/LivePage';
import { TablePage } from './pages/TablePage';
import { TournamentPage } from './pages/TournamentPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/t/:slug" element={<TournamentPage />}>
        <Route index element={<Navigate to="table" replace />} />
        <Route path="table" element={<TablePage />} />
        <Route path="live" element={<LivePage />} />
      </Route>
    </Routes>
  );
}