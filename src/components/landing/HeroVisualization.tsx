import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { formatPercent, formatPrice } from '../../engine/assets';
import { useMarketQuotes } from '../../hooks/useMarketQuotes';

interface HeroVisualizationProps {
  onLaunchTerminal: () => void;
  onDiscoverPlatform: () => void;
  reducedMotion?: boolean;
}

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface CandleSpec {
  x: number;
  z: number;
  baseY: number;
  bodyHeight: number;
  wickHeight: number;
  bullish: boolean;
  phase: number;
  layer: number;
}

const MarketLandscapeScene: React.FC<{
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}> = ({ pointerRef, reducedMotion }) => {
  const groupRef = useRef<THREE.Group>(null);
  const bodyMeshRef = useRef<THREE.InstancedMesh>(null);
  const wickMeshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const candles = useMemo<CandleSpec[]>(() => {
    const list: CandleSpec[] = [];
    // Primary foreground ridge (32 architectural candles)
    for (let i = 0; i < 32; i++) {
      const t = i / 31;
      const x = (t - 0.5) * 14.5;
      const trend = Math.sin(t * Math.PI * 2.1) * 0.9 + (t - 0.5) * 1.6;
      const wave = Math.cos(i * 0.85) * 0.35;
      const baseY = trend + wave;
      const bodyHeight = 0.35 + (Math.abs(Math.sin(i * 1.7 + 0.4)) * 1.15);
      const wickHeight = bodyHeight + 0.45 + Math.abs(Math.cos(i * 2.1)) * 0.7;
      list.push({
        x,
        z: -0.4 + Math.sin(t * Math.PI) * 0.8,
        baseY,
        bodyHeight,
        wickHeight,
        bullish: Math.sin(i * 1.3 + 0.2) >= -0.15,
        phase: i * 0.28,
        layer: 0,
      });
    }
    // Secondary depth layer (24 softer background candles)
    for (let i = 0; i < 24; i++) {
      const t = i / 23;
      const x = (t - 0.5) * 16.5;
      const baseY = Math.cos(t * Math.PI * 1.8) * 0.75 + (t - 0.4) * 1.1 - 0.4;
      const bodyHeight = 0.3 + Math.abs(Math.cos(i * 1.4)) * 0.9;
      list.push({
        x,
        z: -3.2 - (i % 3) * 0.65,
        baseY,
        bodyHeight,
        wickHeight: bodyHeight + 0.5,
        bullish: i % 3 !== 0,
        phase: i * 0.4 + 1.5,
        layer: 1,
      });
    }
    return list;
  }, []);

  // Curved continuous market-price spline
  const curveGeometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 31; i++) {
      const c = candles[i];
      pts.push(new THREE.Vector3(c.x, c.baseY + c.bodyHeight * 0.42 + 0.25, c.z + 0.35));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 120, 0.022, 8, false);
  }, [candles]);

  const secondaryCurveGeometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 31; i++) {
      const c = candles[i];
      pts.push(new THREE.Vector3(c.x, c.baseY - 0.35, c.z - 0.6));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 96, 0.012, 6, false);
  }, [candles]);

  // Apply instance colors once
  useEffect(() => {
    if (!bodyMeshRef.current || !wickMeshRef.current) return;
    const bullFront = new THREE.Color('#648C70');
    const bearFront = new THREE.Color('#3A453E');
    const bullBack = new THREE.Color('#A6B6A2');
    const bearBack = new THREE.Color('#B5B9B0');
    const wickCol = new THREE.Color('#747C76');

    candles.forEach((c, idx) => {
      const color =
        c.layer === 0
          ? c.bullish
            ? bullFront
            : bearFront
          : c.bullish
          ? bullBack
          : bearBack;
      bodyMeshRef.current!.setColorAt(idx, color);
      wickMeshRef.current!.setColorAt(idx, wickCol);
    });
    if (bodyMeshRef.current.instanceColor) {
      bodyMeshRef.current.instanceColor.needsUpdate = true;
    }
    if (wickMeshRef.current.instanceColor) {
      wickMeshRef.current.instanceColor.needsUpdate = true;
    }
  }, [candles]);

  useFrame((state) => {
    const t = reducedMotion ? 0 : state.clock.getElapsedTime();

    if (bodyMeshRef.current && wickMeshRef.current) {
      for (let i = 0; i < candles.length; i++) {
        const c = candles[i];
        const lift = Math.sin(t * 0.55 + c.phase) * 0.14;
        const scalePulse = 1 + Math.sin(t * 0.7 + c.phase) * 0.06;

        // Body
        dummy.position.set(c.x, c.baseY + lift, c.z);
        dummy.scale.set(
          c.layer === 0 ? 0.22 : 0.16,
          c.bodyHeight * scalePulse,
          c.layer === 0 ? 0.22 : 0.16
        );
        dummy.updateMatrix();
        bodyMeshRef.current.setMatrixAt(i, dummy.matrix);

        // Wick
        dummy.position.set(c.x, c.baseY + lift, c.z);
        dummy.scale.set(0.025, c.wickHeight * scalePulse, 0.025);
        dummy.updateMatrix();
        wickMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      bodyMeshRef.current.instanceMatrix.needsUpdate = true;
      wickMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Subtle pointer-responsive parallax + gentle breathing camera
    if (groupRef.current) {
      const targetRotY = pointerRef.current.x * 0.14 + Math.sin(t * 0.16) * 0.04;
      const targetRotX = -pointerRef.current.y * 0.07 + 0.08;
      groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * 0.04;
      groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * 0.04;
    }
  });

  return (
    <>
      <ambientLight intensity={1.05} color="#F5F5F0" />
      <directionalLight position={[8, 12, 10]} intensity={1.15} color="#FFFFFF" />
      <directionalLight position={[-10, 4, -6]} intensity={0.45} color="#A6B6A2" />

      <group ref={groupRef} position={[1.4, -0.35, 0]} rotation={[0.08, -0.22, 0]}>
        {/* Architectural base grid */}
        <gridHelper
          args={[22, 22, '#C9CEC3', '#DFE2DA']}
          position={[0, -2.15, -1.2]}
        />

        {/* Instanced candlestick bodies */}
        <instancedMesh
          ref={bodyMeshRef}
          args={[undefined, undefined, candles.length]}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial roughness={0.62} metalness={0.08} />
        </instancedMesh>

        {/* Instanced candlestick wicks */}
        <instancedMesh
          ref={wickMeshRef}
          args={[undefined, undefined, candles.length]}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial roughness={0.75} metalness={0.1} />
        </instancedMesh>

        {/* Primary continuous price spline */}
        <mesh geometry={curveGeometry}>
          <meshStandardMaterial color="#526B59" roughness={0.4} metalness={0.15} />
        </mesh>

        {/* Secondary moving reference line */}
        <mesh geometry={secondaryCurveGeometry}>
          <meshStandardMaterial color="#A6B6A2" roughness={0.5} metalness={0.1} />
        </mesh>
      </group>
    </>
  );
};

const ArchitecturalFallback: React.FC = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
    <div
      className="absolute inset-0 opacity-45"
      style={{
        backgroundImage:
          'linear-gradient(to right, #DFE2DA 1px, transparent 1px), linear-gradient(to bottom, #DFE2DA 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    />
    <svg
      viewBox="0 0 800 420"
      className="absolute right-0 bottom-0 w-full lg:w-3/5 h-auto opacity-75"
      fill="none"
    >
      {[
        { x: 90, y: 270, h: 48, bull: true },
        { x: 135, y: 245, h: 64, bull: true },
        { x: 180, y: 258, h: 36, bull: false },
        { x: 225, y: 215, h: 72, bull: true },
        { x: 270, y: 230, h: 44, bull: false },
        { x: 315, y: 186, h: 68, bull: true },
        { x: 360, y: 170, h: 52, bull: true },
        { x: 405, y: 192, h: 38, bull: false },
        { x: 450, y: 148, h: 76, bull: true },
        { x: 495, y: 134, h: 58, bull: true },
        { x: 540, y: 150, h: 42, bull: false },
        { x: 585, y: 112, h: 82, bull: true },
        { x: 630, y: 98, h: 64, bull: true },
        { x: 675, y: 118, h: 44, bull: false },
        { x: 720, y: 84, h: 70, bull: true },
      ].map((c, idx) => (
        <g key={idx}>
          <line
            x1={c.x}
            y1={c.y - 24}
            x2={c.x}
            y2={c.y + c.h + 24}
            stroke="#9FA69E"
            strokeWidth="1.5"
          />
          <rect
            x={c.x - 10}
            y={c.y}
            width="20"
            height={c.h}
            rx="1"
            fill={c.bull ? '#648C70' : '#3A453E'}
            fillOpacity={c.bull ? '0.85' : '0.65'}
          />
        </g>
      ))}
      <path
        d="M80 285 C170 250, 260 225, 360 180 C460 135, 580 120, 730 78"
        stroke="#526B59"
        strokeWidth="2"
      />
    </svg>
  </div>
);

export const HeroVisualization: React.FC<HeroVisualizationProps> = ({
  onLaunchTerminal,
  onDiscoverPlatform,
  reducedMotion = false,
}) => {
  const quotes = useMarketQuotes();
  const pointerRef = useRef({ x: 0, y: 0 });
  const [canRender3D, setCanRender3D] = useState(false);

  useEffect(() => {
    const check = () => {
      const isDesktopOrTablet = window.innerWidth >= 768;
      setCanRender3D(isDesktopOrTablet && detectWebGL());
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;
  };

  const eur = quotes['EUR/USD'];
  const xau = quotes['XAU/USD'];
  const btc = quotes['BTC/USD'];

  return (
    <section
      id="top"
      onPointerMove={handlePointerMove}
      className="relative min-h-[88vh] lg:min-h-[92vh] pt-24 pb-16 lg:pb-24 flex items-center overflow-hidden bg-porcelain"
    >
      {/* 3D Financial Landscape Background Layer */}
      <div className="absolute inset-0 z-0">
        {canRender3D ? (
          <CanvasErrorBoundary fallback={<ArchitecturalFallback />}>
            <Canvas
              dpr={[1, 1.75]}
              camera={{ position: [0, 1.35, 9.2], fov: 38 }}
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            >
              <MarketLandscapeScene
                pointerRef={pointerRef}
                reducedMotion={reducedMotion}
              />
            </Canvas>
          </CanvasErrorBoundary>
        ) : (
          <ArchitecturalFallback />
        )}

        {/* Soft editorial gradient scrim so headline legibility is effortless */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(245,245,240,0.96) 0%, rgba(245,245,240,0.88) 42%, rgba(245,245,240,0.22) 78%, rgba(245,245,240,0.08) 100%)',
          }}
        />
      </div>

      {/* Foreground Hero Content */}
      <div className="relative z-10 max-w-[1360px] mx-auto w-full px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-3"
          >
            <span className="h-[1px] w-7 bg-forest" />
            <span className="text-[11px] font-medium tracking-[0.22em] uppercase text-forest">
              PRECISION MEETS THE MARKET
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="font-editorial text-5xl sm:text-6xl lg:text-[74px] leading-[1.03] tracking-[-0.015em] text-charcoal"
          >
            See the market.
            <br />
            Understand every move.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="text-base sm:text-lg text-slate max-w-xl leading-relaxed"
          >
            A focused trading environment designed around clarity, precision, and complete
            control of your trading session.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <button
              type="button"
              onClick={onLaunchTerminal}
              className="h-12 px-6 rounded-terminal bg-graphite text-terminalText text-xs font-medium tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 hover:bg-charcoalGreen transition-colors active:scale-[0.99]"
            >
              Explore the Terminal
              <ArrowUpRight className="w-4 h-4 text-sage" />
            </button>
            <button
              type="button"
              onClick={onDiscoverPlatform}
              className="h-12 px-6 rounded-terminal border border-borderLight bg-surface/85 text-charcoal text-xs font-medium tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 hover:bg-surface hover:border-charcoal/30 transition-colors"
            >
              Discover the Platform
              <ChevronDown className="w-4 h-4 text-slate" />
            </button>
          </motion.div>

          {/* Three restrained capability indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="pt-6 border-t border-borderLight/80 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl"
          >
            {[
              { label: '01', text: 'Interactive market visualization' },
              { label: '02', text: 'Multi-timeframe charting' },
              { label: '03', text: 'Local simulated trading' },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-2.5">
                <span className="tabular-nums-mono text-[10px] text-forest font-medium pt-0.5">
                  {item.label}
                </span>
                <span className="text-xs text-slate leading-snug">{item.text}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Subtle positioned numerical market annotations on desktop */}
        <div className="hidden lg:flex lg:col-span-5 flex-col items-end justify-center gap-3.5 pointer-events-none">
          {[eur, xau, btc].filter(Boolean).map((q, idx) => {
            const positive = q.changePercent >= 0;
            return (
              <motion.div
                key={q.symbol}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 + idx * 0.08 }}
                style={{ marginRight: idx === 1 ? '3.5rem' : idx === 2 ? '1.25rem' : '0' }}
                className="w-56 rounded-control border border-borderLight/90 bg-surface/85 backdrop-blur-sm px-4 py-3 shadow-subtle"
              >
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-slate">
                  <span>{q.symbol}</span>
                  <span>SIMULATED</span>
                </div>
                <div className="mt-1.5 flex items-baseline justify-between">
                  <span className="tabular-nums-mono text-sm font-medium text-charcoal">
                    {formatPrice(q.price, q.symbol)}
                  </span>
                  <span
                    className={`tabular-nums-mono text-[11px] font-medium ${
                      positive ? 'text-botanical' : 'text-brick'
                    }`}
                  >
                    {positive ? '▲' : '▼'} {formatPercent(q.changePercent)}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
