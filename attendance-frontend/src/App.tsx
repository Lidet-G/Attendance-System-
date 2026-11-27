import { useEffect } from 'react';
import { useRoutes, type RouteObject } from 'react-router-dom';
import { GuestOnly, HomeRedirect, RequireAuth, RequireRole } from '@/auth/guards';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { StudentLayout } from '@/components/layout/StudentLayout';
import { useToast } from '@/components/ui/Toast';
import { setForbiddenHandler } from '@/lib/http';
import { ForbiddenPage } from '@/pages/ForbiddenPage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { adminRoutes } from '@/routes/adminRoutes';
import { sharedRoutes } from '@/routes/sharedRoutes';
import { studentRoutes } from '@/routes/studentRoutes';

/** A 403 keeps the session; it just tells the person the action is not theirs to take. */
function ApiBridge() {
  const toast = useToast();
  useEffect(() => {
    setForbiddenHandler(() => toast.error('You do not have permission to do that.'));
    return () => setForbiddenHandler(null);
  }, [toast]);
  return null;
}

const routes: RouteObject[] = [
  {
    element: <GuestOnly />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    element: <RequireAuth />,
    children: [
      { path: '/', element: <HomeRedirect /> },
      { path: '/forbidden', element: <ForbiddenPage /> },
      {
        element: <RequireRole role="admin" />,
        children: [
          {
            path: '/admin',
            element: <AdminLayout />,
            children: [...adminRoutes, { path: '*', element: <NotFoundPage embedded /> }],
          },
        ],
      },
      {
        element: <RequireRole role="user" />,
        children: [
          {
            path: '/me',
            element: <StudentLayout />,
            children: [...studentRoutes, { path: '*', element: <NotFoundPage embedded /> }],
          },
        ],
      },
      { element: <RoleLayout />, children: sharedRoutes },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
];

export default function App() {
  const element = useRoutes(routes);
  return (
    <>
      <ApiBridge />
      {element}
    </>
  );
}
