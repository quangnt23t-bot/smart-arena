import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { FirebaseProvider } from './context/FirebaseContext';
import { GameProvider } from './context/GameContext';
import { ArmoryPage } from './pages/ArmoryPage';
import { CampaignsPage } from './pages/CampaignsPage';
import { CharactersPage } from './pages/CharactersPage';
import { CommandCenterPage } from './pages/CommandCenterPage';
import { IntelligencePage } from './pages/IntelligencePage';
import { OperationsPage } from './pages/OperationsPage';
import { PeriodicAssessmentPage } from './pages/PeriodicAssessmentPage';
import { PersonnelPage } from './pages/PersonnelPage';
import { RecordsPage } from './pages/RecordsPage';
import { SettingsPage } from './pages/SettingsPage';
import { SimulationPage } from './pages/SimulationPage';
import { TeacherPage } from './pages/TeacherPage';
import { TechnologyPage } from './pages/TechnologyPage';
import { TrainingPage } from './pages/TrainingPage';

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <GameProvider>
          <BrowserRouter>
            <Layout>
              <Routes>
                <Route path="/" element={<CommandCenterPage />} />
                <Route path="/operations" element={<OperationsPage />} />
                <Route path="/campaigns" element={<CampaignsPage />} />
                <Route path="/training" element={<TrainingPage />} />
                <Route path="/periodic" element={<PeriodicAssessmentPage />} />
                <Route path="/simulation" element={<SimulationPage />} />
                <Route path="/technology" element={<TechnologyPage />} />
                <Route path="/armory" element={<ArmoryPage />} />
                <Route path="/personnel" element={<PersonnelPage />} />
                <Route path="/characters" element={<CharactersPage />} />
                <Route path="/teacher" element={<TeacherPage />} />
                <Route path="/intelligence" element={<IntelligencePage />} />
                <Route path="/records" element={<RecordsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </GameProvider>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
