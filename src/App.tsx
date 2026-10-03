import React from 'react';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ClaimsProvider } from './context/ClaimsContext';
import { OperationsProvider } from './context/OperationsContext';
import { Layout } from './components/layout/Layout';
import { LoginPage } from './components/auth/LoginPage';

const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg-canvas)' }}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-sky-500 border-t-transparent animate-spin" />
          <p className="text-xs font-mono text-slate-400">Loading eCure Medical Billing Session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return <Layout />;
};

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <ClaimsProvider>
            <OperationsProvider>
              <AppContent />
            </OperationsProvider>
          </ClaimsProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
