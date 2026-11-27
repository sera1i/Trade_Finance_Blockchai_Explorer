import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiClient } from '../services/api';
import { BrandMark } from '../components/BrandMark';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'corporate'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await apiClient.post('/auth/register', formData);
            navigate('/login');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#141415] flex items-center justify-center px-6 py-12">
            <div className="max-w-md w-full">
                {/* Header */}
                <div className="mb-8">
                    <Link to="/" className="inline-flex items-center gap-2.5 text-[#ededed] no-underline mb-6">
                        <BrandMark size={28} />
                        <span className="text-[16px] font-medium">TradeFin</span>
                    </Link>
                    <h1 className="text-[28px] font-medium text-[#ededed]">
                        Create account
                    </h1>
                    <p className="mt-1 text-[14px] text-[#a1a1a6]">
                        Register a corporate or bank participant account
                    </p>
                </div>

                {/* Form Card */}
                <div className="surface-card">
                    {error && (
                        <div className="mb-6 p-3 bg-[rgba(229,72,77,0.12)] border border-[rgba(229,72,77,0.25)] rounded-[8px] text-[13px] text-[#e5484d]">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-[13px] font-medium text-[#ededed] mb-2">
                                Full name
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="input-field"
                                placeholder="Elena Rostova"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-[13px] font-medium text-[#ededed] mb-2">
                                Email address
                            </label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="input-field"
                                placeholder="name@company.com"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-[13px] font-medium text-[#ededed] mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                className="input-field"
                                placeholder="Minimum 8 characters"
                                required
                                minLength={8}
                            />
                        </div>

                        <div>
                            <label className="block text-[13px] font-medium text-[#ededed] mb-2">
                                Account role
                            </label>
                            <select
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                className="input-field"
                            >
                                <option value="corporate">Corporate</option>
                                <option value="bank">Bank</option>
                            </select>
                            <p className="mt-2 text-[12px] text-[#85858b]">
                                Admin and Auditor accounts are provisioned by an administrator
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary btn-lg"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <span className="spinner w-4 h-4 border-[#0f0f10]/30 border-t-[#0f0f10]" />
                                    <span>Creating account</span>
                                </span>
                            ) : (
                                'Create account'
                            )}
                        </button>
                    </form>

                    <div className="mt-6 pt-5 border-t border-[rgba(237,237,237,0.08)] text-center">
                        <p className="text-[13px] text-[#a1a1a6]">
                            Already have an account?{' '}
                            <Link to="/login" className="text-[#f59e0b] hover:underline font-medium">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>

                <div className="mt-6">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-1.5 text-[13px] text-[#85858b] hover:text-[#ededed] transition-colors duration-150"
                    >
                        <ArrowLeft size={14} strokeWidth={1.5} />
                        <span>Back to home</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
