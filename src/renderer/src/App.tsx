import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login, Dashboard, Prizes, Raffles, Winners, Report, Settings, LocalDraw } from './pages';
import { DefaultLayout, ProtectedRoute, TitleBar, ConnectivityMonitor } from './components';
import { Toaster } from 'react-hot-toast';
import RoleBasedRedirect from './components/RoleBasedRedirect';
import useUserStore from './stores/useUserStore';

const App = (): JSX.Element => {
  const { isAuthenticated } = useUserStore();

  return (
    <div className="h-full w-full">
      <TitleBar />
      <ConnectivityMonitor />
      <div className="h-[calc(80vh-2rem)]">
        {/* Replace BrowserRouter with HashRouter */}
        <HashRouter>
          <Toaster />
          <Routes>
            {/* Login Route */}
            <Route path="/" element={<Login />} />

            {/* Protected Routes wrapped in DefaultLayout */}
            <Route path="/app" element={<RoleBasedRedirect><DefaultLayout /></RoleBasedRedirect>}>
              {/* Admin Routes */}
              <Route
                path="/app/report"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <Report />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/prizes"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <Prizes />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/settings"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <Settings />
                  </ProtectedRoute>
                }
              />

              {/* User and Admin Routes */}
              <Route
                path="/app/raffles"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'user']}>
                    <Raffles />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'user']}>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/local"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'user']}>
                    <LocalDraw />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Standalone Protected Routes */}
            <Route
              path="/app/test"
              element={
                <ProtectedRoute allowedRoles={['admin', 'user']}>
                  <LocalDraw />
                </ProtectedRoute>
              }
            />
            <Route
              path="/app/winners"
              element={
                <ProtectedRoute allowedRoles={['admin', 'user']}>
                  <Winners />
                </ProtectedRoute>
              }
            />

            {/* Catch-all route */}
            <Route
              path="*"
              element={
                <Navigate to={isAuthenticated ? "/app/dashboard" : "/"} replace />
              }
            />
          </Routes>
        </HashRouter>
      </div>
    </div>
  );
};

export default App;
