import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import RoleGuard from './components/RoleGuard';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Conges from './pages/Conges';
import Missions from './pages/Missions';
import ValidationConges from './pages/ValidationConges';
import Rapports from './pages/Rapports';

const App = () => {
  const { user } = useAuth();
  const location = useLocation();
  const showNavbar = user && !['/login', '/register'].includes(location.pathname);

  return (
    <div className="app-shell">
      {showNavbar && <Navbar />}
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/conges" element={<Conges />} />
          <Route path="/missions" element={<Missions />} />
          <Route
            path="/validation"
            element={
              <RoleGuard roles={['manager', 'rh', 'admin']}>
                <ValidationConges />
              </RoleGuard>
            }
          />
          <Route path="/rapports" element={<Rapports />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
};

export default App;