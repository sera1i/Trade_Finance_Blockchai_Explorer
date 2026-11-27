import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    FileText,
    Landmark,
    Receipt,
    ClipboardList,
    Award,
    Shield,
    Upload,
    ArrowRight,
    FolderOpen,
} from 'lucide-react';
import { documentService } from '../services/documentService';
import { Document } from '../types/document.types';
import { useAuth } from '../context/AuthContext';

export default function DocumentsListPage() {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('all');
    const { user } = useAuth();

    useEffect(() => {
        loadDocuments();
    }, []);

    const loadDocuments = async () => {
        try {
            setLoading(true);
            const docs = await documentService.getDocuments();
            setDocuments(docs);
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to load documents');
        } finally {
            setLoading(false);
        }
    };

    const filteredDocuments = filter === 'all'
        ? documents
        : documents.filter(doc => doc.doc_type === filter);

    const getDocIcon = (docType: string) => {
        const icons: Record<string, typeof FileText> = {
            'LOC': Landmark,
            'INVOICE': Receipt,
            'BILL_OF_LADING': FileText,
            'PO': ClipboardList,
            'COO': Award,
            'INSURANCE_CERT': Shield,
        };
        const Icon = icons[docType] || FileText;
        return <Icon size={18} strokeWidth={1.5} className="text-[#85858b]" />;
    };

    const formatDocType = (docType: string) => {
        const names: Record<string, string> = {
            'LOC': 'Letter of Credit',
            'INVOICE': 'Commercial Invoice',
            'BILL_OF_LADING': 'Bill of Lading',
            'PO': 'Purchase Order',
            'COO': 'Certificate of Origin',
            'INSURANCE_CERT': 'Insurance Certificate',
        };
        return names[docType] || docType.replace(/_/g, ' ');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#141415] flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="spinner" />
                    <p className="text-[13px] text-[#a1a1a6]">Loading documents</p>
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
                            Trade documents
                        </h1>
                        <p className="mt-1 text-[13px] font-mono text-[#85858b] tabular-nums">
                            {documents.length} document{documents.length !== 1 ? 's' : ''}
                        </p>
                    </div>
                    {user?.role !== 'auditor' && (
                        <Link to="/upload" className="btn-primary">
                            <Upload size={16} strokeWidth={1.5} />
                            <span>Upload document</span>
                        </Link>
                    )}
                </div>

                {/* Filters */}
                <div className="mt-6 flex flex-wrap gap-2">
                    <button
                        onClick={() => setFilter('all')}
                        className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                    >
                        All documents
                    </button>
                    <button
                        onClick={() => setFilter('BILL_OF_LADING')}
                        className={`filter-tab ${filter === 'BILL_OF_LADING' ? 'active' : ''}`}
                    >
                        Bill of Lading
                    </button>
                    <button
                        onClick={() => setFilter('LOC')}
                        className={`filter-tab ${filter === 'LOC' ? 'active' : ''}`}
                    >
                        Letter of Credit
                    </button>
                    <button
                        onClick={() => setFilter('INVOICE')}
                        className={`filter-tab ${filter === 'INVOICE' ? 'active' : ''}`}
                    >
                        Commercial Invoice
                    </button>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mt-6 p-3 bg-[rgba(229,72,77,0.12)] border border-[rgba(229,72,77,0.25)] rounded-[8px] text-[13px] text-[#e5484d]">
                        {error}
                    </div>
                )}

                {/* Documents Grid */}
                {filteredDocuments.length === 0 ? (
                    <div className="mt-6 surface-card text-center py-12">
                        <FolderOpen size={24} strokeWidth={1.5} className="text-[#85858b] mx-auto mb-3" />
                        <h2 className="text-[16px] font-medium text-[#ededed]">
                            No documents found
                        </h2>
                        <p className="mt-1 text-[13px] text-[#a1a1a6] mb-6">
                            {filter === 'all'
                                ? 'Upload a document to record its hash on the ledger'
                                : 'No documents match the selected filter'}
                        </p>
                        {user?.role !== 'auditor' && filter === 'all' && (
                            <Link to="/upload" className="btn-primary">
                                Upload document
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="mt-6 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredDocuments.map((doc) => (
                            <Link
                                key={doc.id}
                                to={`/documents/${doc.id}`}
                                className="surface-card-interactive group no-underline flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between">
                                        {getDocIcon(doc.doc_type)}
                                        <span className="text-[12px] font-mono text-[#85858b] tabular-nums">
                                            {new Date(doc.created_at).toLocaleDateString()}
                                        </span>
                                    </div>

                                    <h3 className="mt-4 text-[16px] font-medium text-[#ededed] group-hover:text-[#f59e0b] transition-colors duration-150">
                                        {doc.doc_number}
                                    </h3>

                                    <p className="mt-1 text-[13px] text-[#a1a1a6]">
                                        {formatDocType(doc.doc_type)}
                                    </p>
                                </div>

                                <div className="mt-6 pt-4 border-t border-[rgba(237,237,237,0.08)] flex items-center justify-between">
                                    <span className="text-[12px] font-mono text-[#85858b]">
                                        {doc.doc_type}
                                    </span>
                                    <ArrowRight
                                        size={14}
                                        strokeWidth={1.5}
                                        className="text-[#85858b] group-hover:text-[#ededed] transition-colors duration-150"
                                    />
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
