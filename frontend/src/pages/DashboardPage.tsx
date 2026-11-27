import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    FolderOpen,
    Upload,
    ArrowLeftRight,
    Plus,
    Check,
    Minus,
    ArrowRight,
    Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { documentService } from '../services/documentService';
import { apiClient } from '../services/api';

interface TradeSummary {
    id: number;
    status: string;
}

export default function DashboardPage() {
    const { user } = useAuth();
    const [docCount, setDocCount] = useState<number>(0);
    const [tradeCount, setTradeCount] = useState<number>(0);
    const [pendingTrades, setPendingTrades] = useState<number>(0);
    const [inProgressTrades, setInProgressTrades] = useState<number>(0);
    const [completedTrades, setCompletedTrades] = useState<number>(0);
    const [loadingStats, setLoadingStats] = useState(true);

    useEffect(() => {
        if (!user) return;
        const loadStats = async () => {
            try {
                const [docs, tradesRes] = await Promise.all([
                    documentService.getDocuments().catch(() => []),
                    apiClient.get<TradeSummary[]>('/trades').catch(() => ({ data: [] as TradeSummary[] })),
                ]);
                const trades = tradesRes.data;
                setDocCount(docs.length);
                setTradeCount(trades.length);
                setPendingTrades(trades.filter((t) => t.status === 'pending').length);
                setInProgressTrades(trades.filter((t) => t.status === 'in_progress').length);
                setCompletedTrades(trades.filter((t) => t.status === 'completed' || t.status === 'paid').length);
            } finally {
                setLoadingStats(false);
            }
        };
        loadStats();
    }, [user]);

    if (!user) {
        return null;
    }

    const roleLabel = user.role.charAt(0).toUpperCase() + user.role.slice(1);
    const currentMonth = new Date().toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
    });

    const permissions: Record<string, { allowed: boolean; text: string }[]> = {
        corporate: [
            { allowed: true, text: 'Upload and manage trade documents' },
            { allowed: true, text: 'Create and participate in trade transactions' },
            { allowed: true, text: 'View document history and verification status' },
        ],
        bank: [
            { allowed: true, text: 'Access all trade documents' },
            { allowed: true, text: 'Create and manage trade transactions' },
            { allowed: true, text: 'Verify and approve documents' },
            { allowed: true, text: 'Issue letters of credit' },
        ],
        auditor: [
            { allowed: true, text: 'Read-only access to all documents' },
            { allowed: true, text: 'View complete blockchain audit trails' },
            { allowed: true, text: 'Monitor trade compliance' },
            { allowed: false, text: 'Cannot create or modify documents' },
        ],
        admin: [
            { allowed: true, text: 'Full system access' },
            { allowed: true, text: 'User management' },
            { allowed: true, text: 'System configuration' },
            { allowed: true, text: 'Complete audit trail access' },
        ],
    };

    const rolePermissions = permissions[user.role] || [];

    return (
        <div className="min-h-screen bg-[#141415]">
            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[rgba(237,237,237,0.08)]">
                    <div>
                        <p className="text-[12px] font-mono text-[#85858b]">{currentMonth}</p>
                        <h1 className="mt-1 text-[28px] font-medium text-[#ededed]">
                            Overview
                        </h1>
                    </div>
                    <div className="text-[13px] text-[#a1a1a6]">
                        Signed in as <span className="text-[#ededed] font-medium">{user.name}</span> · {roleLabel}
                    </div>
                </div>

                {/* Stats Grid — Live Ledger Counts */}
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="surface-card">
                        <div className="text-[13px] text-[#a1a1a6]">Total documents</div>
                        <div className="mt-2 text-[32px] font-medium font-mono text-[#ededed] tabular-nums leading-none">
                            {loadingStats ? '—' : docCount}
                        </div>
                        <div className="mt-3 text-[12px] text-[#85858b]">SHA-256 anchored</div>
                    </div>

                    <div className="surface-card">
                        <div className="flex items-center gap-2 text-[13px] text-[#a1a1a6]">
                            <span className="w-2 h-2 rounded-full bg-[#f59e0b]" aria-hidden="true" />
                            <span>Settled trades</span>
                        </div>
                        <div className="mt-2 text-[32px] font-medium font-mono text-[#ededed] tabular-nums leading-none">
                            {loadingStats ? '—' : completedTrades}
                        </div>
                        <div className="mt-3 text-[12px] text-[#85858b]">Completed or paid</div>
                    </div>

                    <div className="surface-card">
                        <div className="text-[13px] text-[#a1a1a6]">Pending</div>
                        <div className="mt-2 text-[32px] font-medium font-mono text-[#ededed] tabular-nums leading-none">
                            {loadingStats ? '—' : pendingTrades}
                        </div>
                        <div className="mt-3 text-[12px] text-[#85858b]">Awaiting review</div>
                    </div>

                    <div className="surface-card">
                        <div className="text-[13px] text-[#a1a1a6]">Total trades</div>
                        <div className="mt-2 text-[32px] font-medium font-mono text-[#ededed] tabular-nums leading-none">
                            {loadingStats ? '—' : tradeCount}
                        </div>
                        <div className="mt-3 text-[12px] text-[#85858b]">
                            {loadingStats ? 'Loading' : `${inProgressTrades} in progress`}
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="mt-10">
                    <h2 className="text-[16px] font-medium text-[#ededed] mb-4">Quick actions</h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Link to="/documents" className="surface-card-interactive group no-underline">
                            <div className="flex items-center justify-between">
                                <FolderOpen size={18} strokeWidth={1.5} className="text-[#85858b] group-hover:text-[#ededed] transition-colors duration-150" />
                                <ArrowRight size={14} strokeWidth={1.5} className="text-[#85858b] opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
                            </div>
                            <h3 className="mt-4 text-[15px] font-medium text-[#ededed]">
                                View documents
                            </h3>
                            <p className="mt-1 text-[13px] text-[#a1a1a6]">
                                Browse and inspect trade documents
                            </p>
                        </Link>

                        {user.role !== 'auditor' && (
                            <Link to="/upload" className="surface-card-interactive group no-underline">
                                <div className="flex items-center justify-between">
                                    <Upload size={18} strokeWidth={1.5} className="text-[#85858b] group-hover:text-[#ededed] transition-colors duration-150" />
                                    <ArrowRight size={14} strokeWidth={1.5} className="text-[#85858b] opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
                                </div>
                                <h3 className="mt-4 text-[15px] font-medium text-[#ededed]">
                                    Upload document
                                </h3>
                                <p className="mt-1 text-[13px] text-[#a1a1a6]">
                                    Anchor a new document hash
                                </p>
                            </Link>
                        )}

                        <Link to="/trades" className="surface-card-interactive group no-underline">
                            <div className="flex items-center justify-between">
                                <ArrowLeftRight size={18} strokeWidth={1.5} className="text-[#85858b] group-hover:text-[#ededed] transition-colors duration-150" />
                                <ArrowRight size={14} strokeWidth={1.5} className="text-[#85858b] opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
                            </div>
                            <h3 className="mt-4 text-[15px] font-medium text-[#ededed]">
                                Trade transactions
                            </h3>
                            <p className="mt-1 text-[13px] text-[#a1a1a6]">
                                Review and update active trades
                            </p>
                        </Link>

                        {user.role !== 'auditor' && (
                            <Link to="/trades/create" className="surface-card-interactive group no-underline">
                                <div className="flex items-center justify-between">
                                    <Plus size={18} strokeWidth={1.5} className="text-[#85858b] group-hover:text-[#ededed] transition-colors duration-150" />
                                    <ArrowRight size={14} strokeWidth={1.5} className="text-[#85858b] opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
                                </div>
                                <h3 className="mt-4 text-[15px] font-medium text-[#ededed]">
                                    Create trade
                                </h3>
                                <p className="mt-1 text-[13px] text-[#a1a1a6]">
                                    Initiate a new trade transaction
                                </p>
                            </Link>
                        )}

                        {user.role === 'admin' && (
                            <Link to="/admin" className="surface-card-interactive group no-underline">
                                <div className="flex items-center justify-between">
                                    <Shield size={18} strokeWidth={1.5} className="text-[#f59e0b]" />
                                    <ArrowRight size={14} strokeWidth={1.5} className="text-[#85858b] opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
                                </div>
                                <h3 className="mt-4 text-[15px] font-medium text-[#ededed]">
                                    Admin panel
                                </h3>
                                <p className="mt-1 text-[13px] text-[#a1a1a6]">
                                    Manage users, roles, and audit logs
                                </p>
                            </Link>
                        )}
                    </div>
                </div>

                {/* Role Permissions & Ledger Status */}
                <div className="mt-10 grid lg:grid-cols-3 gap-6">
                    <div className="surface-card lg:col-span-2">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-[16px] font-medium text-[#ededed]">
                                Access permissions
                            </h2>
                            <span className="text-[12px] font-mono text-[#85858b] px-2 py-0.5 rounded bg-[#232325] border border-[rgba(237,237,237,0.08)]">
                                {roleLabel}
                            </span>
                        </div>
                        <ul className="divide-y divide-[rgba(237,237,237,0.08)]">
                            {rolePermissions.map((item, idx) => (
                                <li key={idx} className="py-3 flex items-center gap-3 text-[14px]">
                                    {item.allowed ? (
                                        <Check size={16} strokeWidth={1.5} className="text-[#4cc38a] shrink-0" />
                                    ) : (
                                        <Minus size={16} strokeWidth={1.5} className="text-[#85858b] shrink-0" />
                                    )}
                                    <span className={item.allowed ? 'text-[#ededed]' : 'text-[#85858b]'}>
                                        {item.text}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="surface-card">
                        <h2 className="text-[16px] font-medium text-[#ededed] mb-4">
                            Ledger status
                        </h2>
                        <dl className="divide-y divide-[rgba(237,237,237,0.08)] text-[13px]">
                            <div className="py-3 flex items-center justify-between">
                                <dt className="text-[#a1a1a6]">Blockchain</dt>
                                <dd className="flex items-center gap-2 font-mono text-[#ededed]">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                                    <span>Connected</span>
                                </dd>
                            </div>
                            <div className="py-3 flex items-center justify-between">
                                <dt className="text-[#a1a1a6]">Encryption</dt>
                                <dd className="font-mono text-[#ededed]">256-bit AES</dd>
                            </div>
                            <div className="py-3 flex items-center justify-between">
                                <dt className="text-[#a1a1a6]">Integrity</dt>
                                <dd className="font-mono text-[#ededed]">SHA-256</dd>
                            </div>
                            <div className="py-3 flex items-center justify-between">
                                <dt className="text-[#a1a1a6]">System</dt>
                                <dd className="font-mono text-[#4cc38a]">Operational</dd>
                            </div>
                        </dl>
                    </div>
                </div>
            </div>
        </div>
    );
}
