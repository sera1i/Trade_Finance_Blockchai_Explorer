import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { UserPlus, Trash2, Shield, Activity } from 'lucide-react';
import { apiClient } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface AdminUser {
    id: number;
    name: string;
    email: string;
    role: 'corporate' | 'bank' | 'auditor' | 'admin';
    org_name: string;
    created_at: string;
}

interface AuditLog {
    id: number;
    admin_id: number | null;
    admin_email: string | null;
    action: string;
    target_type: string | null;
    target_id: number | null;
    timestamp: string;
}

interface AdminStats {
    total_users: number;
    total_documents: number;
    total_trades: number;
    disputed_trades: number;
    ledger_entries: number;
}

export default function AdminPanelPage() {
    const { user } = useAuth();
    const [tab, setTab] = useState<'users' | 'audit'>('users');
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showCreate, setShowCreate] = useState(false);
    const [creating, setCreating] = useState(false);

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        org_name: '',
        role: 'corporate' as AdminUser['role'],
    });

    if (user && user.role !== 'admin') {
        return <Navigate to="/dashboard" replace />;
    }

    const loadAdminData = async () => {
        try {
            setLoading(true);
            const [statsRes, usersRes, logsRes] = await Promise.all([
                apiClient.get<AdminStats>('/admin/stats'),
                apiClient.get<AdminUser[]>('/admin/users'),
                apiClient.get<AuditLog[]>('/admin/audit-logs'),
            ]);
            setStats(statsRes.data);
            setUsers(usersRes.data);
            setAuditLogs(logsRes.data);
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to load admin data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAdminData();
    }, []);

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            setCreating(true);
            await apiClient.post('/admin/users', form);
            setForm({ name: '', email: '', password: '', org_name: '', role: 'corporate' });
            setShowCreate(false);
            await loadAdminData();
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to provision user');
        } finally {
            setCreating(false);
        }
    };

    const handleRoleChange = async (userId: number, newRole: AdminUser['role']) => {
        setError('');
        try {
            await apiClient.patch(`/admin/users/${userId}/role`, { role: newRole });
            await loadAdminData();
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to update user role');
        }
    };

    const handleDeleteUser = async (targetUser: AdminUser) => {
        setError('');
        try {
            await apiClient.delete(`/admin/users/${targetUser.id}`);
            await loadAdminData();
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to delete user');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#141415] flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="spinner" />
                    <p className="text-[13px] text-[#a1a1a6]">Loading admin panel</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#141415]">
            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[rgba(237,237,237,0.08)]">
                    <div>
                        <p className="text-[12px] font-mono text-[#f59e0b]">Administration</p>
                        <h1 className="mt-1 text-[28px] font-medium text-[#ededed]">
                            Admin panel
                        </h1>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowCreate((prev) => !prev)}
                        className="btn-primary"
                    >
                        <UserPlus size={16} strokeWidth={1.5} />
                        <span>{showCreate ? 'Close form' : 'Provision user'}</span>
                    </button>
                </div>

                {error && (
                    <div className="mt-6 p-3 bg-[rgba(229,72,77,0.12)] border border-[rgba(229,72,77,0.25)] rounded-[8px] text-[13px] text-[#e5484d]">
                        {error}
                    </div>
                )}

                {/* System Stats */}
                {stats && (
                    <div className="mt-6 grid grid-cols-2 lg:grid-cols-5 gap-4">
                        <div className="surface-card">
                            <div className="text-[13px] text-[#a1a1a6]">Users</div>
                            <div className="mt-2 text-[28px] font-medium font-mono text-[#ededed] tabular-nums leading-none">
                                {stats.total_users}
                            </div>
                        </div>
                        <div className="surface-card">
                            <div className="text-[13px] text-[#a1a1a6]">Documents</div>
                            <div className="mt-2 text-[28px] font-medium font-mono text-[#ededed] tabular-nums leading-none">
                                {stats.total_documents}
                            </div>
                        </div>
                        <div className="surface-card">
                            <div className="text-[13px] text-[#a1a1a6]">Trades</div>
                            <div className="mt-2 text-[28px] font-medium font-mono text-[#ededed] tabular-nums leading-none">
                                {stats.total_trades}
                            </div>
                        </div>
                        <div className="surface-card">
                            <div className="flex items-center gap-2 text-[13px] text-[#a1a1a6]">
                                <span className="w-2 h-2 rounded-full bg-[#e5484d]" />
                                <span>Disputed</span>
                            </div>
                            <div className="mt-2 text-[28px] font-medium font-mono text-[#ededed] tabular-nums leading-none">
                                {stats.disputed_trades}
                            </div>
                        </div>
                        <div className="surface-card">
                            <div className="text-[13px] text-[#a1a1a6]">Ledger entries</div>
                            <div className="mt-2 text-[28px] font-medium font-mono text-[#ededed] tabular-nums leading-none">
                                {stats.ledger_entries}
                            </div>
                        </div>
                    </div>
                )}

                {/* Provision User Form */}
                {showCreate && (
                    <div className="mt-6 surface-card">
                        <h2 className="text-[16px] font-medium text-[#ededed] mb-4">
                            Provision participant account
                        </h2>
                        <form onSubmit={handleCreateUser} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-[12px] text-[#a1a1a6] mb-1.5">Full name</label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    className="input-field"
                                    placeholder="Elena Rostova"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-[12px] text-[#a1a1a6] mb-1.5">Email</label>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    className="input-field"
                                    placeholder="elena@nordica.com"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-[12px] text-[#a1a1a6] mb-1.5">Organization</label>
                                <input
                                    type="text"
                                    value={form.org_name}
                                    onChange={(e) => setForm({ ...form, org_name: e.target.value })}
                                    className="input-field"
                                    placeholder="Nordica Trading GmbH"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-[12px] text-[#a1a1a6] mb-1.5">Temporary password</label>
                                <input
                                    type="password"
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    className="input-field"
                                    placeholder="Minimum 8 characters"
                                    minLength={8}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-[12px] text-[#a1a1a6] mb-1.5">Role</label>
                                <select
                                    value={form.role}
                                    onChange={(e) => setForm({ ...form, role: e.target.value as AdminUser['role'] })}
                                    className="input-field"
                                >
                                    <option value="corporate">Corporate</option>
                                    <option value="bank">Bank</option>
                                    <option value="auditor">Auditor</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div className="flex items-end">
                                <button type="submit" disabled={creating} className="btn-primary w-full">
                                    {creating ? 'Provisioning' : 'Create user'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Section Tabs */}
                <div className="mt-8 flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setTab('users')}
                        className={`filter-tab gap-2 ${tab === 'users' ? 'active' : ''}`}
                    >
                        <Shield size={14} strokeWidth={1.5} />
                        <span>User management</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('audit')}
                        className={`filter-tab gap-2 ${tab === 'audit' ? 'active' : ''}`}
                    >
                        <Activity size={14} strokeWidth={1.5} />
                        <span>Audit trail</span>
                    </button>
                </div>

                {/* User Management Table */}
                {tab === 'users' && (
                    <div className="mt-4 surface-card p-0 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-[rgba(237,237,237,0.08)] text-[12px] font-mono text-[#85858b]">
                                        <th className="py-3.5 px-5 font-normal">ID</th>
                                        <th className="py-3.5 px-5 font-normal">Name</th>
                                        <th className="py-3.5 px-5 font-normal">Email</th>
                                        <th className="py-3.5 px-5 font-normal">Organization</th>
                                        <th className="py-3.5 px-5 font-normal">Role</th>
                                        <th className="py-3.5 px-5 font-normal text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[rgba(237,237,237,0.08)] text-[13px]">
                                    {users.map((u) => {
                                        const isSelf = u.id === user?.id;
                                        return (
                                            <tr key={u.id} className="hover:bg-[#1f1f22] transition-colors duration-150">
                                                <td className="py-3.5 px-5 font-mono text-[#85858b] tabular-nums">
                                                    #{u.id}
                                                </td>
                                                <td className="py-3.5 px-5 font-medium text-[#ededed]">
                                                    {u.name}
                                                </td>
                                                <td className="py-3.5 px-5 font-mono text-[#a1a1a6]">
                                                    {u.email}
                                                </td>
                                                <td className="py-3.5 px-5 text-[#a1a1a6]">
                                                    {u.org_name}
                                                </td>
                                                <td className="py-3.5 px-5">
                                                    <select
                                                        value={u.role}
                                                        disabled={isSelf}
                                                        onChange={(e) =>
                                                            handleRoleChange(u.id, e.target.value as AdminUser['role'])
                                                        }
                                                        className="bg-[#232325] border border-[rgba(237,237,237,0.08)] rounded-[6px] px-2.5 py-1 text-[12px] font-mono text-[#ededed] disabled:opacity-50"
                                                    >
                                                        <option value="corporate">corporate</option>
                                                        <option value="bank">bank</option>
                                                        <option value="auditor">auditor</option>
                                                        <option value="admin">admin</option>
                                                    </select>
                                                </td>
                                                <td className="py-3.5 px-5 text-right">
                                                    <button
                                                        type="button"
                                                        disabled={isSelf}
                                                        onClick={() => handleDeleteUser(u)}
                                                        className="inline-flex items-center gap-1 text-[12px] text-[#85858b] hover:text-[#e5484d] disabled:opacity-30 disabled:pointer-events-none transition-colors duration-150"
                                                        title={isSelf ? 'Cannot delete active admin' : 'Delete user'}
                                                    >
                                                        <Trash2 size={14} strokeWidth={1.5} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Audit Trail Table */}
                {tab === 'audit' && (
                    <div className="mt-4 surface-card p-0 overflow-hidden">
                        {auditLogs.length === 0 ? (
                            <div className="py-12 text-center text-[13px] text-[#85858b]">
                                No administrative audit events recorded yet
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-[rgba(237,237,237,0.08)] text-[12px] font-mono text-[#85858b]">
                                            <th className="py-3.5 px-5 font-normal">Timestamp</th>
                                            <th className="py-3.5 px-5 font-normal">Admin</th>
                                            <th className="py-3.5 px-5 font-normal">Action</th>
                                            <th className="py-3.5 px-5 font-normal">Target</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[rgba(237,237,237,0.08)] text-[13px]">
                                        {auditLogs.map((log) => (
                                            <tr key={log.id} className="hover:bg-[#1f1f22] transition-colors duration-150">
                                                <td className="py-3.5 px-5 font-mono text-[12px] text-[#85858b] tabular-nums whitespace-nowrap">
                                                    {new Date(log.timestamp).toLocaleString()}
                                                </td>
                                                <td className="py-3.5 px-5 font-mono text-[#a1a1a6]">
                                                    {log.admin_email || `#${log.admin_id ?? '-'}`}
                                                </td>
                                                <td className="py-3.5 px-5 text-[#ededed]">
                                                    {log.action}
                                                </td>
                                                <td className="py-3.5 px-5 font-mono text-[12px] text-[#85858b]">
                                                    {log.target_type ? `${log.target_type} #${log.target_id ?? ''}` : '—'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
