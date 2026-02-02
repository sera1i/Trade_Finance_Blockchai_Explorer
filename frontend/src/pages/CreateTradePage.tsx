import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function CreateTradePage() {
    const [buyerId, setBuyerId] = useState('');
    const [sellerId, setSellerId] = useState('');
    const [amount, setAmount] = useState('');
    const [currency, setCurrency] = useState('USD');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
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

        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.post(
                'http://localhost:8000/api/v1/trades',
                {
                    buyer_id: parseInt(buyerId),
                    seller_id: parseInt(sellerId),
                    amount: parseFloat(amount),
                    currency: currency
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            // Success - navigate to trade details
            navigate(`/trades/${response.data.id}`);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to create trade');
            console.error('Error creating trade:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => navigate('/trades')}
                        className="text-cyan-400 hover:text-cyan-300 mb-4 flex items-center gap-2 transition-colors"
                    >
                        ← Back to Trades
                    </button>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                        Create New Trade
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Create a new trade transaction between buyer and seller
                    </p>
                </div>

                {/* Form */}
                <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-slate-700/50 p-8">
                    {error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Buyer ID */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Buyer ID
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={buyerId}
                                onChange={(e) => setBuyerId(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                                placeholder="Enter buyer user ID"
                                required
                            />
                            <p className="mt-2 text-sm text-slate-400">
                                User ID of the buyer (must be Corporate or Bank)
                            </p>
                        </div>

                        {/* Seller ID */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Seller ID
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={sellerId}
                                onChange={(e) => setSellerId(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                                placeholder="Enter seller user ID"
                                required
                            />
                            <p className="mt-2 text-sm text-slate-400">
                                User ID of the seller (must be Corporate or Bank)
                            </p>
                        </div>

                        {/* Amount */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Amount
                            </label>
                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                                placeholder="Enter trade amount"
                                required
                            />
                            <p className="mt-2 text-sm text-slate-400">
                                Trade amount (must be greater than 0)
                            </p>
                        </div>

                        {/* Currency */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Currency
                            </label>
                            <select
                                value={currency}
                                onChange={(e) => setCurrency(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                            >
                                <option value="USD">USD - US Dollar</option>
                                <option value="EUR">EUR - Euro</option>
                                <option value="GBP">GBP - British Pound</option>
                                <option value="JPY">JPY - Japanese Yen</option>
                                <option value="CNY">CNY - Chinese Yuan</option>
                                <option value="INR">INR - Indian Rupee</option>
                            </select>
                        </div>

                        {/* Info Box */}
                        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                            <div className="flex gap-3">
                                <span className="text-2xl">ℹ️</span>
                                <div className="text-sm text-blue-300">
                                    <p className="font-semibold mb-2">Trade Creation Rules:</p>
                                    <ul className="space-y-1 text-blue-200">
                                        <li>• You must be either the buyer or seller (unless admin)</li>
                                        <li>• Buyer and seller must be different users</li>
                                        <li>• Both parties must be Corporate or Bank users</li>
                                        <li>• Trade will start in PENDING status</li>
                                        <li>• A ledger entry will be created automatically</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-4">
                            <button
                                type="button"
                                onClick={() => navigate('/trades')}
                                className="flex-1 px-6 py-3 bg-slate-700 text-white rounded-xl font-semibold hover:bg-slate-600 transition-all duration-200"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all duration-200 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                                        Creating...
                                    </span>
                                ) : (
                                    'Create Trade'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
