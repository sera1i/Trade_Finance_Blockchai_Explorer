import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { apiClient } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CreateTradePage() {
    const [buyerId, setBuyerId] = useState('');
    const [sellerId, setSellerId] = useState('');
    const [amount, setAmount] = useState('');
    const [currency, setCurrency] = useState('USD');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!buyerId || !sellerId || !amount) {
            setError('All fields are required');
            return;
        }

        if (parseFloat(amount) <= 0) {
            setError('Amount must be greater than 0');
            return;
        }

        if (buyerId === sellerId) {
            setError('Buyer and seller must be different users');
            return;
        }

        if (user?.role !== 'admin') {
            const currentUserId = user?.id?.toString();
            if (buyerId !== currentUserId && sellerId !== currentUserId) {
                setError(`You must be either the buyer or seller. Your user ID is #${currentUserId}.`);
                return;
            }
        }

        try {
            setLoading(true);
            const response = await apiClient.post('/trades', {
                buyer_id: parseInt(buyerId),
                seller_id: parseInt(sellerId),
                amount: parseFloat(amount),
                currency: currency
            });

            navigate(`/trades/${response.data.id}`);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to create trade');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#141415]">
            <div className="max-w-3xl mx-auto px-6 py-8">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => navigate('/trades')}
                        className="inline-flex items-center gap-1.5 text-[13px] text-[#85858b] hover:text-[#ededed] transition-colors duration-150 mb-4"
                    >
                        <ArrowLeft size={14} strokeWidth={1.5} />
                        <span>Back to trades</span>
                    </button>
                    <h1 className="text-[28px] font-medium text-[#ededed]">
                        Create trade
                    </h1>
                    <p className="mt-1 text-[14px] text-[#a1a1a6]">
                        Initiate a trade transaction between two counterparties
                    </p>
                </div>

                {/* Current User Info */}
                <div className="surface-card mb-6">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h2 className="text-[14px] font-medium text-[#ededed]">Participant identity</h2>
                            <p className="mt-1 text-[13px] text-[#a1a1a6]">
                                Signed in as <span className="text-[#ededed]">{user?.name}</span>
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-[12px] text-[#85858b]">Your user ID</p>
                            <p className="mt-0.5 text-[24px] font-medium font-mono text-[#f59e0b] tabular-nums leading-none">
                                #{user?.id}
                            </p>
                        </div>
                    </div>
                    {user?.role !== 'admin' && (
                        <p className="mt-4 pt-4 border-t border-[rgba(237,237,237,0.08)] text-[12px] text-[#a1a1a6]">
                            You must be either the buyer or seller in this trade. Enter{' '}
                            <span className="font-mono text-[#ededed]">#{user?.id}</span> as Buyer ID or Seller ID.
                        </p>
                    )}
                </div>

                {/* Form Card */}
                <div className="surface-card">
                    {error && (
                        <div className="mb-6 p-3 bg-[rgba(229,72,77,0.12)] border border-[rgba(229,72,77,0.25)] rounded-[8px] text-[13px] text-[#e5484d]">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[13px] font-medium text-[#ededed] mb-2">
                                    Buyer user ID
                                </label>
                                <input
                                    type="number"
                                    value={buyerId}
                                    onChange={(e) => setBuyerId(e.target.value)}
                                    className="input-field font-mono"
                                    placeholder={user?.role !== 'admin' ? `${user?.id} or partner ID` : 'Buyer user ID'}
                                    required
                                    min="1"
                                />
                            </div>

                            <div>
                                <label className="block text-[13px] font-medium text-[#ededed] mb-2">
                                    Seller user ID
                                </label>
                                <input
                                    type="number"
                                    value={sellerId}
                                    onChange={(e) => setSellerId(e.target.value)}
                                    className="input-field font-mono"
                                    placeholder={user?.role !== 'admin' ? `${user?.id} or partner ID` : 'Seller user ID'}
                                    required
                                    min="1"
                                />
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[13px] font-medium text-[#ededed] mb-2">
                                    Amount
                                </label>
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="input-field font-mono"
                                    placeholder="1000.00"
                                    required
                                    min="0.01"
                                    step="0.01"
                                />
                            </div>

                            <div>
                                <label className="block text-[13px] font-medium text-[#ededed] mb-2">
                                    Currency
                                </label>
                                <select
                                    value={currency}
                                    onChange={(e) => setCurrency(e.target.value)}
                                    className="input-field"
                                >
                                    <option value="USD">USD — US Dollar</option>
                                    <option value="EUR">EUR — Euro</option>
                                    <option value="GBP">GBP — British Pound</option>
                                    <option value="JPY">JPY — Japanese Yen</option>
                                    <option value="CNY">CNY — Chinese Yuan</option>
                                    <option value="INR">INR — Indian Rupee</option>
                                </select>
                            </div>
                        </div>

                        <div className="p-4 bg-[#0f0f10] border border-[rgba(237,237,237,0.08)] rounded-[8px]">
                            <h4 className="text-[13px] font-medium text-[#ededed] mb-2">Ledger behavior</h4>
                            <ul className="text-[13px] text-[#a1a1a6] space-y-1.5">
                                <li className="flex items-center gap-2">
                                    <Check size={14} strokeWidth={1.5} className="text-[#4cc38a] shrink-0" />
                                    <span>Trade is initialized in Pending status</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check size={14} strokeWidth={1.5} className="text-[#4cc38a] shrink-0" />
                                    <span>Ledger entry is recorded automatically</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check size={14} strokeWidth={1.5} className="text-[#4cc38a] shrink-0" />
                                    <span>Parties and amount cannot be altered after creation</span>
                                </li>
                            </ul>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => navigate('/trades')}
                                className="btn-secondary flex-1"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary flex-1"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <span className="spinner w-4 h-4 border-[#0f0f10]/30 border-t-[#0f0f10]" />
                                        <span>Creating</span>
                                    </span>
                                ) : (
                                    <span>Create trade</span>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
