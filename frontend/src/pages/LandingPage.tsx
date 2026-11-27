import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, RefreshCw, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandMark, VerificationSeal } from '../components/BrandMark';
import { Ledger3DCanvas } from '../components/Ledger3DCanvas';
import { Tilt3DCard } from '../components/Tilt3DCard';

const VALID_HASH = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
const TAMPERED_HASH = '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08';
const HEX_CHARS = '0123456789abcdef';

const STAGES = [
    {
        num: '01',
        title: 'Anchor at origin',
        body: 'Documents are encrypted with 256-bit AES and fingerprinted with SHA-256 before leaving the exporter.',
    },
    {
        num: '02',
        title: 'Verify in transit',
        body: 'Banks and carriers validate authenticity against the ledger hash without exposing raw commercial files.',
    },
    {
        num: '03',
        title: 'Settle with proof',
        body: 'Importers and auditors confirm an unbroken chain of custody from port departure to final release.',
    },
];

const INSTRUMENTS = [
    { code: 'BL', name: 'Bill of Lading', ref: 'BL-2026-0842' },
    { code: 'LOC', name: 'Letter of Credit', ref: 'LOC-2026-4410' },
    { code: 'INV', name: 'Commercial Invoice', ref: 'INV-2026-1198' },
    { code: 'PL', name: 'Packing List', ref: 'PL-2026-0842' },
    { code: 'COO', name: 'Certificate of Origin', ref: 'COO-NL-9034' },
    { code: 'INS', name: 'Insurance Certificate', ref: 'INS-2026-7721' },
];

const ROLES = [
    {
        name: 'Corporate',
        desc: 'Upload shipping instruments, initiate trades, and share verifiable proof with counterparties.',
    },
    {
        name: 'Bank',
        desc: 'Inspect document hashes, approve compliant sets, and release Letters of Credit.',
    },
    {
        name: 'Auditor',
        desc: 'Read-only access to every timestamp, block height, and status transition.',
    },
    {
        name: 'Admin',
        desc: 'Provision participant identities and enforce role boundaries across the ledger.',
    },
];

