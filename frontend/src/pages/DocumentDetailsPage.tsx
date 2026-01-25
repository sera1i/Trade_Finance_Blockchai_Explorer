import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { documentService } from '../services/documentService';
import { ledgerService } from '../services/ledgerService';
import { Document } from '../types/document.types';
import { LedgerEntry } from '../types/ledger.types';

export default function DocumentDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [document, setDocument] = useState<Document | null>(null);
    const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isVerifying, setIsVerifying] = useState(false);
    const [verificationResult, setVerificationResult] = useState<any>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (id) {
            loadDocument();
            loadLedger();
        }
    }, [id]);

    const loadDocument = async () => {
        try {
            const data = await documentService.getDocumentById(Number(id));
            setDocument(data);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to load document');
        } finally {
            setIsLoading(false);
        }
    };

    const loadLedger = async () => {
        try {
            const data = await ledgerService.getDocumentLedger(Number(id));
            setLedgerEntries(data);
        } catch (err: any) {
            console.error('Failed to load ledger:', err);
        }
    };

    const handleVerify = async () => {
        setIsVerifying(true);
        setVerificationResult(null);

        try {
            const result = await documentService.verifyDocument(Number(id));
            setVerificationResult(result);
            // Reload ledger to show new verification entry
            loadLedger();
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Verification failed');
        } finally {
            setIsVerifying(false);
        }
    };

    if (isLoading) {
        return <div className="min-h-screen bg-gray-100 flex items-center justify-center">Loading...</div>;
    }

    if (!document) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-4">Document Not Found</h2>
                    <button
                        onClick={() => navigate('/documents')}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                    >
                        Back to Documents
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <button
                    onClick={() => navigate('/documents')}
                    className="mb-6 text-blue-600 hover:underline"
                >
                    ← Back to Documents
                </button>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        {error}
                    </div>
                )}

                <div className="bg-white shadow rounded-lg p-6 mb-6">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h1 className="text-2xl font-bold mb-2">{document.doc_number}</h1>
                            <span className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded">
                                {document.doc_type}
                            </span>
                        </div>
                        <button
                            onClick={handleVerify}
                            disabled={isVerifying}
                            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:bg-green-300 disabled:cursor-not-allowed"
                        >
                            {isVerifying ? 'Verifying...' : 'Verify Hash'}
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-6">
                        <div>
                            <p className="text-sm text-gray-600">Document ID</p>
                            <p className="font-medium">#{document.id}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Owner ID</p>
                            <p className="font-medium">{document.owner_id}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Issued Date</p>
                            <p className="font-medium">{new Date(document.issued_at).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Upload Date</p>
                            <p className="font-medium">{new Date(document.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className="col-span-2">
                            <p className="text-sm text-gray-600">SHA-256 Hash</p>
                            <p className="font-mono text-sm break-all bg-gray-50 p-2 rounded">{document.hash}</p>
                        </div>
                    </div>

                    {verificationResult && (
                        <div className={`mt-6 p-4 rounded ${verificationResult.is_valid ? 'bg-green-100 border border-green-400' : 'bg-red-100 border border-red-400'}`}>
                            <p className={`font-semibold ${verificationResult.is_valid ? 'text-green-800' : 'text-red-800'}`}>
                                {verificationResult.message}
                            </p>
                            {!verificationResult.is_valid && (
                                <div className="mt-2 text-sm">
                                    <p className="text-red-700">Stored: {verificationResult.stored_hash}</p>
                                    <p className="text-red-700">Current: {verificationResult.current_hash}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="bg-white shadow rounded-lg p-6">
                    <h2 className="text-xl font-bold mb-4">Ledger Timeline</h2>

                    {ledgerEntries.length === 0 ? (
                        <p className="text-gray-600">No ledger entries found</p>
                    ) : (
                        <div className="space-y-4">
                            {ledgerEntries.map((entry, index) => (
                                <div key={entry.id} className="flex gap-4">
                                    <div className="flex flex-col items-center">
                                        <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                                        {index < ledgerEntries.length - 1 && (
                                            <div className="w-0.5 h-full bg-blue-200 min-h-[60px]"></div>
                                        )}
                                    </div>

                                    <div className="flex-1 pb-6">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <span className="font-semibold text-blue-600">{entry.action}</span>
                                                {entry.actor_id && (
                                                    <span className="text-sm text-gray-600 ml-2">by User #{entry.actor_id}</span>
                                                )}
                                            </div>
                                            <span className="text-sm text-gray-500">
                                                {new Date(entry.created_at).toLocaleString()}
                                            </span>
                                        </div>

                                        {entry.metadata && (
                                            <div className="mt-2 text-sm text-gray-700 bg-gray-50 p-2 rounded">
                                                <pre className="whitespace-pre-wrap">{JSON.stringify(entry.metadata, null, 2)}</pre>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
