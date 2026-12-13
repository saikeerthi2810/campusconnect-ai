import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS, DEPARTMENT_BY_ID } from '../data/departments';
import { Badge, EmptyState } from '../components/ui/Primitives';
import {
  RequestDetailsPanel,
  getLaneBadgeMeta,
} from '../components/coordinator/RequestDetailsPanel';
import { UrgentEscalationsBanner } from '../components/coordinator/UrgentEscalationsBanner';

function laneRank(req) {
  if (req.lane === 'A') return 0;
  if (req.flaggedForHumanReview || req.urgency === 'High' || req.priority === 'High') return 1;
  if (req.lane === 'B') return 2;
  return 3;
}

export function RequestQueue() {
  const { requests } = useApp();
  const [searchParams] = useSearchParams();
  const highlightParam = searchParams.get('highlight');

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [laneFilter, setLaneFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(
    () => highlightParam || requests[0]?.id || null
  );

  const filtered = useMemo(() => {
    return requests
      .filter((r) => {
        const matchesSearch =
          !search.trim() ||
          r.id.toLowerCase().includes(search.toLowerCase()) ||
          r.studentName.toLowerCase().includes(search.toLowerCase()) ||
          r.primaryNeed.toLowerCase().includes(search.toLowerCase());
        const matchesDept = deptFilter === 'all' || r.departmentId === deptFilter;
        const matchesLane = laneFilter === 'all' || r.lane === laneFilter;
        const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
        return matchesSearch && matchesDept && matchesLane && matchesStatus;
      })
      .sort((a, b) => laneRank(a) - laneRank(b));
  }, [deptFilter, laneFilter, requests, search, statusFilter]);

  const selectedRequest =
    requests.find((r) => r.id === selectedId) || filtered[0] || null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#F1F5F9]">
              Incoming Requests Queue
            </h1>
            <Badge variant="demo">DEMO DATA – SIMULATED</Badge>
          </div>
          <p className="text-sm text-[#94A3B8]">
            Review student-consented requests by Stepped-Care Lane (A / B / C), urgency, and routing reason.
          </p>
        </div>
      </div>

      {/* Urgent Lane A Escalations */}
      <UrgentEscalationsBanner />

      {/* Filters */}
      <div className="cc-card p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Request ID, student, or need..."
            className="w-full pl-9 pr-3 py-2 rounded-[10px] border border-[#2C4666] bg-[#0E1A2B] text-sm text-[#F1F5F9] placeholder:text-[#64748B]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Filter className="w-4 h-4 text-[#94A3B8]" />
          <select
            value={laneFilter}
            onChange={(e) => setLaneFilter(e.target.value)}
            aria-label="Filter by lane"
            className="px-3 py-2 rounded-[10px] border border-[#2C4666] text-xs font-medium bg-[#0E1A2B] text-[#F1F5F9]"
          >
            <option value="all">All Lanes</option>
            <option value="A">LANE A – URGENT</option>
            <option value="B">LANE B – PERSON SOON</option>
            <option value="C">LANE C – START NOW</option>
          </select>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter by department"
            className="px-3 py-2 rounded-[10px] border border-[#2C4666] text-xs font-medium bg-[#0E1A2B] text-[#F1F5F9]"
          >
            <option value="all">All 12 Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="px-3 py-2 rounded-[10px] border border-[#2C4666] text-xs font-medium bg-[#0E1A2B] text-[#F1F5F9]"
          >
            <option value="all">All Statuses</option>
            <option value="Request submitted">Request submitted</option>
            <option value="Coordinator reviewed">Coordinator reviewed</option>
            <option value="Awaiting transfer approval">Awaiting transfer approval</option>
            <option value="Referral accepted">Referral accepted</option>
            <option value="Appointment pending">Appointment pending</option>
            <option value="Support received">Support received</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching requests"
          description="Try clearing your lane, department, or status filter."
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 cc-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0E1A2B] border-b border-[#243B55] text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                    <th className="py-3 px-4">Request ID</th>
                    <th className="py-3 px-4">Lane</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#243B55] text-xs">
                  {filtered.map((req) => {
                    const dept = DEPARTMENT_BY_ID[req.departmentId];
                    const selected = selectedRequest?.id === req.id;
                    const laneMeta = getLaneBadgeMeta(req.lane);
                    return (
                      <tr
                        key={req.id}
                        onClick={() => setSelectedId(req.id)}
                        className={`cursor-pointer transition-colors ${
                          selected ? 'bg-[#133840]/55' : 'hover:bg-[#172940]/60'
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-[#5EEAD4] whitespace-nowrap">
                          {req.id}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <Badge variant={laneMeta.variant}>{laneMeta.label}</Badge>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-[#F1F5F9] whitespace-nowrap">
                          {req.studentName}
                          {req.flaggedForHumanReview && (
                            <span className="ml-1.5 inline-block w-2 h-2 rounded-full bg-[#F87171]" title="Flagged for faster human review" />
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-[#CBD5E1] whitespace-nowrap">
                          {dept?.shortName}
                        </td>
                        <td className="py-3.5 px-4 text-[#94A3B8] max-w-[160px] truncate">
                          {req.primaryNeed}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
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
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="xl:col-span-5">
            {selectedRequest && (
              <RequestDetailsPanel key={selectedRequest.id} request={selectedRequest} />
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}
