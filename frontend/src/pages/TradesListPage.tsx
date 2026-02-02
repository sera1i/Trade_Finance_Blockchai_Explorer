import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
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

const statusColors = {
    pending: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
    in_progress: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    completed: 'bg-green-500/20 text-green-300 border-green-500/30',
    paid: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    disputed: 'bg-red-500/20 text-red-300 border-red-500/30',
};

const statusIcons = {
    pending: '⏳',
    in_progress: '🔄',
    completed: '✅',
    paid: '💰',
    disputed: '⚠️',
};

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
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:8000/api/v1/trades', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTrades(response.data);
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to load trades');
            console.error('Error fetching trades:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatAmount = (amount: string, currency: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
        }).format(parseFloat(amount));
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-400 mx-auto"></div>
                    <p className="mt-4 text-slate-300">Loading trades...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                            Trade Transactions
                        </h1>
                        <p className="text-slate-400 mt-2">
                            Manage and track your trade transactions
                        </p>
                    </div>

                    {user?.role !== 'auditor' && (
                        <button
                            onClick={() => navigate('/trades/create')}
                            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all duration-200 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 flex items-center gap-2"
                        >
                            <span>+</span>
                            Create Trade
                        </button>
                    )}
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300">
                        {error}
                    </div>
                )}

                {/* Trades List */}
                {trades.length === 0 ? (
                    <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-slate-700/50 p-12 text-center">
                        <div className="text-6xl mb-4">📦</div>
                        <h3 className="text-xl font-semibold text-slate-300 mb-2">No Trades Yet</h3>
                        <p className="text-slate-400 mb-6">
                            {user?.role === 'auditor'
                                ? 'No trades have been created yet.'
                                : 'Get started by creating your first trade transaction.'
                            }
                        </p>
                        {user?.role !== 'auditor' && (
                            <button
                                onClick={() => navigate('/trades/create')}
                                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all duration-200"
                            >
                                Create Trade
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {trades.map((trade) => (
                            <div
                                key={trade.id}
                                onClick={() => navigate(`/trades/${trade.id}`)}
                                className="bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-slate-700/50 p-6 hover:border-cyan-500/50 transition-all duration-200 cursor-pointer group"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-4 mb-3">
                                            <h3 className="text-xl font-semibold text-white">
                                                Trade #{trade.id}
                                            </h3>
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium border ${statusColors[trade.status as keyof typeof statusColors]}`}
                                            >
                                                {statusIcons[trade.status as keyof typeof statusIcons]} {trade.status.replace('_', ' ').toUpperCase()}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                            <div>
                                                <p className="text-slate-400 mb-1">Amount</p>
                                                <p className="text-white font-semibold text-lg">
                                                    {formatAmount(trade.amount, trade.currency)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-slate-400 mb-1">Buyer ID</p>
                                                <p className="text-cyan-300">{trade.buyer_id}</p>
                                            </div>
                                            <div>
                                                <p className="text-slate-400 mb-1">Seller ID</p>
                                                <p className="text-cyan-300">{trade.seller_id}</p>
                                            </div>
                                            <div>
                                                <p className="text-slate-400 mb-1">Created</p>
                                                <p className="text-slate-300">{formatDate(trade.created_at)}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="ml-6 text-slate-400 group-hover:text-cyan-400 transition-colors">
                                        →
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
