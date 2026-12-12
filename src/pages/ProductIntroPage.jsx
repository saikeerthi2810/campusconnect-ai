import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  HeartHandshake,
  MessageSquareText,
} from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';

const NETWORK_NODES = [
  { id: 'n1', cx: 14, cy: 22, r: 4, delay: 0, dx: 1.5, dy: -2 },
  { id: 'n2', cx: 28, cy: 14, r: 3, delay: 0.4, dx: -1.2, dy: 1.8 },
  { id: 'n3', cx: 48, cy: 19, r: 3.5, delay: 0.8, dx: 1.8, dy: 1.2 },
  { id: 'n4', cx: 74, cy: 16, r: 4.5, delay: 0.2, dx: -1.5, dy: -1.6 },
  { id: 'n5', cx: 86, cy: 28, r: 3, delay: 0.6, dx: 1.2, dy: 2 },
  { id: 'n6', cx: 20, cy: 68, r: 3.5, delay: 0.3, dx: 1.6, dy: -1.4 },
  { id: 'n7', cx: 36, cy: 80, r: 3, delay: 0.7, dx: -1.4, dy: 1.5 },
  { id: 'n8', cx: 68, cy: 74, r: 4, delay: 0.5, dx: 1.3, dy: -1.8 },
  { id: 'n9', cx: 84, cy: 66, r: 3.5, delay: 0.9, dx: -1.6, dy: 1.4 },
];

const NETWORK_EDGES = [
  ['n1', 'n2'],
  ['n2', 'n3'],
  ['n3', 'n4'],
  ['n4', 'n5'],
  ['n1', 'n6'],
  ['n6', 'n7'],
  ['n7', 'n8'],
  ['n8', 'n9'],
  ['n4', 'n8'],
  ['n2', 'n6'],
];

const GLOW_PARTICLES = [
  { id: 'p1', left: '12%', top: '28%', size: 6, duration: 7, delay: 0 },
  { id: 'p2', left: '26%', top: '65%', size: 4, duration: 9, delay: 1.2 },
  { id: 'p3', left: '52%', top: '16%', size: 5, duration: 8, delay: 0.6 },
  { id: 'p4', left: '78%', top: '22%', size: 7, duration: 10, delay: 1.8 },
  { id: 'p5', left: '84%', top: '68%', size: 5, duration: 8.5, delay: 0.4 },
  { id: 'p6', left: '64%', top: '78%', size: 4, duration: 9.5, delay: 2.1 },
];

const HIGHLIGHTS = [
  {
    number: '01',
    title: 'Understand Your Needs',
    description: 'Describe your concern in simple language.',
    icon: MessageSquareText,
  },
  {
    number: '02',
    title: 'Find the Right Support',
    description: 'Get connected to the appropriate university department.',
    icon: Compass,
  },
  {
    number: '03',
    title: 'Stay Connected',
    description: 'Track your request and follow your support journey.',
    icon: HeartHandshake,
  },
];

