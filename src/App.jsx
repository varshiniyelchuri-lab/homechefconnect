import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import DebugOverlay from './components/DebugOverlay';
import Home from './pages/Home';
import Auth from './pages/Auth';
import UserDashboard from './pages/UserDashboard';
import FoodDetails from './pages/FoodDetails';
import Cart from './pages/Cart';
import CookDashboard from './pages/CookDashboard';
import ChefMenu from './pages/ChefMenu';
import Chat from './pages/Chat';
import Placeholder from './pages/Placeholder';
import { CartProvider } from './context/CartContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

function RequireAuth({ children, role }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // If the requested role is specified but the user's role is missing or different,
  // avoid redirect loops by sending to /auth when role is unknown.
  if (role && user.role !== role) {
    if (!user.role) {
      return <Navigate to="/auth" state={{ from: location }} replace />;
    }
    return <Navigate to={user.role === 'cook' ? '/cook-dashboard' : '/dashboard'} replace />;
  }

  return children;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={user ? <Navigate to={user.role === 'cook' ? '/cook-dashboard' : '/dashboard'} replace /> : <Home />}
      />
      <Route path="/auth" element={<Auth />} />
      <Route path="/about" element={<Placeholder title="About Us" />} />
      <Route path="/how-it-works" element={<Placeholder title="How It Works" />} />
      <Route path="/contact" element={<Placeholder title="Contact Us" />} />
      <Route
        path="/dashboard"
        element={
          <RequireAuth role="user">
            <UserDashboard />
          </RequireAuth>
        }
      />
      <Route
        path="/cook-dashboard"
        element={
          <RequireAuth role="cook">
            <CookDashboard />
          </RequireAuth>
        }
      />
      <Route
        path="/chef/:id"
        element={
          <RequireAuth role="user">
            <ChefMenu />
          </RequireAuth>
        }
      />
      <Route
        path="/food/:id"
        element={
          <RequireAuth role="user">
            <FoodDetails />
          </RequireAuth>
        }
      />
      <Route
        path="/cart"
        element={
          <RequireAuth role="user">
            <Cart />
          </RequireAuth>
        }
      />
      <Route
        path="/chat"
        element={
          <RequireAuth>
            <Chat />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="app-container">
            <Navbar />
            <main className="main-content">
              <AppRoutes />
            </main>
            <DebugOverlay />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
