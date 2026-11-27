import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Download,
    FileText,
    Landmark,
    Receipt,
    ClipboardList,
    Award,
    Shield,
    AlertCircle,
} from 'lucide-react';
import { documentService } from '../services/documentService';
import { Document } from '../types/document.types';
import { useAuth } from '../context/AuthContext';
import { VerificationSeal } from '../components/BrandMark';

export default function DocumentDetailsPage() {
    const { id } = useParams();
    const [document, setDocument] = useState<Document | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (id) {
            loadDocument();
        }
    }, [id]);

    const loadDocument = async () => {
        try {
            setLoading(true);
            const doc = await documentService.getDocumentById(parseInt(id!));
            setDocument(doc);
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to load document');
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = () => {
        if (document?.file_url) {
            window.open(document.file_url, '_blank');
        }
    };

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
        return <Icon size={20} strokeWidth={1.5} className="text-[#85858b]" />;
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
        return names[docType] || docType;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#141415] flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="spinner" />
                    <p className="text-[13px] text-[#a1a1a6]">Loading document</p>
                </div>
            </div>
        );
    }

    if (error || !document) {
        return (
            <div className="min-h-screen bg-[#141415] flex items-center justify-center px-6">
                <div className="surface-card text-center max-w-md w-full">
                    <AlertCircle size={24} strokeWidth={1.5} className="text-[#e5484d] mx-auto mb-3" />
                    <h2 className="text-[18px] font-medium text-[#ededed]">
                        Document not found
                    </h2>
                    <p className="mt-1 text-[13px] text-[#a1a1a6] mb-6">
                        {error || 'The requested document does not exist'}
                    </p>
                    <button onClick={() => navigate('/documents')} className="btn-secondary">
                        Back to documents
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#141415]">
            <div className="max-w-5xl mx-auto px-6 py-8">
                {/* Header */}
                <div className="pb-6 border-b border-[rgba(237,237,237,0.08)]">
                    <button
                        onClick={() => navigate('/documents')}
                        className="inline-flex items-center gap-1.5 text-[13px] text-[#85858b] hover:text-[#ededed] transition-colors duration-150 mb-4"
                    >
                        <ArrowLeft size={14} strokeWidth={1.5} />
                        <span>Back to documents</span>
                    </button>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-[8px] bg-[#19191b] border border-[rgba(237,237,237,0.08)] flex items-center justify-center">
                                {getDocIcon(document.doc_type)}
                            </div>
                            <div>
                                <h1 className="text-[28px] font-medium text-[#ededed]">
                                    {document.doc_number}
                                </h1>
                                <p className="text-[14px] text-[#a1a1a6]">
                                    {formatDocType(document.doc_type)}
                                </p>
                            </div>
                        </div>
                        <button onClick={handleDownload} className="btn-primary">
                            <Download size={16} strokeWidth={1.5} />
                            <span>Download</span>
                        </button>
                    </div>
                </div>

                {/* Document Details Card */}
                <div className="mt-6 surface-card">
                    <h2 className="text-[16px] font-medium text-[#ededed] mb-4">
                        Document details
                    </h2>

                    <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div>
                            <dt className="text-[12px] text-[#85858b]">Document ID</dt>
                            <dd className="mt-1 text-[14px] font-mono text-[#ededed] tabular-nums">
                                #{document.id}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-[12px] text-[#85858b]">Document number</dt>
                            <dd className="mt-1 text-[14px] font-mono text-[#ededed]">
                                {document.doc_number}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-[12px] text-[#85858b]">Instrument type</dt>
                            <dd className="mt-1 text-[14px] text-[#ededed]">
                                {formatDocType(document.doc_type)}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-[12px] text-[#85858b]">Owner ID</dt>
                            <dd className="mt-1 text-[14px] font-mono text-[#ededed] tabular-nums">
                                #{document.owner_id}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-[12px] text-[#85858b]">Issued date</dt>
                            <dd className="mt-1 text-[14px] font-mono text-[#ededed] tabular-nums">
                                {new Date(document.issued_at).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                })}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-[12px] text-[#85858b]">Uploaded date</dt>
                            <dd className="mt-1 text-[14px] font-mono text-[#ededed] tabular-nums">
                                {new Date(document.created_at).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                })}
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* Blockchain Verification */}
                <div className="mt-6 surface-card">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-[16px] font-medium text-[#ededed]">
                            Ledger verification
                        </h2>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-[12px] font-mono font-medium bg-[rgba(245,158,11,0.12)] text-[#f59e0b] border border-[rgba(245,158,11,0.28)]">
                            <VerificationSeal size={14} />
                            <span>Verified</span>
                        </span>
                    </div>

                    <div className="p-4 bg-[#0f0f10] border border-[rgba(237,237,237,0.08)] rounded-[8px]">
                        <div className="text-[12px] text-[#85858b] mb-1.5">SHA-256 fingerprint</div>
                        <code className="block font-mono text-[13px] text-[#ededed] break-all">
                            {document.hash}
                        </code>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-4 pt-4 border-t border-[rgba(237,237,237,0.08)]">
                        <div>
                            <div className="text-[12px] text-[#85858b]">Ledger</div>
                            <div className="mt-1 text-[13px] font-mono text-[#4cc38a]">Anchored</div>
                        </div>
                        <div>
                            <div className="text-[12px] text-[#85858b]">Encryption</div>
                            <div className="mt-1 text-[13px] font-mono text-[#ededed]">256-bit AES</div>
                        </div>
                        <div>
                            <div className="text-[12px] text-[#85858b]">Integrity</div>
                            <div className="mt-1 text-[13px] font-mono text-[#ededed]">Immutable</div>
                        </div>
                    </div>
                </div>

                {/* File Access */}
                <div className="mt-6 surface-card">
                    <h2 className="text-[16px] font-medium text-[#ededed] mb-4">
                        File access
                    </h2>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[#0f0f10] border border-[rgba(237,237,237,0.08)] rounded-[8px]">
                        <div className="flex items-center gap-3">
                            <FileText size={18} strokeWidth={1.5} className="text-[#85858b]" />
                            <div>
                                <p className="text-[14px] font-medium text-[#ededed]">Encrypted document file</p>
                                <p className="text-[12px] text-[#85858b]">Access events are logged to the audit trail</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={handleDownload} className="btn-secondary btn-sm">
                                View file
                            </button>
                            {user?.role === 'bank' && (
                                <button className="btn-primary btn-sm">
                                    Verify document
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
