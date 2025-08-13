
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Header } from './components/Header';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { ExpertDashboard } from './pages/ExpertDashboard';
import { Role } from './types';
import { Spinner } from './components/Spinner';

const ProtectedRoute: React.FC<{ children: React.ReactNode, role: Role }> = ({ children, role }) => {
    const { user, isLoading } = useAuth();
    
    if (isLoading) {
        return <div className="flex justify-center items-center h-screen"><Spinner /></div>;
    }

    if (!user || user.role !== role) {
        return <Navigate to="/login" replace />;
    }
    
    if (user.role === Role.EXPERT && !user.approved) {
        return <div className="p-8 text-center text-xl text-yellow-400">Your account is pending approval. Please check back later.</div>;
    }

    return <>{children}</>;
};


const AppRoutes: React.FC = () => {
    return (
        <div className="min-h-screen bg-[#2E2E2E] text-white">
            <Header />
            <main>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute role={Role.ADMIN}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/expert"
                        element={
                             <ProtectedRoute role={Role.EXPERT}>
                                <ExpertDashboard />
                            </ProtectedRoute>
                        }
                    />
                     <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </main>
        </div>
    );
};


function App() {
  return (
    <HashRouter>
        <AuthProvider>
            <AppRoutes />
        </AuthProvider>
    </HashRouter>
  );
}

export default App;