export function ProductIntroPage() {
  const navigate = useNavigate();
  const [entering, setEntering] = useState(false);

  const handleExplore = () => {
    if (entering) return;
    setEntering(true);
    setTimeout(() => {
      navigate('/app');
    }, 280);
  };

  const nodeMap = Object.fromEntries(NETWORK_NODES.map((n) => [n.id, n]));

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#071220] text-[#F1F5F9]">
      {/* Subtle Dark Navy + Teal Radial Gradient Lighting */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(60% 50% at 50% 18%, rgba(22, 139, 138, 0.18) 0%, rgba(11, 21, 34, 0) 70%), radial-gradient(45% 40% at 85% 80%, rgba(45, 212, 191, 0.10) 0%, rgba(7, 18, 32, 0) 70%), radial-gradient(40% 40% at 12% 75%, rgba(23, 50, 77, 0.55) 0%, rgba(7, 18, 32, 0) 70%)',
        }}
      />

      {/* Delicate Animated Network Lines & Floating Nodes */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none fixed inset-0 w-full h-full z-0 opacity-35"
        aria-hidden="true"
      >
        {NETWORK_EDGES.map(([fromId, toId]) => {
          const from = nodeMap[fromId];
          const to = nodeMap[toId];
          return (
            <motion.line
              key={`${fromId}-${toId}`}
              x1={from.cx}
              y1={from.cy}
              x2={to.cx}
              y2={to.cy}
              stroke="#2DD4BF"
              strokeWidth="0.12"
              strokeOpacity="0.45"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.45 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
            />
          );
        })}

        {NETWORK_NODES.map((node) => (
          <motion.circle
            key={node.id}
            cx={node.cx}
            cy={node.cy}
            r={node.r * 0.14}
            fill="#5EEAD4"
            fillOpacity="0.55"
            animate={{
              cx: [node.cx, node.cx + node.dx, node.cx],
              cy: [node.cy, node.cy + node.dy, node.cy],
              opacity: [0.35, 0.75, 0.35],
            }}
            transition={{
              duration: 9 + node.delay * 3,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: node.delay,
            }}
          />
        ))}
      </svg>

      {/* Soft Glowing Particles */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        {GLOW_PARTICLES.map((p) => (
          <motion.div
            key={p.id}
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
            }}
            className="absolute rounded-full bg-[#2DD4BF] blur-[2px]"
            animate={{
              y: [0, -14, 0],
              opacity: [0.18, 0.55, 0.18],
              scale: [1, 1.25, 1],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: p.delay,
            }}
          />
        ))}
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 flex-1 flex flex-col justify-between max-w-5xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-12">
        {/* Top Bar */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="flex items-center justify-between"
        >
          <BrandLogo size="sm" showSubtext={false} />
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E1E32]/85 border border-[#243B55] text-xs font-medium text-[#94A3B8]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2DD4BF]" />
            Track 01 • Student Triage &amp; Routing
          </span>
        </motion.header>

        {/* Hero Section */}
        <main className="my-auto py-10 sm:py-14 text-center max-w-3xl mx-auto space-y-7">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.11 },
              },
            }}
            className="space-y-5"
          >
            {/* Prominent Centered Logo Above Title */}
            <motion.div
              variants={{
                hidden: { opacity: 0, scale: 0.94, y: 10 },
                visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.45 } },
              }}
              className="flex justify-center"
            >
              <BrandLogo size="hero" showSubtext={false} />
            </motion.div>

            <motion.div
              variants={{
                hidden: { opacity: 0, y: 14 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
              }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#133840]/80 border border-[#1F5E66] text-xs font-semibold tracking-[0.14em] uppercase text-[#5EEAD4]"
            >
              CAMPUSCONNECT AI
            </motion.div>

            <motion.h1
              variants={{
                hidden: { opacity: 0, y: 18 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
              }}
              className="text-4xl sm:text-6xl font-bold tracking-tight text-[#F8FAFC] leading-[1.08]"
            >
              The right support.
              <br />
              <span className="bg-gradient-to-r from-[#2DD4BF] via-[#5EEAD4] to-[#38BDF8] bg-clip-text text-transparent">
                Without the confusion.
              </span>
            </motion.h1>

            <motion.p
              variants={{
                hidden: { opacity: 0, y: 14 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
              }}
              className="text-base sm:text-lg text-[#CBD5E1] max-w-2xl mx-auto leading-relaxed"
            >
              One place to find the support you need. Tell us what’s happening, discover the right resources and connect with the people who can help.
            </motion.p>

            <motion.p
              variants={{
                hidden: { opacity: 0, y: 14 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
              }}
              className="text-sm text-[#94A3B8] max-w-xl mx-auto leading-relaxed"
            >
              Finding help shouldn’t be another challenge. Connect with the right university support, understand your options and take your next step with confidence.
            </motion.p>
          </motion.div>

          {/* Primary CTA */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.42 }}
            className="pt-2"
          >
            <motion.button
              type="button"
              onClick={handleExplore}
              whileHover={{ scale: 1.025, y: -2 }}
              whileTap={{ scale: 0.985 }}
              className="group inline-flex items-center justify-center gap-3 px-7 py-4 rounded-[14px] bg-gradient-to-r from-[#168B8A] to-[#1FB6B4] text-white font-semibold text-base border border-[#5EEAD4]/40 shadow-[0_0_32px_rgba(22,139,138,0.42)] hover:shadow-[0_0_44px_rgba(45,212,191,0.58)] transition-all duration-200 cursor-pointer"
            >
              <span>{entering ? 'Opening CampusConnect...' : 'Explore CampusConnect'}</span>
              <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
            </motion.button>
          </motion.div>

          {/* 3 Feature Highlights */}
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.55 }}
            aria-label="Platform highlights"
            className="pt-10 grid grid-cols-1 md:grid-cols-3 gap-4 text-left"
          >
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.number}
                  className="rounded-[16px] bg-[#0D1B2E]/80 backdrop-blur-sm border border-[#1E3552] hover:border-[#2DD4BF]/45 p-5 transition-colors space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[#F1F5F9]">
                      <span className="font-mono text-[#2DD4BF] mr-1.5">
                        {item.number} —
                      </span>
                      {item.title}
                    </h2>
                    <div className="w-8 h-8 rounded-[10px] bg-[#133840]/80 border border-[#1F5E66] text-[#5EEAD4] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </motion.section>
        </main>

        {/* Minimalist Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.65 }}
          className="pt-6 border-t border-[#1A2E47] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#94A3B8]"
        >
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span className="font-medium text-[#CBD5E1]">
              Student Support &amp; Intelligent Routing Platform
            </span>
            <span className="hidden sm:inline text-[#36567A]">•</span>
            <span>Powered by CampusConnect AI</span>
          </div>
          <span className="text-[#64748B]">
            © 2026 CampusConnect AI. All rights reserved.
          </span>
        </motion.footer>
      </div>

      {/* Smooth Transition Overlay when launching /app */}
      <AnimatePresence>
        {entering && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-50 bg-[#071220] flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-3"
            >
              <BrandLogo size="hero" showSubtext={false} />
              <div className="w-36 h-1 rounded-full bg-[#172940] overflow-hidden">
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '0%' }}
                  transition={{ duration: 0.26, ease: 'easeOut' }}
                  className="h-full bg-[#2DD4BF]"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
