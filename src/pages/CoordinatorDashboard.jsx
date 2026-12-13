import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Inbox,
  Clock,
  GitPullRequest,
  ArrowRightLeft,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENT_BY_ID } from '../data/departments';
import { Badge, Button } from '../components/ui/Primitives';
import { AnalyticsCharts } from '../components/coordinator/AnalyticsCharts';
import {
  RequestDetailsPanel,
  getLaneBadgeMeta,
} from '../components/coordinator/RequestDetailsPanel';
import { UrgentEscalationsBanner } from '../components/coordinator/UrgentEscalationsBanner';

function AnimatedCounter({ value }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const duration = 380;
    const animate = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      setDisplay(Math.round(value * progress));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{display}</>;
}

function laneOrderRank(req) {
  if (req.lane === 'A') return 0;
  if (req.flaggedForHumanReview || req.urgency === 'High' || req.priority === 'High') return 1;
  if (req.lane === 'B') return 2;
  return 3;
}

export function CoordinatorDashboard() {
  const { requests } = useApp();
  const sortedRequests = [...requests].sort((a, b) => laneOrderRank(a) - laneOrderRank(b));
  const [selectedId, setSelectedId] = useState(
    () => sortedRequests[0]?.id || null
  );

  const selectedRequest =
    sortedRequests.find((r) => r.id === selectedId) || sortedRequests[0] || null;

  const awaitingReview = requests.filter(
    (r) => r.status === 'Request submitted' || r.status === 'Coordinator reviewed'
  ).length;
  const activeReferrals = requests.filter(
    (r) =>
      r.status === 'Referral accepted' || r.status === 'Appointment pending'
  ).length;
  const transfersPending = requests.filter(
    (r) => Boolean(r.pendingTransfer)
  ).length;

  const kpis = [
    {
      label: 'Total Requests',
      value: requests.length,
      isNum: true,
      icon: Inbox,
      accent: 'text-[#E2E8F0] bg-[#172940] border border-[#2C4666]',
    },
    {
      label: 'Awaiting Review',
      value: awaitingReview,
      isNum: true,
      icon: Clock,
      accent: 'text-[#5EEAD4] bg-[#133840] border border-[#1F5E66]',
    },
    {
      label: 'Active Referrals',
      value: activeReferrals,
      isNum: true,
      icon: CheckCircle2,
      accent: 'text-[#34D399] bg-[#10332A] border border-[#1D6B53]',
    },
    {
      label: 'Transfers Pending',
      value: transfersPending,
      isNum: true,
      icon: ArrowRightLeft,
      accent: 'text-[#FBBF24] bg-[#33250B] border border-[#6B4C12]',
    },
    {
      label: 'Avg First Response',
      value: '2.4 hrs',
      isNum: false,
      icon: GitPullRequest,
      accent: 'text-[#38BDF8] bg-[#102A43] border border-[#1E4E79]',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Top Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#F1F5F9]">
              Coordinator Operations Overview
            </h1>
            <Badge variant="demo">DEMO DATA – SIMULATED</Badge>
          </div>
          <p className="text-sm text-[#94A3B8] mt-0.5">
            Monitor incoming consented requests, initiate warm handoffs, and view anonymized demand across 12 departments.
          </p>
        </div>

        <Link to="/app/staff/requests">
          <Button variant="teal" size="sm">
            Open Full Request Queue
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>

      {/* Lane A Urgent Safety Escalations */}
      <UrgentEscalationsBanner />

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="cc-card p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#94A3B8]">
                  {kpi.label}
                </span>
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center ${kpi.accent}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-[#F1F5F9]">
                {kpi.isNum ? <AnimatedCounter value={kpi.value} /> : kpi.value}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                DEMO DATA – SIMULATED
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Incoming Queue + Live Review Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 cc-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[#243B55] flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#F1F5F9]">
                Incoming Requests Queue
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Click any request to inspect its lane routing summary, consented passport, and actions.
              </p>
            </div>
            <Link
              to="/app/staff/requests"
              className="text-xs font-semibold text-[#5EEAD4] hover:underline"
            >
              Filter all ({requests.length})
            </Link>
          </div>

          <div className="divide-y divide-[#243B55] max-h-[460px] overflow-y-auto">
            {sortedRequests.map((req) => {
              const dept = DEPARTMENT_BY_ID[req.departmentId];
              const isSelected = selectedRequest?.id === req.id;
              const laneMeta = getLaneBadgeMeta(req.lane);
              return (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => setSelectedId(req.id)}
                  className={`w-full text-left px-5 py-3.5 transition-colors flex flex-wrap items-center justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-[#133840]/50 border-l-4 border-l-[#2DD4BF]'
                      : 'hover:bg-[#172940]/60'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#5EEAD4]">
                        {req.id}
                      </span>
                      <Badge variant={laneMeta.variant}>{laneMeta.label}</Badge>
                      <span className="text-sm font-semibold text-[#F1F5F9]">
                        {req.studentName}
                      </span>
                    </div>
                    <p className="text-xs text-[#94A3B8] truncate">
                      {dept?.name} • {req.primaryNeed}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Badge
                      variant={
                        req.pendingTransfer
                          ? 'amber'
                          : req.status === 'Support received'
                          ? 'emerald'
                          : 'teal'
                      }
                    >
                      {req.status}
                    </Badge>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-5">
          {selectedRequest && (
            <RequestDetailsPanel key={selectedRequest.id} request={selectedRequest} />
          )}
        </div>
      </div>

      {/* Charts */}
      <AnalyticsCharts requests={requests} />
    </motion.div>
  );
}
