import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { documentService } from '../services/documentService';
import { Document } from '../types/document.types';
import { useAuth } from '../context/AuthContext';

export default function DocumentsListPage() {
    const { user } = useAuth();
    const [documents, setDocuments] = useState<Document[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadDocuments();
    }, []);

    const loadDocuments = async () => {
        try {
            const data = await documentService.getDocuments();
            setDocuments(data);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to load documents');
        } finally {
            setIsLoading(false);
        }
    };

    const canUpload = user?.role !== 'auditor';

    if (isLoading) {
        return <div className="min-h-screen bg-gray-100 flex items-center justify-center">Loading...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">Documents</h1>
                    {canUpload && (
                        <Link
                            to="/upload"
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                        >
                            Upload Document
                        </Link>
                    )}
                </div>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        {error}
                    </div>
                )}

                {documents.length === 0 ? (
                    <div className="bg-white shadow rounded-lg p-12 text-center">
                        <p className="text-gray-600 mb-4">No documents found</p>
                        {canUpload && (
                            <Link
                                to="/upload"
                                className="inline-block bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
                            >
                                Upload Your First Document
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {documents.map((doc) => (
                            <Link
                                key={doc.id}
                                to={`/documents/${doc.id}`}
                                className="bg-white shadow rounded-lg p-6 hover:shadow-lg transition-shadow"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                        {doc.doc_type}
                                    </span>
                                    <span className="text-sm text-gray-500">
                                        #{doc.id}
                                    </span>
                                </div>

                                <h3 className="font-semibold text-lg mb-2">{doc.doc_number}</h3>

                                <div className="text-sm text-gray-600 space-y-1">
                                    <p>Issued: {new Date(doc.issued_at).toLocaleDateString()}</p>
                                    <p className="font-mono text-xs truncate">Hash: {doc.hash.substring(0, 16)}...</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

