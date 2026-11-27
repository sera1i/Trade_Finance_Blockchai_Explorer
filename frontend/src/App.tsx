import { BrowserRouter, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { BrandMark } from './components/BrandMark';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import DocumentsListPage from './pages/DocumentsListPage';
import UploadDocumentPage from './pages/UploadDocumentPage';
import DocumentDetailsPage from './pages/DocumentDetailsPage';
import TradesListPage from './pages/TradesListPage';
import CreateTradePage from './pages/CreateTradePage';
import TradeDetailsPage from './pages/TradeDetailsPage';
import AdminPanelPage from './pages/AdminPanelPage';

function Navbar() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    if (!user || location.pathname === '/' || location.pathname === '/login' || location.pathname === '/register') {
        return null;
    }

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const roleLabel = user.role.charAt(0).toUpperCase() + user.role.slice(1);

    return (
        <nav className="navbar-shell">
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center gap-8">
                        <Link to="/dashboard" className="flex items-center gap-2.5 text-[#ededed] no-underline">
                            <BrandMark size={28} />
                            <span className="text-[16px] font-medium tracking-tight">TradeFin</span>
                        </Link>
                        <div className="flex items-center gap-1">
                            <Link
                                to="/dashboard"
                                className={`nav-item ${location.pathname === '/dashboard' ? 'active' : ''}`}
                            >
                                Dashboard
                            </Link>
                            <Link
                                to="/documents"
                                className={`nav-item ${location.pathname === '/documents' || location.pathname.startsWith('/documents/') ? 'active' : ''}`}
                            >
                                Documents
                            </Link>
                            <Link
                                to="/trades"
                                className={`nav-item ${location.pathname === '/trades' || location.pathname.startsWith('/trades/') ? 'active' : ''}`}
                            >
                                Trades
                            </Link>
                            {user.role !== 'auditor' && (
                                <Link
                                    to="/upload"
                                    className={`nav-item ${location.pathname === '/upload' ? 'active' : ''}`}
                                >
                                    Upload
                                </Link>
                            )}
                            {user.role === 'admin' && (
                                <Link
                                    to="/admin"
                                    className={`nav-item ${location.pathname === '/admin' ? 'active' : ''}`}
                                >
                                    Admin
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="hidden sm:flex items-center gap-2 text-right">
                            <span className="text-[13px] font-medium text-[#ededed]">{user.name}</span>
                            <span className="text-[12px] font-mono text-[#85858b] px-2 py-0.5 rounded bg-[#232325] border border-[rgba(237,237,237,0.08)]">
                                {roleLabel}
                            </span>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="btn-secondary btn-sm"
                        >
                            Sign out
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
}

function AppRoutes() {
    return (
        <>
            <Navbar />
            <Routes>
                {/* Public routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Protected routes */}
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <DashboardPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/documents"
                    element={
                        <ProtectedRoute>
                            <DocumentsListPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/upload"
                    element={
                        <ProtectedRoute>
                            <UploadDocumentPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/documents/:id"
                    element={
                        <ProtectedRoute>
                            <DocumentDetailsPage />
                        </ProtectedRoute>
                    }
                />

                {/* Trade routes */}
                <Route
                    path="/trades"
                    element={
                        <ProtectedRoute>
                            <TradesListPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/trades/create"
                    element={
                        <ProtectedRoute>
                            <CreateTradePage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/trades/:id"
                    element={
                        <ProtectedRoute>
                            <TradeDetailsPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute>
                            <AdminPanelPage />
                        </ProtectedRoute>
                    }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
}

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
