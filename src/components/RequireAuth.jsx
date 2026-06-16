import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';

/**
 * Bọc các route yêu cầu đăng nhập. Chưa đăng nhập -> chuyển sang /login,
 * giữ lại đường dẫn cũ để quay lại sau khi login.
 */
export default function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="pt-[100px] pb-20 min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-[#00e5ff] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}
