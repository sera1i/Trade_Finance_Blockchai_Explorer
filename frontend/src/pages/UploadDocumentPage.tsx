import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, FileText, Check, Minus } from 'lucide-react';
import { documentService } from '../services/documentService';
import { DocumentType } from '../types/document.types';
import { VerificationSeal } from '../components/BrandMark';

export default function UploadDocumentPage() {
    const [docType, setDocType] = useState<DocumentType>('BILL_OF_LADING');
    const [docNumber, setDocNumber] = useState('');
    const [issuedAt, setIssuedAt] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const navigate = useNavigate();

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) {
            setFile(droppedFile);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!file) {
            setError('Select a file to upload');
            return;
        }

        if (!docNumber || !issuedAt) {
            setError('Fill in all required fields');
            return;
        }

        try {
            setLoading(true);
            const formData = new FormData();
            formData.append('file', file);
            formData.append('doc_type', docType);
            formData.append('doc_number', docNumber);
            formData.append('issued_at', issuedAt);

            await documentService.uploadDocument(formData);
            setSuccess(true);

            setTimeout(() => {
                navigate('/documents');
            }, 2000);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Upload failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-[#141415] flex items-center justify-center px-6">
                <div className="surface-card text-center max-w-md w-full">
                    <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[rgba(245,158,11,0.12)] text-[#f59e0b] mb-4">
                        <VerificationSeal size={20} />
                    </div>
                    <h2 className="text-[20px] font-medium text-[#ededed]">
                        Document recorded
                    </h2>
                    <p className="mt-2 text-[14px] text-[#a1a1a6]">
                        The document has been encrypted and its SHA-256 hash anchored to the ledger.
                    </p>
                    <p className="mt-4 text-[13px] font-mono text-[#85858b]">
                        Redirecting to documents
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#141415]">
            <div className="max-w-3xl mx-auto px-6 py-8">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => navigate('/documents')}
                        className="inline-flex items-center gap-1.5 text-[13px] text-[#85858b] hover:text-[#ededed] transition-colors duration-150 mb-4"
                    >
                        <ArrowLeft size={14} strokeWidth={1.5} />
                        <span>Back to documents</span>
                    </button>
                    <h1 className="text-[28px] font-medium text-[#ededed]">
                        Upload document
                    </h1>
                    <p className="mt-1 text-[14px] text-[#a1a1a6]">
                        Encrypt and anchor a trade finance document on the ledger
                    </p>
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
                                    Document type
                                </label>
                                <select
                                    value={docType}
                                    onChange={(e) => setDocType(e.target.value as DocumentType)}
                                    className="input-field"
                                    required
                                >
                                    <option value="BILL_OF_LADING">Bill of Lading</option>
                                    <option value="LOC">Letter of Credit</option>
                                    <option value="INVOICE">Commercial Invoice</option>
                                    <option value="PO">Purchase Order</option>
                                    <option value="COO">Certificate of Origin</option>
                                    <option value="INSURANCE_CERT">Insurance Certificate</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-[13px] font-medium text-[#ededed] mb-2">
                                    Issue date
                                </label>
                                <input
                                    type="date"
                                    value={issuedAt}
                                    onChange={(e) => setIssuedAt(e.target.value)}
                                    className="input-field"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[13px] font-medium text-[#ededed] mb-2">
                                Document number
                            </label>
                            <input
                                type="text"
                                value={docNumber}
                                onChange={(e) => setDocNumber(e.target.value)}
                                className="input-field font-mono"
                                placeholder="BL-2026-0842"
                                required
                            />
                            <p className="mt-1.5 text-[12px] text-[#85858b]">
                                Unique reference identifier for this document
                            </p>
                        </div>

                        {/* File Upload */}
                        <div>
                            <label className="block text-[13px] font-medium text-[#ededed] mb-2">
                                Document file
                            </label>
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`border border-dashed rounded-[8px] p-8 text-center transition-colors duration-150 ${
                                    isDragging
                                        ? 'border-[#f59e0b] bg-[rgba(245,158,11,0.06)]'
                                        : 'border-[rgba(237,237,237,0.14)] bg-[#0f0f10] hover:border-[rgba(237,237,237,0.28)]'
                                }`}
                            >
                                {file ? (
                                    <div className="flex flex-col items-center">
                                        <FileText size={20} strokeWidth={1.5} className="text-[#ededed] mb-3" />
                                        <p className="text-[14px] font-medium text-[#ededed]">{file.name}</p>
                                        <p className="mt-1 text-[12px] font-mono text-[#85858b] tabular-nums">
                                            {(file.size / 1024).toFixed(2)} KB
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setFile(null)}
                                            className="mt-4 text-[13px] text-[#e5484d] hover:underline"
                                        >
                                            Remove file
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center">
                                        <Upload size={20} strokeWidth={1.5} className="text-[#85858b] mb-3" />
                                        <p className="text-[14px] text-[#ededed] mb-3">
                                            Drag and drop a file here, or browse
                                        </p>
                                        <label className="btn-secondary btn-sm cursor-pointer">
                                            Browse files
                                            <input
                                                type="file"
                                                onChange={handleFileChange}
                                                className="hidden"
                                                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                            />
                                        </label>
                                        <p className="mt-4 text-[12px] text-[#85858b]">
                                            PDF, DOC, DOCX, JPG, or PNG up to 10 MB
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Info Box */}
                        <div className="p-4 bg-[#0f0f10] border border-[rgba(237,237,237,0.08)] rounded-[8px]">
                            <h4 className="text-[13px] font-medium text-[#ededed] mb-2">Verification process</h4>
                            <ul className="text-[13px] text-[#a1a1a6] space-y-1.5">
                                <li className="flex items-center gap-2">
                                    <Check size={14} strokeWidth={1.5} className="text-[#4cc38a] shrink-0" />
                                    <span>File is encrypted with 256-bit AES before storage</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check size={14} strokeWidth={1.5} className="text-[#4cc38a] shrink-0" />
                                    <span>SHA-256 fingerprint is recorded on the ledger</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check size={14} strokeWidth={1.5} className="text-[#4cc38a] shrink-0" />
                                    <span>Authorized parties can verify integrity at any time</span>
                                </li>
                            </ul>
                        </div>

                        {/* Submit Buttons */}
                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => navigate('/documents')}
                                className="btn-secondary flex-1"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading || !file}
                                className="btn-primary flex-1"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <span className="spinner w-4 h-4 border-[#0f0f10]/30 border-t-[#0f0f10]" />
                                        <span>Uploading</span>
                                    </span>
                                ) : (
                                    <span>Upload document</span>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Guidelines */}
                <div className="mt-6 surface-card">
                    <h3 className="text-[15px] font-medium text-[#ededed] mb-4">
                        Submission guidelines
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-6 text-[13px] text-[#a1a1a6]">
                        <div>
                            <h4 className="text-[#ededed] font-medium mb-2">Recommended</h4>
                            <ul className="space-y-1.5">
                                <li className="flex items-center gap-2">
                                    <Check size={14} strokeWidth={1.5} className="text-[#4cc38a] shrink-0" />
                                    <span>Clear, legible scans of certified originals</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check size={14} strokeWidth={1.5} className="text-[#4cc38a] shrink-0" />
                                    <span>Unique document reference numbers</span>
                                </li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-[#ededed] font-medium mb-2">Avoid</h4>
                            <ul className="space-y-1.5">
                                <li className="flex items-center gap-2">
                                    <Minus size={14} strokeWidth={1.5} className="text-[#85858b] shrink-0" />
                                    <span>Incomplete or cropped pages</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Minus size={14} strokeWidth={1.5} className="text-[#85858b] shrink-0" />
                                    <span>Duplicate document numbers</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
