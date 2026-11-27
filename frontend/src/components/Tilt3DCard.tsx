import { useRef, useState, ReactNode } from 'react';

interface Tilt3DCardProps {
    children: ReactNode;
    className?: string;
    maxTilt?: number;
    glowColor?: string;
}

export function Tilt3DCard({
    children,
    className = '',
    maxTilt = 8,
    glowColor = 'rgba(245, 158, 11, 0.14)',
}: Tilt3DCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    const [glowPos, setGlowPos] = useState({ x: 50, y: 50, opacity: 0 });

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        const rotateY = (x - 0.5) * maxTilt * 2;
        const rotateX = -(y - 0.5) * maxTilt * 2;

        setTransform(
            `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`
        );
        setGlowPos({ x: x * 100, y: y * 100, opacity: 1 });
    };

    const handleMouseLeave = () => {
        setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
        setGlowPos((prev) => ({ ...prev, opacity: 0 }));
    };

    return (
        <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
                transform,
                transformStyle: 'preserve-3d',
                transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`relative ${className}`}
        >
            <div
                className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
                style={{
                    opacity: glowPos.opacity,
                    background: `radial-gradient(360px circle at ${glowPos.x}% ${glowPos.y}%, ${glowColor}, transparent 65%)`,
                }}
                aria-hidden="true"
            />
            {children}
        </div>
    );
}