export default function LandingPage() {
    const { user } = useAuth();
    const [scrollY, setScrollY] = useState(0);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [displayHash, setDisplayHash] = useState(VALID_HASH);
    const [isTampered, setIsTampered] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const hashIntervalRef = useRef<number | null>(null);

    useEffect(() => {
        const elements = document.querySelectorAll('[data-reveal]');
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
        );

        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const onScroll = () => {
            const y = window.scrollY;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            setScrollY(y);
            setScrollProgress(max > 0 ? Math.min(1, y / max) : 0);
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const scrambleHash = (target: string, tampered: boolean) => {
        if (hashIntervalRef.current) window.clearInterval(hashIntervalRef.current);
        setIsTampered(tampered);
        setIsVerifying(true);
        let i = 0;

        hashIntervalRef.current = window.setInterval(() => {
            setDisplayHash(
                target
                    .split('')
                    .map((ch, idx) => (idx < i ? ch : HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)]))
                    .join('')
            );
            i += 3;
            if (i > target.length) {
                if (hashIntervalRef.current) window.clearInterval(hashIntervalRef.current);
                setDisplayHash(target);
                setIsVerifying(false);
            }
        }, 18);
    };

    useEffect(() => {
        scrambleHash(VALID_HASH, false);
        return () => {
            if (hashIntervalRef.current) window.clearInterval(hashIntervalRef.current);
        };
    }, []);

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    // Minimal scroll-driven 3D perspective for the hero slab: starts slightly tilted (10deg) and flattens as user scrolls
    const slabRotateX = Math.max(0, 10 - scrollY * 0.035);
    const slabTranslateY = Math.max(-20, -scrollY * 0.05);

    return (
        <div className="min-h-screen bg-[#141415] text-[#ededed] overflow-x-hidden">
            {/* Minimal Scroll Progress Line */}
            <div
                className="fixed top-0 left-0 right-0 h-[1.5px] bg-[#f59e0b] origin-left z-[60] pointer-events-none"
                style={{ transform: `scaleX(${scrollProgress})` }}
                aria-hidden="true"
            />

            {/* Minimal Header */}
            <header className="border-b border-[rgba(237,237,237,0.08)] bg-[#141415]/80 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2.5 text-[#ededed] no-underline">
                        <BrandMark size={26} />
                        <span className="text-[15px] font-medium tracking-tight">TradeFin</span>
                    </Link>

                    <div className="flex items-center gap-5">
                        <Link
                            to="/login"
                            className="text-[13px] font-medium text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150"
                        >
                            Sign in
                        </Link>
                        <Link to="/register" className="btn-primary btn-sm">
                            Create account
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero — Minimal 3D Stage */}
            <section className="relative overflow-hidden border-b border-[rgba(237,237,237,0.08)]">
                <div className="opacity-70">
                    <Ledger3DCanvas />
                </div>

                <div className="relative z-10 max-w-6xl mx-auto px-6 pt-24 pb-24 lg:pt-32 lg:pb-32">
                    <div className="max-w-2xl fade-rise">
                        <p className="text-[12px] font-mono text-[#f59e0b] mb-5">
                            Immutable trade ledger
                        </p>
                        <h1 className="text-[40px] sm:text-[56px] lg:text-[64px] font-medium leading-[1.03] tracking-[-0.03em] text-[#ededed]">
                            Trade finance, cryptographically sealed.
                        </h1>
                        <p className="mt-6 text-[18px] leading-[28px] text-[#a1a1a6] max-w-xl">
                            SHA-256 verification and encrypted custody for bills of lading, letters of credit, and commercial invoices.
                        </p>

                        <div className="mt-9 flex flex-wrap items-center gap-4">
                            <Link to="/register" className="btn-primary btn-lg">
                                <VerificationSeal size={16} />
                                <span>Create account</span>
                            </Link>
                            <Link to="/login" className="btn-secondary btn-lg">
                                <span>Sign in</span>
                                <ArrowRight size={15} strokeWidth={1.5} />
                            </Link>
                        </div>
                    </div>

                    {/* Scroll-Driven 3D Artifact Slab */}
                    <div
                        className="mt-16 lg:mt-20 fade-rise"
                        style={{
                            animationDelay: '100ms',
                            transform: `perspective(1400px) rotateX(${slabRotateX.toFixed(2)}deg) translateY(${slabTranslateY.toFixed(1)}px)`,
                            transformStyle: 'preserve-3d',
                            transition: 'transform 100ms linear',
                        }}
                    >
                        <Tilt3DCard
                            maxTilt={4}
                            glowColor={isTampered ? 'rgba(229, 72, 77, 0.14)' : 'rgba(245, 158, 11, 0.12)'}
                            className="bg-[#19191b]/90 backdrop-blur-md border border-[rgba(237,237,237,0.1)] rounded-[16px] p-6 sm:p-8"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[rgba(237,237,237,0.08)]">
                                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                                    <div>
                                        <span className="text-[11px] font-mono text-[#85858b] block">Document</span>
                                        <span className="text-[15px] font-mono font-medium text-[#ededed]">BL-2026-0842</span>
                                    </div>
                                    <div>
                                        <span className="text-[11px] font-mono text-[#85858b] block">Route</span>
                                        <span className="text-[14px] text-[#ededed]">Rotterdam → Singapore</span>
                                    </div>
                                    <div>
                                        <span className="text-[11px] font-mono text-[#85858b] block">Value</span>
                                        <span className="text-[14px] font-mono text-[#ededed] tabular-nums">USD 248,500.00</span>
                                    </div>
                                </div>

                                {isTampered ? (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-[12px] font-mono bg-[rgba(229,72,77,0.12)] text-[#e5484d] border border-[rgba(229,72,77,0.28)] self-start sm:self-center">
                                        <AlertTriangle size={13} strokeWidth={1.75} />
                                        <span>Tampered</span>
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-[12px] font-mono bg-[rgba(245,158,11,0.12)] text-[#f59e0b] border border-[rgba(245,158,11,0.28)] self-start sm:self-center">
                                        <VerificationSeal size={13} />
                                        <span>{isVerifying ? 'Sealing' : 'Verified · Block #48,912'}</span>
                                    </span>
                                )}
                            </div>

                            <div className="mt-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <code
                                    className={`font-mono text-[12px] break-all ${
                                        isTampered ? 'text-[#e5484d]' : 'text-[#a1a1a6]'
                                    }`}
                                >
                                    {displayHash}
                                </code>
                                <div className="flex items-center gap-4 text-[12px] font-mono shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => scrambleHash(TAMPERED_HASH, true)}
                                        className="text-[#85858b] hover:text-[#e5484d] transition-colors duration-150"
                                    >
                                        Simulate edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => scrambleHash(VALID_HASH, false)}
                                        className="inline-flex items-center gap-1.5 text-[#f59e0b] hover:text-[#d97706] transition-colors duration-150"
                                    >
                                        <RefreshCw size={12} strokeWidth={1.75} className={isVerifying ? 'animate-spin' : ''} />
                                        <span>{isTampered ? 'Restore' : 'Verify'}</span>
                                    </button>
                                </div>
                            </div>
                        </Tilt3DCard>
                    </div>
                </div>
            </section>

            {/* Section 1 — Three-Stage Minimal Architectural Flow */}
            <section className="py-28 border-b border-[rgba(237,237,237,0.08)]">
                <div className="max-w-6xl mx-auto px-6">
                    <div data-reveal className="reveal-3d max-w-lg mb-16">
                        <h2 className="text-[28px] sm:text-[32px] font-medium text-[#ededed]">
                            From upload to settlement without paper reconciliation.
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-10">
                        {STAGES.map((stage, idx) => (
                            <div
                                key={stage.num}
                                data-reveal
                                className="reveal-3d pt-6 border-t border-[rgba(237,237,237,0.12)]"
                                style={{ transitionDelay: `${idx * 80}ms` }}
                            >
                                <div className="text-[12px] font-mono text-[#f59e0b] mb-4">{stage.num}</div>
                                <h3 className="text-[17px] font-medium text-[#ededed]">{stage.title}</h3>
                                <p className="mt-2.5 text-[14px] leading-relaxed text-[#a1a1a6]">
                                    {stage.body}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Section 2 — Minimal 3D Interactive Instrument List */}
            <section className="py-28 bg-[#0f0f10] border-b border-[rgba(237,237,237,0.08)]">
                <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-12 gap-12 items-start">
                    <div data-reveal className="reveal-3d lg:col-span-5 lg:sticky lg:top-28">
                        <p className="text-[12px] font-mono text-[#f59e0b] mb-4">Supported instruments</p>
                        <h2 className="text-[28px] sm:text-[32px] font-medium text-[#ededed]">
                            Six documents. One cryptographic thread.
                        </h2>
                        <p className="mt-4 text-[14px] leading-relaxed text-[#a1a1a6]">
                            Every shipping, credit, and customs instrument is encrypted at rest and anchored to the same trade record.
                        </p>
                    </div>

                    <div className="lg:col-span-7 divide-y divide-[rgba(237,237,237,0.08)] border-y border-[rgba(237,237,237,0.08)]">
                        {INSTRUMENTS.map((doc, idx) => (
                            <div
                                key={doc.code}
                                data-reveal
                                className="reveal-3d group py-5 flex items-center justify-between gap-4 transition-transform duration-200 hover:translate-x-1.5"
                                style={{ transitionDelay: `${idx * 45}ms` }}
                            >
                                <div className="flex items-center gap-5">
                                    <span className="w-10 text-[12px] font-mono text-[#85858b] group-hover:text-[#f59e0b] transition-colors duration-150">
                                        {doc.code}
                                    </span>
                                    <span className="text-[16px] font-medium text-[#ededed]">
                                        {doc.name}
                                    </span>
                                </div>
                                <span className="text-[12px] font-mono text-[#85858b] tabular-nums">
                                    {doc.ref}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Section 3 — Four Roles, Minimal Typographic Grid */}
            <section className="py-28 border-b border-[rgba(237,237,237,0.08)]">
                <div className="max-w-6xl mx-auto px-6">
                    <div data-reveal className="reveal-3d max-w-lg mb-16">
                        <p className="text-[12px] font-mono text-[#f59e0b] mb-4">Access control</p>
                        <h2 className="text-[28px] sm:text-[32px] font-medium text-[#ededed]">
                            Four participants, scoped by design.
                        </h2>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {ROLES.map((role, idx) => (
                            <div
                                key={role.name}
                                data-reveal
                                className="reveal-3d pt-5 border-t border-[rgba(237,237,237,0.1)]"
                                style={{ transitionDelay: `${idx * 65}ms` }}
                            >
                                <h3 className="text-[16px] font-medium text-[#ededed]">{role.name}</h3>
                                <p className="mt-2 text-[13px] leading-relaxed text-[#a1a1a6]">
                                    {role.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Closing CTA */}
            <section className="py-28">
                <div
                    data-reveal
                    className="reveal-3d max-w-6xl mx-auto px-6 flex flex-col md:flex-row md:items-end justify-between gap-8"
                >
                    <div className="max-w-lg">
                        <h2 className="text-[32px] sm:text-[40px] font-medium leading-[1.1] tracking-[-0.02em] text-[#ededed]">
                            Seal your first shipment.
                        </h2>
                        <p className="mt-4 text-[15px] text-[#a1a1a6]">
                            Create a Corporate or Bank account to upload documents and track trade settlement.
                        </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                        <Link to="/register" className="btn-primary btn-lg">
                            Create account
                        </Link>
                        <Link to="/login" className="btn-secondary btn-lg">
                            Sign in
                        </Link>
                    </div>
                </div>
            </section>

            {/* Minimal Footer */}
            <footer className="border-t border-[rgba(237,237,237,0.08)] py-8">
                <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-2.5">
                        <BrandMark size={22} />
                        <span className="text-[13px] font-medium text-[#ededed]">TradeFin</span>
                    </div>
                    <p className="text-[12px] font-mono text-[#85858b]">
                        © 2026 TradeFin · Trade Finance Document Ledger
                    </p>
                </div>
            </footer>
        </div>
    );
}
