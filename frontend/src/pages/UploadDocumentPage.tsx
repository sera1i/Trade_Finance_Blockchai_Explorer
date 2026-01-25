import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { documentService } from '../services/documentService';
import { DocumentType } from '../types/document.types';

export default function UploadDocumentPage() {
    const [file, setFile] = useState<File | null>(null);
    const [formData, setFormData] = useState({
        doc_type: 'INVOICE' as DocumentType,
        doc_number: '',
        issued_at: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!file) {
            setError('Please select a file');
            return;
        }

        setError('');
        setIsLoading(true);

        try {
            const uploadData = new FormData();
            uploadData.append('file', file);
            uploadData.append('doc_type', formData.doc_type);
            uploadData.append('doc_number', formData.doc_number);
            uploadData.append('issued_at', new Date(formData.issued_at).toISOString());

            const document = await documentService.uploadDocument(uploadData);
            navigate(`/documents/${document.id}`);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Upload failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Upload Document</h1>

                <div className="bg-white shadow rounded-lg p-6">
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Document Type
                            </label>
                            <select
                                value={formData.doc_type}
                                onChange={(e) => setFormData({ ...formData, doc_type: e.target.value as DocumentType })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            >
                                <option value="LOC">Letter of Credit (LOC)</option>
                                <option value="INVOICE">Invoice</option>
                                <option value="BILL_OF_LADING">Bill of Lading</option>
                                <option value="PO">Purchase Order</option>
                                <option value="COO">Certificate of Origin</option>
                                <option value="INSURANCE_CERT">Insurance Certificate</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Document Number
                            </label>
                            <input
                                type="text"
                                value={formData.doc_number}
                                onChange={(e) => setFormData({ ...formData, doc_number: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                                placeholder="e.g., INV-2024-001"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Issue Date
                            </label>
                            <input
                                type="date"
                                value={formData.issued_at}
                                onChange={(e) => setFormData({ ...formData, issued_at: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                File
                            </label>
                            <input
                                type="file"
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                            {file && (
                                <p className="mt-2 text-sm text-gray-600">
                                    Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
                                </p>
                            )}
                        </div>

                        <div className="flex gap-4">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed"
                            >
                                {isLoading ? 'Uploading...' : 'Upload Document'}
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('/documents')}
                                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
