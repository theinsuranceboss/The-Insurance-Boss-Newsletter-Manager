import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import SubscriptionPage from './SubscriptionPage';
import AdminDashboard from './AdminDashboard';
import LoginPage from './LoginPage';
import ArchivePage from './ArchivePage';
import NewsletterDetailPage from './NewsletterDetailPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('admin-token');
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SubscriptionPage />} />
        <Route path="/archive" element={<ArchivePage />} />
        <Route path="/newsletter/:id" element={<NewsletterDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
