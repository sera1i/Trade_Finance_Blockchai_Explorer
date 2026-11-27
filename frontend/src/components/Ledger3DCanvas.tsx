import { useEffect, useRef } from 'react';

interface Point3D {
    x: number;
    y: number;
    z: number;
}

interface Cube {
    center: Point3D;
    size: number;
    rotX: number;
    rotY: number;
    rotZ: number;
    speedX: number;
    speedY: number;
    accent: boolean;
}

const CUBE_VERTICES: Point3D[] = [
    { x: -1, y: -1, z: -1 },
    { x: 1, y: -1, z: -1 },
    { x: 1, y: 1, z: -1 },
    { x: -1, y: 1, z: -1 },
    { x: -1, y: -1, z: 1 },
    { x: 1, y: -1, z: 1 },
    { x: 1, y: 1, z: 1 },
    { x: -1, y: 1, z: 1 },
];

const CUBE_EDGES: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
];

export function Ledger3DCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let width = 0;
        let height = 0;
        let mouseX = 0;
        let mouseY = 0;
        let targetMouseX = 0;
        let targetMouseY = 0;
        let scrollOffset = 0;

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rect = canvas.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resize();
        window.addEventListener('resize', resize);

        const handleMouseMove = (e: MouseEvent) => {
            targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
            targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
        };

        const handleScroll = () => {
            scrollOffset = window.scrollY * 0.0015;
        };

        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        window.addEventListener('scroll', handleScroll, { passive: true });

        const cubes: Cube[] = [
            { center: { x: 210, y: -90, z: 120 }, size: 46, rotX: 0.4, rotY: 0.6, rotZ: 0.1, speedX: 0.003, speedY: 0.0045, accent: true },
            { center: { x: -240, y: 120, z: 180 }, size: 34, rotX: 0.9, rotY: 0.2, rotZ: 0.4, speedX: -0.0025, speedY: 0.003, accent: false },
            { center: { x: 290, y: 140, z: 240 }, size: 28, rotX: 0.2, rotY: 1.1, rotZ: 0.3, speedX: 0.004, speedY: -0.002, accent: false },
            { center: { x: -160, y: -140, z: 260 }, size: 22, rotX: 0.6, rotY: 0.8, rotZ: 0.2, speedX: -0.003, speedY: -0.0035, accent: true },
            { center: { x: 40, y: 190, z: 300 }, size: 20, rotX: 1.2, rotY: 0.3, rotZ: 0.7, speedX: 0.002, speedY: 0.004, accent: false },
        ];

        const nodes: Point3D[] = Array.from({ length: 24 }, (_, i) => ({
            x: Math.sin(i * 1.7) * 380,
            y: Math.cos(i * 1.3) * 220,
            z: 80 + ((i * 37) % 280),
        }));

        const rotatePoint = (p: Point3D, rx: number, ry: number, rz: number): Point3D => {
            // Rotate X
            const cosX = Math.cos(rx);
            const sinX = Math.sin(rx);
            const y1 = p.y * cosX - p.z * sinX;
            const z1 = p.y * sinX + p.z * cosX;

            // Rotate Y
            const cosY = Math.cos(ry);
            const sinY = Math.sin(ry);
            const x2 = p.x * cosY + z1 * sinY;
            const z2 = -p.x * sinY + z1 * cosY;

            // Rotate Z
            const cosZ = Math.cos(rz);
            const sinZ = Math.sin(rz);
            const x3 = x2 * cosZ - y1 * sinZ;
            const y3 = x2 * sinZ + y1 * cosZ;

            return { x: x3, y: y3, z: z2 };
        };

        const project = (p: Point3D, focalLength = 520) => {
            const z = p.z + focalLength;
            if (z <= 10) return null;
            const scale = focalLength / z;
            return {
                x: width * 0.5 + p.x * scale,
                y: height * 0.5 + p.y * scale,
                scale,
            };
        };

        let tick = 0;

        const render = () => {
            tick += 0.01;
            mouseX += (targetMouseX - mouseX) * 0.05;
            mouseY += (targetMouseY - mouseY) * 0.05;

            ctx.clearRect(0, 0, width, height);

            // Draw connecting ledger network lines & nodes
            const projectedNodes = nodes.map((node, idx) => {
                const drifted = rotatePoint(
                    {
                        x: node.x + Math.sin(tick + idx) * 10,
                        y: node.y + Math.cos(tick * 0.8 + idx) * 10,
                        z: node.z,
                    },
                    mouseY * 0.12 + scrollOffset * 0.4,
                    mouseX * 0.16 + tick * 0.08,
                    0
                );
                return project({ x: drifted.x, y: drifted.y, z: drifted.z + 160 });
            });

            ctx.lineWidth = 1;
            for (let i = 0; i < projectedNodes.length; i++) {
                const a = projectedNodes[i];
                if (!a) continue;
                for (let j = i + 1; j < projectedNodes.length; j++) {
                    const b = projectedNodes[j];
                    if (!b) continue;
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 150) {
                        const alpha = (1 - dist / 150) * 0.14;
                        ctx.strokeStyle = (i + j) % 7 === 0
                            ? `rgba(245, 158, 11, ${alpha * 1.4})`
                            : `rgba(237, 237, 237, ${alpha})`;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }

                ctx.fillStyle = i % 5 === 0 ? 'rgba(245, 158, 11, 0.55)' : 'rgba(237, 237, 237, 0.25)';
                ctx.beginPath();
                ctx.arc(a.x, a.y, Math.max(1.2, 2.2 * a.scale), 0, Math.PI * 2);
                ctx.fill();
            }

            // Draw 3D wireframe ledger cubes
            cubes.forEach((cube) => {
                cube.rotX += cube.speedX;
                cube.rotY += cube.speedY;

                const transformedCenter = {
                    x: cube.center.x + mouseX * 28,
                    y: cube.center.y + mouseY * 22 - scrollOffset * 90,
                    z: cube.center.z,
                };

                const projectedVerts = CUBE_VERTICES.map((v) => {
                    const rotated = rotatePoint(
                        { x: v.x * cube.size, y: v.y * cube.size, z: v.z * cube.size },
                        cube.rotX + mouseY * 0.35 + scrollOffset,
                        cube.rotY + mouseX * 0.35 + scrollOffset * 0.5,
                        cube.rotZ
                    );
                    return project({
                        x: rotated.x + transformedCenter.x,
                        y: rotated.y + transformedCenter.y,
                        z: rotated.z + transformedCenter.z,
                    });
                });

                ctx.lineWidth = cube.accent ? 1.25 : 1;
                ctx.strokeStyle = cube.accent
                    ? 'rgba(245, 158, 11, 0.35)'
                    : 'rgba(237, 237, 237, 0.16)';

                CUBE_EDGES.forEach(([startIdx, endIdx]) => {
                    const p1 = projectedVerts[startIdx];
                    const p2 = projectedVerts[endIdx];
                    if (!p1 || !p2) return;
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                });

                // Subtle vertex dots on accent cubes
                if (cube.accent) {
                    ctx.fillStyle = 'rgba(245, 158, 11, 0.65)';
                    projectedVerts.forEach((pv) => {
                        if (!pv) return;
                        ctx.beginPath();
                        ctx.arc(pv.x, pv.y, 1.8, 0, Math.PI * 2);
                        ctx.fill();
                    });
                }
            });

            animationFrameId = requestAnimationFrame(render);
        };

        animationFrameId = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
        />
    );
}
