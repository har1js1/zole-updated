import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { AdminPage } from './pages/AdminPage';
import { CreateTournamentPage } from './pages/CreateTournamentPage';
import { HomePage } from './pages/HomePage';
import { JoinTournamentPage } from './pages/JoinTournamentPage';
import { LivePage } from './pages/LivePage';
import { StatistikaPage } from './pages/StatistikaPage';
import { TablePage } from './pages/TablePage';
import { VesturePage } from './pages/VesturePage';
import { TournamentPage } from './pages/TournamentPage';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/pievienoties" element={<JoinTournamentPage />} />
        <Route path="/izveidot" element={<CreateTournamentPage />} />
        <Route path="/statistika" element={<StatistikaPage />} />
        <Route path="/vesture" element={<VesturePage />} />
        <Route path="/t/:slug" element={<TournamentPage />}>
          <Route index element={<Navigate to="table" replace />} />
          <Route path="table" element={<TablePage />} />
          <Route path="live" element={<LivePage />} />
        </Route>
      </Route>
      <Route path="/admin" element={<AdminPage />} />
    </Routes>
  );
}