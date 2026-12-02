import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CardSkeleton } from '../components/ui/Skeleton';

export function ProtectedRoute({ allowedRoles = [], children }) {
  const { isAuthenticated, isLoading, role, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <CardSkeleton lines={4} />
      </div>
    );
  }

  if (!isAuthenticated) {
    const isStaffRoute =
      location.pathname.startsWith('/admin') ||
      (allowedRoles.length > 0 && !allowedRoles.includes('student'));
    return (
      <Navigate
        to={isStaffRoute ? '/?role=staff' : '/'}
        state={{ from: location }}
        replace
      />
    );
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/403" replace />;
  }

  // Enforce student forced password change before accessing other student pages
  if (
    role === 'student' &&
    user?.must_change_password &&
    location.pathname !== '/student/change-password'
  ) {
    return <Navigate to="/student/change-password" replace />;
  }

  return children;
}
