import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Saved from './pages/Saved';
import AddListing from './pages/AddListing';
import ListingDetail from './pages/ListingDetail';
import ManageListings from './pages/ManageListings';
import EditListing from './pages/EditListing';
import Support from './pages/Support';
import AdminDashboard from './pages/AdminDashboard';
import AdminMessages from './pages/AdminMessages';
import BoardingFinder from './pages/BoardingFinder';
import Profile from './pages/Profile';
import Applications from './pages/Applications';
import { useAuth } from './context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null; // Or a loading spinner
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: 'var(--surface-container-high)',
              color: 'var(--on-surface)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--glass-border)',
              backdropFilter: 'var(--glass-blur)',
              fontFamily: 'var(--font-body)',
              fontWeight: 600,
              fontSize: '0.875rem',
              padding: '0.875rem 1.25rem',
            },
            success: {
              iconTheme: { primary: 'var(--primary)', secondary: 'white' },
            },
            error: {
              iconTheme: { primary: 'var(--error)', secondary: 'white' },
            },
          }}
        />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/support" element={<Support />} />
          
          {/* Protected Routes */}
          <Route path="/saved" element={<ProtectedRoute><Saved /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/add-listing" element={<ProtectedRoute><AddListing /></ProtectedRoute>} />
          <Route path="/listing/:id" element={<ListingDetail />} />
          <Route path="/manage-listings" element={<ProtectedRoute><ManageListings /></ProtectedRoute>} />
          <Route path="/edit-listing/:id" element={<ProtectedRoute><EditListing /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/messages" element={<ProtectedRoute><AdminMessages /></ProtectedRoute>} />
          <Route path="/applications" element={<ProtectedRoute><Applications /></ProtectedRoute>} />
          <Route path="/concierge" element={<ProtectedRoute><BoardingFinder /></ProtectedRoute>} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
