import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ArrowRight, ArrowLeftRight } from 'lucide-react';
import { apiClient } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Trade {
    id: number;
    buyer_id: number;
    seller_id: number;
    amount: string;
    currency: string;
    status: string;
    created_at: string;
    updated_at: string;
}

export default function TradesListPage() {
    const [trades, setTrades] = useState<Trade[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchTrades();
    }, []);

    const fetchTrades = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/trades');
            setTrades(response.data);
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to load trades');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatAmount = (amount: string, currency: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
        }).format(parseFloat(amount));
    };

    const getStatusClass = (status: string) => {
        const classes: Record<string, string> = {
            'pending': 'status-pending',
            'in_progress': 'status-in-progress',
            'completed': 'status-completed',
            'paid': 'status-completed',
            'disputed': 'status-disputed',
        };
        return classes[status] || '';
    };

    const formatStatusLabel = (status: string) => {
        const label = status.replace(/_/g, ' ');
        return label.charAt(0).toUpperCase() + label.slice(1);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#141415] flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="spinner" />
                    <p className="text-[13px] text-[#a1a1a6]">Loading trades</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#141415]">
            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pb-6 border-b border-[rgba(237,237,237,0.08)]">
                    <div>
                        <h1 className="text-[28px] font-medium text-[#ededed]">
                            Trade transactions
                        </h1>
                        <p className="mt-1 text-[13px] font-mono text-[#85858b] tabular-nums">
                            {trades.length} trade{trades.length !== 1 ? 's' : ''}
                        </p>
                    </div>
                    {user?.role !== 'auditor' && (
                        <button
                            onClick={() => navigate('/trades/create')}
                            className="btn-primary"
                        >
                            <Plus size={16} strokeWidth={1.5} />
                            <span>Create trade</span>
                        </button>
                    )}
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mt-6 p-3 bg-[rgba(229,72,77,0.12)] border border-[rgba(229,72,77,0.25)] rounded-[8px] text-[13px] text-[#e5484d]">
                        {error}
                    </div>
                )}

                {/* Trades List */}
                {trades.length === 0 ? (
                    <div className="mt-6 surface-card text-center py-12">
                        <ArrowLeftRight size={24} strokeWidth={1.5} className="text-[#85858b] mx-auto mb-3" />
                        <h2 className="text-[16px] font-medium text-[#ededed]">
                            No trades yet
                        </h2>
                        <p className="mt-1 text-[13px] text-[#a1a1a6] mb-6">
                            Create a trade transaction to start tracking settlement
                        </p>
                        {user?.role !== 'auditor' && (
                            <button
                                onClick={() => navigate('/trades/create')}
                                className="btn-primary"
                            >
                                Create trade
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="mt-6 space-y-3">
                        {trades.map((trade) => (
                            <div
                                key={trade.id}
                                onClick={() => navigate(`/trades/${trade.id}`)}
                                className="surface-card-interactive cursor-pointer group"
                            >
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-3">
                                            <h3 className="text-[16px] font-medium font-mono text-[#ededed] group-hover:text-[#f59e0b] transition-colors duration-150 tabular-nums">
                                                Trade #{trade.id}
                                            </h3>
                                            <span className={`status-pill ${getStatusClass(trade.status)}`}>
                                                {formatStatusLabel(trade.status)}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[13px]">
                                            <div>
                                                <span className="text-[12px] text-[#85858b]">Buyer ID</span>
                                                <p className="mt-0.5 font-mono text-[#ededed] tabular-nums">#{trade.buyer_id}</p>
                                            </div>
                                            <div>
                                                <span className="text-[12px] text-[#85858b]">Seller ID</span>
                                                <p className="mt-0.5 font-mono text-[#ededed] tabular-nums">#{trade.seller_id}</p>
                                            </div>
                                            <div>
                                                <span className="text-[12px] text-[#85858b]">Currency</span>
                                                <p className="mt-0.5 font-mono text-[#ededed]">{trade.currency}</p>
                                            </div>
                                            <div>
                                                <span className="text-[12px] text-[#85858b]">Created</span>
                                                <p className="mt-0.5 font-mono text-[#ededed] tabular-nums">{formatDate(trade.created_at)}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between md:flex-col md:items-end gap-2">
                                        <p className="text-[20px] font-medium font-mono text-[#ededed] tabular-nums">
                                            {formatAmount(trade.amount, trade.currency)}
                                        </p>
                                        <span className="inline-flex items-center gap-1 text-[12px] text-[#85858b] group-hover:text-[#ededed] transition-colors duration-150">
                                            <span>Details</span>
                                            <ArrowRight size={13} strokeWidth={1.5} />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
