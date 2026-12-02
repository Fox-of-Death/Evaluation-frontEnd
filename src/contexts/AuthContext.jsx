import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getStudentMe, loginStudent as apiLoginStudent, logoutStudent } from '../api/studentAuth';
import { getStaffMe, loginStaff as apiLoginStaff, logoutStaff } from '../api/staffAuth';
import { USE_MOCK } from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const bootstrapSession = useCallback(async () => {
    setIsLoading(true);
    try {
      // Check student session first, then staff session
      try {
        const res = await getStudentMe();
        if (res?.student) {
          setUser({ ...res.student, role: 'student' });
          return;
        }
      } catch {
        // Not logged in as student
      }

      try {
        const res = await getStaffMe();
        if (res?.user) {
          setUser(res.user);
          return;
        }
      } catch {
        // Not logged in as staff
      }

      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrapSession();
  }, [bootstrapSession]);

  useEffect(() => {
    function handleUnauthorized(e) {
      const isStaff = Boolean(e?.detail?.isStaff);
      setUser(null);
      queryClient.clear();
      const target = isStaff ? '/?role=staff' : '/';
      if (window.location.pathname !== '/' || (isStaff && !window.location.search.includes('role=staff'))) {
        window.location.assign(target);
      }
    }
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [queryClient]);

  const loginStudent = useCallback(async (credentials) => {
    const res = await apiLoginStudent(credentials);
    if (res?.student) {
      setUser({
        ...res.student,
        must_change_password: Boolean(
          res.must_change_password ?? res.student.must_change_password
        ),
        role: 'student',
      });
    }
    return res;
  }, []);

  const markPasswordChanged = useCallback(() => {
    setUser((prev) => (prev ? { ...prev, must_change_password: false } : prev));
  }, []);

  const loginStaff = useCallback(async (credentials) => {
    const res = await apiLoginStaff(credentials);
    if (res?.user) {
      setUser(res.user);
    }
    return res;
  }, []);

  const logout = useCallback(async () => {
    const currentRole = user?.role;
    try {
      if (currentRole === 'student') {
        await logoutStudent();
      } else if (currentRole === 'admin' || currentRole === 'head') {
        await logoutStaff();
      }
    } catch {
      // Ignore network errors during logout; still clear local session
    } finally {
      setUser(null);
      queryClient.clear();
      const loginPath =
        currentRole === 'admin' || currentRole === 'head' ? '/?role=staff' : '/';
      if (!USE_MOCK) {
        window.location.assign(loginPath);
      }
    }
  }, [user, queryClient]);

  const value = useMemo(
    () => ({
      user,
      role: user?.role || null,
      isAuthenticated: Boolean(user),
      isLoading,
      loginStudent,
      loginStaff,
      logout,
      markPasswordChanged,
      refreshSession: bootstrapSession,
    }),
    [user, isLoading, loginStudent, loginStaff, logout, markPasswordChanged, bootstrapSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
