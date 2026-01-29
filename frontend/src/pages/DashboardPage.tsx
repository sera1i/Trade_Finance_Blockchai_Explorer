import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
    const { user } = useAuth();

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

                <div className="bg-white shadow rounded-lg p-6 mb-6">
                    <h2 className="text-xl font-semibold mb-4">Welcome, {user?.name}</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm text-gray-600">Email</p>
                            <p className="font-medium">{user?.email}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Organization</p>
                            <p className="font-medium">{user?.org_name}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Role</p>
                            <p className="font-medium capitalize">{user?.role}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Link
                        to="/documents"
                        className="bg-white shadow rounded-lg p-6 hover:shadow-lg transition-shadow"
                    >
                        <h3 className="text-lg font-semibold mb-2">📄 Documents</h3>
                        <p className="text-gray-600">View and manage trade finance documents</p>
                    </Link>

                    {user?.role !== 'auditor' && (
                        <Link
                            to="/upload"
                            className="bg-white shadow rounded-lg p-6 hover:shadow-lg transition-shadow"
                        >
                            <h3 className="text-lg font-semibold mb-2">⬆️ Upload Document</h3>
                            <p className="text-gray-600">Upload a new trade finance document</p>
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
