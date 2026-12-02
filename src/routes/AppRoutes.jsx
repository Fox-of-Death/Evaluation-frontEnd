import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ProtectedRoute } from './ProtectedRoute';
import { StudentLayout } from '../components/layout/StudentLayout';
import { StaffLayout } from '../components/layout/StaffLayout';
import { LoginPage } from '../pages/auth/LoginPage';
import { ForbiddenPage } from '../pages/auth/ForbiddenPage';
import { StudentHomePage } from '../pages/student/StudentHomePage';
import { StudentEvaluatePage } from '../pages/student/StudentEvaluatePage';
import { StudentHistoryPage } from '../pages/student/StudentHistoryPage';
import { StudentChangePasswordPage } from '../pages/student/StudentChangePasswordPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminCategoriesPage } from '../pages/admin/AdminCategoriesPage';
import { AdminQuestionsPage } from '../pages/admin/AdminQuestionsPage';
import { AdminPeriodsPage } from '../pages/admin/AdminPeriodsPage';
import { AdminResultsPage } from '../pages/admin/AdminResultsPage';
import { CardSkeleton } from '../components/ui/Skeleton';

const ReportsPage = lazy(() =>
  import('../pages/reports/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);

function StudentShell() {
  const { user, logout } = useAuth();
  return (
    <StudentLayout user={user} onLogout={logout}>
      <Outlet />
    </StudentLayout>
  );
}

function StaffShell() {
  const { user, logout } = useAuth();
  return (
    <StaffLayout user={user} onLogout={logout}>
      <Outlet />
    </StaffLayout>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Root is the Login page */}
      <Route path="/" element={<LoginPage />} />
      <Route path="/login/student" element={<Navigate to="/?role=student" replace />} />
      <Route path="/login/staff" element={<Navigate to="/?role=staff" replace />} />
      <Route path="/403" element={<ForbiddenPage />} />

      {/* Student Protected Routes (StudentLayout: Sticky Top Navbar + Mobile Bottom Nav) */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentShell />
          </ProtectedRoute>
        }
      >
        <Route path="/student/home" element={<StudentHomePage />} />
        <Route path="/student/evaluate/:id" element={<StudentEvaluatePage />} />
        <Route path="/student/history" element={<StudentHistoryPage />} />
        <Route path="/student/change-password" element={<StudentChangePasswordPage />} />
      </Route>

      {/* Admin + Executive (head) Read-only Overview & Reports */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['admin', 'head']}>
            <StaffShell />
          </ProtectedRoute>
        }
      >
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route
          path="/admin/reports"
          element={
            <Suspense
              fallback={
                <div className="space-y-4">
                  <CardSkeleton lines={3} />
                  <CardSkeleton lines={5} />
                </div>
              }
            >
              <ReportsPage />
            </Suspense>
          }
        />
      </Route>

      {/* Admin-only Management Routes (Executive/head gets redirected to /403) */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <StaffShell />
          </ProtectedRoute>
        }
      >
        <Route path="/admin/categories" element={<AdminCategoriesPage />} />
        <Route path="/admin/questions" element={<AdminQuestionsPage />} />
        <Route path="/admin/periods" element={<AdminPeriodsPage />} />
        <Route path="/admin/results" element={<AdminResultsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
