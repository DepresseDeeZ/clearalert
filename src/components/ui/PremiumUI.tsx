import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';

/**
 * ResizableNavbar
 * Mirrors: Aceternity UI: Resizable Navbar
 * Source: https://ui.aceternity.com/components/resizable-navbar
 *
 * Starts spacious across the full container and gently compresses into a refined
 * translucent capsule with hairline border on scroll. Minimal: logo + 3 links + CTA.
 */
export const ResizableNavbar: React.FC<{
  logo: React.ReactNode;
  links: { label: string; href: string }[];
  cta: React.ReactNode;
}> = ({ logo, links, cta }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full px-4 sm:px-6 pt-3 pb-2 pointer-events-none">
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 260, damping: 28, mass: 0.75 }}
        className={`pointer-events-auto liquid-glass mx-auto flex items-center justify-between gap-4 rounded-2xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? 'max-w-4xl h-12 px-3.5 sm:px-4 border-[var(--border-strong)] shadow-xl shadow-black/35'
            : 'max-w-6xl h-14 px-3.5 sm:px-5 border-[var(--border-subtle)] shadow-lg shadow-black/15'
        }`}
      >
        <div className="shrink-0">{logo}</div>
        <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[var(--ink-secondary)]">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-[var(--ink-primary)]"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="shrink-0">{cta}</div>
      </motion.div>
    </header>
  );
};

/**
 * SubtleDotBeams
 * Mirrors: Aceternity UI: Background Beams + Dot Pattern
 * Source: https://ui.aceternity.com/components/background-beams
 *
 * Pure CSS dot matrix with faint vertical light paths and a controlled zenith sheen.
 * Avoids heavy SVG Gaussian blurs to remain rock-solid and flicker-free on mobile.
 */
export const SubtleDotBeams: React.FC = () => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
    <div className="ca-dot-pattern absolute inset-0" />
    <div
      className="absolute inset-x-0 top-0 h-[560px]"
      style={{
        background:
          'radial-gradient(ellipse 60% 45% at 50% -10%, rgba(129, 140, 248, 0.08), rgba(255, 255, 255, 0.03) 40%, transparent 72%)',
      }}
    />
    <svg
      className="absolute inset-x-0 top-0 h-[440px] w-full opacity-[0.16]"
      viewBox="0 0 1440 440"
      preserveAspectRatio="none"
      fill="none"
    >
      <path d="M220 0 C220 180, 520 220, 720 440" stroke="url(#beamGrad1)" strokeWidth="1" />
      <path d="M1220 0 C1220 180, 920 220, 720 440" stroke="url(#beamGrad2)" strokeWidth="1" />
      <path d="M720 0 L720 340" stroke="url(#beamGrad3)" strokeWidth="1" />
      <defs>
        <linearGradient id="beamGrad1" x1="220" y1="0" x2="720" y2="440" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FAFAFA" stopOpacity="0" />
          <stop offset="0.5" stopColor="#818CF8" stopOpacity="0.65" />
          <stop offset="1" stopColor="#2DD4BF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="beamGrad2" x1="1220" y1="0" x2="720" y2="440" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FAFAFA" stopOpacity="0" />
          <stop offset="0.5" stopColor="#A1A1AA" stopOpacity="0.5" />
          <stop offset="1" stopColor="#FAFAFA" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="beamGrad3" x1="720" y1="0" x2="720" y2="340" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FAFAFA" stopOpacity="0.28" />
          <stop offset="1" stopColor="#FAFAFA" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  </div>
);

/**
 * GlareCard
 * Mirrors: Aceternity UI: Glare Card / Card Spotlight & Magic UI: Magic Card
 * Sources:
 * - https://ui.aceternity.com/components/glare-card
 * - https://ui.aceternity.com/components/card-spotlight
 * - https://magicui.design/docs/components/magic-card
 *
 * Grounded #111113 card with crisp hairline border and subtle diagonal sheen on hover.
 */
export const GlareCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  surfaceLevel?: 1 | 2;
  onClick?: () => void;
}> = ({ children, className = '', surfaceLevel = 1, onClick }) => (
  <div
    onClick={onClick}
    className={`group relative overflow-hidden rounded-2xl border border-white/[0.08] ${
      surfaceLevel === 2 ? 'bg-[#161618]' : 'bg-[#111113]'
    } transition-colors duration-200 hover:border-white/[0.16] ${
      onClick ? 'cursor-pointer' : ''
    } ${className}`}
  >
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      style={{
        background:
          'linear-gradient(125deg, rgba(255,255,255,0.045) 0%, transparent 36%, transparent 100%)',
      }}
    />
    <div className="relative z-10">{children}</div>
  </div>
);

/**
 * ShimmerButton
 * Mirrors: Magic UI: Shimmer Button
 * Source: https://magicui.design/docs/components/shimmer-button
 *
 * Calm, authoritative primary action with one restrained light sweep.
 */
export const ShimmerButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary';
  }
