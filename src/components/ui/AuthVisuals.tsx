import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Brain, CheckCircle2, AlertCircle } from 'lucide-react';

export type AuthState = 'idle' | 'email-typing' | 'password-focus' | 'submitting' | 'success' | 'error';

/* ============================================================================
   SUB-COMPONENT: Floating Widget
   ============================================================================ */
export function FloatingWidget({ label, icon: Icon, delay }: { label: string; icon: any; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.6 }}
      whileHover={{ y: -3, scale: 1.03 }}
      className="flex items-center gap-2 rounded-xl border border-white/5 bg-ink-900/40 px-3 py-1.5 backdrop-blur-md shadow-card pointer-events-auto"
    >
      <Icon size={12} className="text-primary-300" />
      <span className="text-[10px] font-bold text-white/80 whitespace-nowrap">{label}</span>
    </motion.div>
  );
}

/* ============================================================================
   SUB-COMPONENT: Dynamic AI Visual Core
   ============================================================================ */
export function VisualAICore({ authState }: { authState: AuthState }) {
  // Speed and scale states determined by authState
  const spinSpeed = authState === 'submitting' ? 'animate-[spin_1.5s_linear_infinite]' : authState === 'email-typing' ? 'animate-[spin_4s_linear_infinite]' : 'animate-[spin_9s_linear_infinite]';
  const spinSpeedRev = authState === 'submitting' ? 'animate-[spin_1.5s_linear_infinite_reverse]' : authState === 'email-typing' ? 'animate-[spin_4s_linear_infinite_reverse]' : 'animate-[spin_9s_linear_infinite_reverse]';

  const topics = [
    { name: 'Dynamic Programming', x: -110, y: -70, color: 'border-coral-400/20 text-coral-300' },
    { name: 'Graph Algorithms', x: 120, y: -60, color: 'border-primary-400/20 text-primary-300' },
    { name: 'Probability & Stats', x: -115, y: 70, color: 'border-accent-400/20 text-accent-300' },
    { name: 'Arrays & Sorting', x: 110, y: 65, color: 'border-aurora-400/20 text-aurora-300' },
  ];

  return (
    <div className="relative flex h-[280px] w-[280px] items-center justify-center select-none pointer-events-none md:h-[320px] md:w-[320px]">
      
      {/* Dynamic ambient background aura */}
      <motion.div
        animate={{
          scale: authState === 'submitting' ? [1.1, 1.25, 1.1] : authState === 'password-focus' ? 1.15 : 1,
          opacity: authState === 'submitting' ? 0.35 : authState === 'success' ? 0.45 : authState === 'error' ? 0.4 : 0.25,
        }}
        className={`absolute h-48 w-48 rounded-full blur-3xl transition-all duration-500 -z-10 ${
          authState === 'success' ? 'bg-aurora-500' : authState === 'error' ? 'bg-error-500' : 'bg-primary-500'
        }`}
      />

      {/* SVG Core rings */}
      <div className="absolute inset-0 flex items-center justify-center">
        <svg className={`absolute h-[220px] w-[220px] opacity-25 ${spinSpeed}`} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="46" fill="none" stroke="#22D3EE" strokeWidth="0.8" strokeDasharray="6 8" />
        </svg>
        <svg className={`absolute h-[180px] w-[180px] opacity-20 ${spinSpeedRev}`} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="#8B5CF6" strokeWidth="1" strokeDasharray="3 14" />
        </svg>
      </div>

      {/* Glowing Orb Protagonist */}
      <motion.div
        animate={{
          scale: authState === 'submitting' ? [1, 1.12, 1] : 1,
          boxShadow: authState === 'success'
            ? '0 0 45px rgba(52, 211, 153, 0.6)'
            : authState === 'error'
            ? '0 0 35px rgba(239, 68, 68, 0.5)'
            : '0 0 35px rgba(99,102,241,0.35)',
        }}
        transition={{ duration: 1.5, repeat: authState === 'submitting' ? Infinity : 0 }}
        className={`relative z-20 flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-ink-950/70 p-2 backdrop-blur-md transition-colors duration-500 ${
          authState === 'success'
            ? 'border-aurora-400/40 text-aurora-300'
            : authState === 'error'
            ? 'border-error-400/40 text-error-400'
            : 'border-white/20 text-white'
        }`}
      >
        <motion.div
          animate={{
            rotate: authState === 'submitting' ? 360 : 0,
          }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br transition-all duration-500 ${
            authState === 'success'
              ? 'from-aurora-500 to-green-600'
              : authState === 'error'
              ? 'from-error-500 to-pink-600'
              : authState === 'password-focus'
              ? 'from-accent-500 via-violet-500 to-primary-500'
              : 'from-primary-500 via-violet-500 to-accent-400'
          }`}
        >
          {authState === 'success' ? (
            <CheckCircle2 size={32} className="drop-shadow-[0_0_6px_rgba(255,255,255,0.7)]" />
          ) : authState === 'error' ? (
            <AlertCircle size={32} className="drop-shadow-[0_0_6px_rgba(255,255,255,0.7)]" />
          ) : (
            <Brain size={28} className="drop-shadow-[0_0_6px_rgba(255,255,255,0.7)]" />
          )}
        </motion.div>
      </motion.div>

      {/* Floating dynamic learning nodes */}
      {topics.map((topic, index) => {
        // Compute positions with dynamic float offset
        const floatDelay = index * 0.8;
        
        return (
          <motion.div
            key={index}
            animate={{
              y: [0, -6, 0],
            }}
            transition={{
              duration: 4.5 + index * 0.5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: floatDelay,
            }}
            style={{ x: topic.x, y: topic.y }}
            className={`absolute z-30 rounded-xl border bg-ink-950/85 px-3 py-1.5 text-[9.5px] font-bold backdrop-blur-md shadow-card leading-none transition-all duration-300 ${topic.color} ${
              authState === 'email-typing' ? 'scale-[1.04] border-primary-500/30' : ''
            }`}
          >
            {topic.name}
          </motion.div>
        );
      })}
    </div>
  );
}

/* ============================================================================
   SUB-COMPONENT: Slow Moving Background Stars Canvas
   ============================================================================ */
export function BackgroundParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let particles: { x: number; y: number; r: number; o: number; vo: number }[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(30, Math.floor((canvas.width * canvas.height) / 55000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.2 + 0.5,
        o: Math.random() * 0.4 + 0.1,
        vo: (Math.random() - 0.5) * 0.005,
      }));
    };
    resize();
    window.addEventListener('resize', resize);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#6366F1';

      particles.forEach((p) => {
        p.o += p.vo;
        if (p.o <= 0.05 || p.o >= 0.5) p.vo *= -1;
        ctx.globalAlpha = p.o;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
