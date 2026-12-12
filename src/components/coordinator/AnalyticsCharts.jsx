import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { DEPARTMENTS, DEPARTMENT_BY_ID } from '../../data/departments';
import { Badge } from '../ui/Primitives';

const CHART_COLORS = ['#2DD4BF', '#38BDF8', '#34D399', '#818CF8', '#FBBF24', '#94A3B8'];

const DARK_TOOLTIP_STYLE = {
  backgroundColor: '#0E1A2B',
  border: '1px solid #2C4666',
  borderRadius: '10px',
  color: '#F1F5F9',
  fontSize: '12px',
};

const TREND_DATA = [
  { week: 'Wk 1', referrals: 18, transfers: 4, resolved: 14 },
  { week: 'Wk 2', referrals: 24, transfers: 5, resolved: 19 },
  { week: 'Wk 3', referrals: 29, transfers: 6, resolved: 25 },
  { week: 'Wk 4', referrals: 34, transfers: 4, resolved: 30 },
  { week: 'Current', referrals: 38, transfers: 3, resolved: 34 },
];

export function AnalyticsCharts({ requests, compact = false }) {
  const deptCounts = useMemo(() => {
    const map = {};
    for (const r of requests) {
      const name = DEPARTMENT_BY_ID[r.departmentId]?.shortName || r.departmentId;
      map[name] = (map[name] || 0) + 1;
    }
    return Object.entries(map).map(([name, count]) => ({ name, count }));
  }, [requests]);

  const categoryCounts = useMemo(() => {
    const map = {};
    for (const r of requests) {
      const cat = DEPARTMENT_BY_ID[r.departmentId]?.category || 'Other';
      map[cat] = (map[cat] || 0) + 1;
    }
    return Object.entries(map).map(([category, count]) => ({ category, count }));
  }, [requests]);

  const statusDistribution = useMemo(() => {
    const map = {};
    for (const r of requests) {
      map[r.status] = (map[r.status] || 0) + 1;
    }
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [requests]);

  const capacityData = useMemo(
    () =>
      DEPARTMENTS.slice(0, 8).map((d) => ({
        name: d.shortName,
        capacity: d.demoCapacityPct,
      })),
    []
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Requests by Department */}
        <div className="cc-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#F1F5F9]">
                1. Requests by Department
              </h3>
              <p className="text-xs text-[#94A3B8]">
                Aggregate volume only • No personal identifiers
              </p>
            </div>
            <Badge variant="demo">DEMO DATA</Badge>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptCounts} margin={{ top: 8, right: 12, left: -16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#243B55" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                <Bar dataKey="count" fill="#2DD4BF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Request Status Distribution */}
        <div className="cc-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#F1F5F9]">
                2. Request Status Distribution
              </h3>
              <p className="text-xs text-[#94A3B8]">Live demo pipeline stages</p>
            </div>
            <Badge variant="demo">DEMO DATA</Badge>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={3}
                  stroke="#122033"
                >
                  {statusDistribution.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={CHART_COLORS[idx % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#CBD5E1' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {!compact && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 3. Request Categories */}
          <div className="cc-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#F1F5F9]">
                3. Support Categories
              </h3>
              <Badge variant="demo">SIMULATED</Badge>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryCounts}
                  layout="vertical"
                  margin={{ top: 4, right: 12, left: 20, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#243B55" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={100}
                    tick={{ fontSize: 10, fill: '#CBD5E1' }}
                  />
                  <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                  <Bar dataKey="count" fill="#38BDF8" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 4. Department Capacity */}
          <div className="cc-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#F1F5F9]">
                4. Simulated Dept Capacity (%)
              </h3>
              <Badge variant="demo">SIMULATED</Badge>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={capacityData} margin={{ top: 8, right: 8, left: -18, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#243B55" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                  <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                  <Bar dataKey="capacity" fill="#818CF8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 5. Referral & Transfer Trends */}
          <div className="cc-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#F1F5F9]">
                5. Referral &amp; Transfer Trends
              </h3>
              <Badge variant="demo">SIMULATED</Badge>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={TREND_DATA} margin={{ top: 8, right: 8, left: -18, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#243B55" />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
                  <Tooltip contentStyle={DARK_TOOLTIP_STYLE} />
                  <Area
                    type="monotone"
                    dataKey="referrals"
                    stroke="#2DD4BF"
                    fill="#133840"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="transfers"
                    stroke="#FBBF24"
                    fill="#33250B"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
