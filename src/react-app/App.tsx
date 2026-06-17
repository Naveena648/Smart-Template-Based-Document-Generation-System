import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/react-app/contexts/AuthContext";
import { ErrorBoundary } from "@/react-app/components/ErrorBoundary";
import HomePage from "@/react-app/pages/Home";
import LoginPage from "@/react-app/pages/Login";
import RegisterPage from "@/react-app/pages/Register";
import AuthCallbackPage from "@/react-app/pages/AuthCallback";
import Dashboard from "@/react-app/pages/Dashboard";
import TemplatesDashboard from "@/react-app/pages/TemplatesDashboard";
import DynamicTemplateEditor from "@/react-app/pages/DynamicTemplateEditor";
import SyllabusEditor from "@/react-app/pages/SyllabusEditor";
import ResumeEditor from "@/react-app/pages/ResumeEditor";
import InvoiceEditor from "@/react-app/pages/InvoiceEditor";
import CertificateEditor from "@/react-app/pages/CertificateEditor";
import OfferLetterEditor from "@/react-app/pages/OfferLetterEditor";
import ReportEditor from "@/react-app/pages/ReportEditor";

// ProtectedRoute Component
// Checks if user is authenticated. If not, redirects to login page.
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />

            {/* Protected Routes - Dashboard */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* Protected Routes - Templates */}
            <Route
              path="/templates"
              element={
                <ProtectedRoute>
                  <TemplatesDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/templates/new"
              element={
                <ProtectedRoute>
                  <DynamicTemplateEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/templates/:templateId/edit"
              element={
                <ProtectedRoute>
                  <DynamicTemplateEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/templates/:templateId/edit/:id"
              element={
                <ProtectedRoute>
                  <DynamicTemplateEditor />
                </ProtectedRoute>
              }
            />

            {/* Protected Routes - Syllabus Editor */}
            <Route
              path="/templates/syllabus/edit"
              element={
                <ProtectedRoute>
                  <SyllabusEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/templates/syllabus/edit/:id"
              element={
                <ProtectedRoute>
                  <SyllabusEditor />
                </ProtectedRoute>
              }
            />

            {/* Protected Routes - Resume Editor */}
            <Route
              path="/templates/resume/edit"
              element={
                <ProtectedRoute>
                  <ResumeEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/templates/resume/edit/:id"
              element={
                <ProtectedRoute>
                  <ResumeEditor />
                </ProtectedRoute>
              }
            />

            {/* Protected Routes - Invoice Editor */}
            <Route
              path="/templates/invoice/edit"
              element={
                <ProtectedRoute>
                  <InvoiceEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/templates/invoice/edit/:id"
              element={
                <ProtectedRoute>
                  <InvoiceEditor />
                </ProtectedRoute>
              }
            />

            {/* Protected Routes - Certificate Editor */}
            <Route
              path="/templates/certificate/edit"
              element={
                <ProtectedRoute>
                  <CertificateEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/templates/certificate/edit/:id"
              element={
                <ProtectedRoute>
                  <CertificateEditor />
                </ProtectedRoute>
              }
            />

            {/* Protected Routes - Offer Letter Editor */}
            <Route
              path="/templates/offer-letter/edit"
              element={
                <ProtectedRoute>
                  <OfferLetterEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/templates/offer-letter/edit/:id"
              element={
                <ProtectedRoute>
                  <OfferLetterEditor />
                </ProtectedRoute>
              }
            />

            {/* Protected Routes - Report Editor */}
            <Route
              path="/templates/report/edit"
              element={
                <ProtectedRoute>
                  <ReportEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/templates/report/edit/:id"
              element={
                <ProtectedRoute>
                  <ReportEditor />
                </ProtectedRoute>
              }
            />

            {/* Catch-all redirect for unknown paths */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}