> = ({ children, className = '', variant = 'primary', ...props }) => {
  if (variant === 'secondary') {
    return (
      <button
        {...props}
        className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-[#161618] px-5 text-[14px] font-medium text-[#FAFAFA] transition-colors hover:border-white/[0.22] hover:bg-[#1C1C1F] cursor-pointer disabled:opacity-50 ${className}`}
      >
        {children}
      </button>
    );
  }
  return (
    <button
      {...props}
      className={`relative inline-flex h-11 items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#FAFAFA] px-5 text-[14px] font-semibold text-[#09090B] transition-colors hover:bg-white cursor-pointer disabled:opacity-50 ${className}`}
    >
      <span
        aria-hidden="true"
        className="ca-shimmer-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-black/[0.08] to-transparent"
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
};

/**
 * TracingBeamSteps
 * Mirrors: Aceternity UI: Tracing Beam
 * Source: https://ui.aceternity.com/components/tracing-beam
 *
 * Calm sequential numbered vertical rail connecting ClearAlert's 4-step workflow.
 */
export const TracingBeamSteps: React.FC<{
  steps: { number: string; title: string; detail: string; meta: string }[];
}> = ({ steps }) => (
  <div className="relative pl-8 sm:pl-10">
    <div
      aria-hidden="true"
      className="absolute left-[11px] sm:left-[15px] top-3 bottom-3 w-px bg-gradient-to-b from-[#818CF8]/60 via-white/[0.14] to-[#2DD4BF]/50"
    />
    <div className="space-y-8">
      {steps.map((step, i) => (
        <motion.div
          key={step.number}
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.35, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <span className="font-mono-data absolute -left-8 sm:-left-10 top-0.5 flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-white/[0.16] bg-[#111113] text-[11px] font-medium text-[#FAFAFA]">
            {step.number}
          </span>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[#FAFAFA]">
              {step.title}
            </h3>
            <span className="font-mono-data text-[11.5px] text-[#71717A]">{step.meta}</span>
          </div>
          <p className="mt-1.5 max-w-[60ch] text-[14.5px] leading-[1.6] text-[#A1A1AA]">
            {step.detail}
          </p>
        </motion.div>
      ))}
    </div>
  </div>
);

/**
 * BorderBeamContainer
 * Mirrors: Magic UI: Border Beam
 * Source: https://magicui.design/docs/components/border-beam
 *
 * Subtle animated 1px hairline border around the final call-to-action panel.
 */
export const BorderBeamContainer: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`ca-border-beam-ring rounded-2xl p-[1px] ${className}`}>
    <div className="rounded-[15px] bg-[#111113]">{children}</div>
  </div>
);

/**
 * StatusBadge: Semantic SAFE / WARNING / EMERGENCY badge (shadcn-style restraint).
 */
export const StatusBadge: React.FC<{
  level: 'safe' | 'warning' | 'emergency';
  label?: string;
}> = ({ level, label }) => {
  const map = {
    safe: {
      text: label || 'SAFE',
      cls: 'text-[#2DD4BF] border-[#2DD4BF]/25 bg-[#2DD4BF]/10',
      dot: 'bg-[#2DD4BF]',
    },
    warning: {
      text: label || 'WARNING',
      cls: 'text-[#F59E0B] border-[#F59E0B]/25 bg-[#F59E0B]/10',
      dot: 'bg-[#F59E0B]',
    },
    emergency: {
      text: label || 'EMERGENCY',
      cls: 'text-[#EF4444] border-[#EF4444]/28 bg-[#EF4444]/10',
      dot: 'bg-[#EF4444]',
    },
  }[level];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-data text-[11px] font-medium tracking-[0.04em] ${map.cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${map.dot}`} />
      {map.text}
    </span>
  );
};

/**
 * GroundedBadge: Restrained #818CF8 Gemini attribution badge.
 */
export const GroundedBadge: React.FC<{ label?: string; latencyMs?: number }> = ({
  label = 'Grounded',
  latencyMs,
}) => (
  <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#818CF8]/25 bg-[#818CF8]/10 px-2.5 py-0.5 font-mono-data text-[11px] font-medium text-[#818CF8]">
    <ShieldCheck className="h-3 w-3 shrink-0" />
    <span>{label}</span>
    {typeof latencyMs === 'number' && latencyMs > 0 && (
      <span className="text-[#A5B4FC]/80">· {latencyMs} ms</span>
    )}
  </span>
);

/**
 * RefusedBadge: Transparent indicator when ClearAlert refuses out-of-scope speculation.
 */
export const RefusedBadge: React.FC<{ label?: string; latencyMs?: number }> = ({
  label = 'Refused · outside official alert',
  latencyMs,
}) => (
  <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#F59E0B]/25 bg-[#F59E0B]/10 px-2.5 py-0.5 font-mono-data text-[11px] font-medium text-[#F59E0B]">
    <ShieldAlert className="h-3 w-3 shrink-0" />
    <span>{label}</span>
    {typeof latencyMs === 'number' && latencyMs > 0 && (
      <span className="text-[#FDE68A]/80">· {latencyMs} ms</span>
    )}
  </span>
);

export const PendingVerificationBadge: React.FC<{ label?: string }> = ({
  label = 'Local deterministic fallback',
}) => (
  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 py-0.5 font-mono-data text-[11px] font-medium text-[#A1A1AA]">
    <ShieldQuestion className="h-3 w-3" />
    <span>{label}</span>
  </span>
);
