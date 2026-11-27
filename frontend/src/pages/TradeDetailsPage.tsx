import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FileText, AlertCircle } from 'lucide-react';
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

interface Document {
    id: number;
    doc_number: string;
    doc_type: string;
    created_at: string;
}

const nextStatuses: { [key: string]: string[] } = {
    pending: ['in_progress', 'disputed'],
    in_progress: ['completed', 'disputed'],
    completed: ['paid', 'disputed'],
    paid: ['disputed'],
    disputed: [],
};

export default function TradeDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const [trade, setTrade] = useState<Trade | null>(null);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [showStatusUpdate, setShowStatusUpdate] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState('');
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchTradeDetails();
        fetchTradeDocuments();
    }, [id]);

    const fetchTradeDetails = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get(`/trades/${id}`);
            setTrade(response.data);
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to load trade details');
        } finally {
            setLoading(false);
        }
    };

    const fetchTradeDocuments = async () => {
        try {
            const response = await apiClient.get(`/trades/${id}/documents`);
            setDocuments(response.data);
        } catch {
            // Leave documents empty if none are linked
        }
    };

    const handleStatusUpdate = async () => {
        if (!selectedStatus) return;

        try {
            setUpdatingStatus(true);
            await apiClient.put(`/trades/${id}/status`, { status: selectedStatus });
            await fetchTradeDetails();
            setShowStatusUpdate(false);
            setSelectedStatus('');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to update status');
        } finally {
            setUpdatingStatus(false);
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

    const getStatusClass = (status: string) => {
        const classes: Record<string, string> = {
            pending: 'status-pending',
            in_progress: 'status-in-progress',
            completed: 'status-completed',
            paid: 'status-completed',
            disputed: 'status-disputed',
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
                    <p className="text-[13px] text-[#a1a1a6]">Loading trade details</p>
                </div>
            </div>
        );
    }

    if (error && !trade) {
        return (
            <div className="min-h-screen bg-[#141415] flex items-center justify-center px-6">
                <div className="surface-card text-center max-w-md w-full">
                    <AlertCircle size={24} strokeWidth={1.5} className="text-[#e5484d] mx-auto mb-3" />
                    <h2 className="text-[18px] font-medium text-[#ededed]">
                        Trade not found
                    </h2>
                    <p className="mt-1 text-[13px] text-[#a1a1a6] mb-6">{error}</p>
                    <button onClick={() => navigate('/trades')} className="btn-secondary">
                        Back to trades
                    </button>
                </div>
            </div>
        );
    }

    if (!trade) return null;

    const allStatuses = ['pending', 'in_progress', 'completed', 'paid', 'disputed'];
    const availableNextStatuses =
        user?.role === 'admin'
            ? allStatuses.filter((s) => s !== trade.status)
            : nextStatuses[trade.status] || [];
    const canUpdateStatus = user?.role !== 'auditor' && availableNextStatuses.length > 0;

    return (
        <div className="min-h-screen bg-[#141415]">
            <div className="max-w-6xl mx-auto px-6 py-8">
                {/* Header */}
                <div className="pb-6 border-b border-[rgba(237,237,237,0.08)]">
                    <button
                        onClick={() => navigate('/trades')}
                        className="inline-flex items-center gap-1.5 text-[13px] text-[#85858b] hover:text-[#ededed] transition-colors duration-150 mb-4"
                    >
                        <ArrowLeft size={14} strokeWidth={1.5} />
                        <span>Back to trades</span>
                    </button>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-[28px] font-medium font-mono text-[#ededed] tabular-nums">
                                Trade #{trade.id}
                            </h1>
                            <p className="mt-1 text-[13px] font-mono text-[#85858b] tabular-nums">
                                Created {formatDate(trade.created_at)}
                            </p>
                        </div>
                        <span className={`status-pill ${getStatusClass(trade.status)}`}>
                            {formatStatusLabel(trade.status)}
                        </span>
                    </div>
                </div>

                {error && (
                    <div className="mt-6 p-3 bg-[rgba(229,72,77,0.12)] border border-[rgba(229,72,77,0.25)] rounded-[8px] text-[13px] text-[#e5484d]">
                        {error}
                    </div>
                )}

                <div className="mt-6 grid gap-6 lg:grid-cols-3">
                    {/* Trade Details */}
                    <div className="surface-card lg:col-span-2">
                        <h2 className="text-[16px] font-medium text-[#ededed] mb-4">
                            Trade details
                        </h2>

                        <dl className="divide-y divide-[rgba(237,237,237,0.08)] text-[14px]">
                            <div className="py-3.5 flex justify-between items-center">
                                <dt className="text-[#a1a1a6]">Amount</dt>
                                <dd className="text-[20px] font-medium font-mono text-[#ededed] tabular-nums">
                                    {formatAmount(trade.amount, trade.currency)}
                                </dd>
                            </div>
                            <div className="py-3.5 flex justify-between items-center">
                                <dt className="text-[#a1a1a6]">Buyer ID</dt>
                                <dd className="font-mono text-[#ededed] tabular-nums">#{trade.buyer_id}</dd>
                            </div>
                            <div className="py-3.5 flex justify-between items-center">
                                <dt className="text-[#a1a1a6]">Seller ID</dt>
                                <dd className="font-mono text-[#ededed] tabular-nums">#{trade.seller_id}</dd>
                            </div>
                            <div className="py-3.5 flex justify-between items-center">
                                <dt className="text-[#a1a1a6]">Currency</dt>
                                <dd className="font-mono text-[#ededed]">{trade.currency}</dd>
                            </div>
                            <div className="py-3.5 flex justify-between items-center">
                                <dt className="text-[#a1a1a6]">Last updated</dt>
                                <dd className="font-mono text-[13px] text-[#a1a1a6] tabular-nums">
                                    {formatDate(trade.updated_at)}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    {/* Status Management */}
                    <div className="surface-card">
                        <h2 className="text-[16px] font-medium text-[#ededed] mb-4">
                            Settlement status
                        </h2>

                        {!canUpdateStatus ? (
                            <p className="text-[13px] text-[#85858b]">
                                {user?.role === 'auditor'
                                    ? 'Auditor accounts have read-only access to trade status.'
                                    : 'No further status transitions are available for this trade.'}
                            </p>
                        ) : !showStatusUpdate ? (
                            <div>
                                <p className="text-[13px] text-[#a1a1a6] mb-4">
                                    Advance or flag this trade on the ledger.
                                </p>
                                <button
                                    onClick={() => setShowStatusUpdate(true)}
                                    className="w-full btn-primary"
                                >
                                    Update status
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <select
                                    value={selectedStatus}
                                    onChange={(e) => setSelectedStatus(e.target.value)}
                                    className="input-field"
                                >
                                    <option value="">Select new status</option>
                                    {availableNextStatuses.map((status) => (
                                        <option key={status} value={status}>
                                            {formatStatusLabel(status)}
                                        </option>
                                    ))}
                                </select>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => {
                                            setShowStatusUpdate(false);
                                            setSelectedStatus('');
                                        }}
                                        className="btn-secondary flex-1"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleStatusUpdate}
                                        disabled={!selectedStatus || updatingStatus}
                                        className="btn-primary flex-1"
                                    >
                                        {updatingStatus ? 'Updating' : 'Confirm'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Linked Documents */}
                    <div className="surface-card lg:col-span-3">
                        <h2 className="text-[16px] font-medium text-[#ededed] mb-4">
                            Linked documents
                        </h2>

                        {documents.length === 0 ? (
                            <div className="text-center py-8 border border-[rgba(237,237,237,0.08)] rounded-[8px] bg-[#0f0f10]">
                                <FileText size={20} strokeWidth={1.5} className="text-[#85858b] mx-auto mb-2" />
                                <p className="text-[13px] text-[#a1a1a6]">No documents linked to this trade</p>
                            </div>
                        ) : (
                            <div className="grid gap-3 md:grid-cols-2">
                                {documents.map((doc) => (
                                    <div
                                        key={doc.id}
                                        onClick={() => navigate(`/documents/${doc.id}`)}
                                        className="p-4 bg-[#0f0f10] border border-[rgba(237,237,237,0.08)] rounded-[8px] hover:border-[rgba(237,237,237,0.16)] transition-colors duration-150 cursor-pointer group flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-3">
                                            <FileText size={16} strokeWidth={1.5} className="text-[#85858b]" />
                                            <div>
                                                <p className="text-[14px] font-medium font-mono text-[#ededed] group-hover:text-[#f59e0b] transition-colors duration-150">
                                                    {doc.doc_number}
                                                </p>
                                                <p className="text-[12px] text-[#85858b]">{doc.doc_type}</p>
                                            </div>
                                        </div>
                                        <ArrowRight size={14} strokeWidth={1.5} className="text-[#85858b] group-hover:text-[#ededed] transition-colors duration-150" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
