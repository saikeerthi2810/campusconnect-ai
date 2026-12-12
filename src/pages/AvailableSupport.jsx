import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ArrowRight, BookOpen, Shield, Clock } from 'lucide-react';
import { DEPARTMENTS } from '../data/departments';
import { analyzeConcerns } from '../services/routingService';
import { useApp } from '../context/AppContext';
import { Badge, Button } from '../components/ui/Primitives';

export function AvailableSupport() {
  const navigate = useNavigate();
  const { startNewJourney } = useApp();
  const [query, setQuery] = useState('');

  const filtered = DEPARTMENTS.filter(
    (d) =>
      d.name.toLowerCase().includes(query.toLowerCase()) ||
      d.category.toLowerCase().includes(query.toLowerCase()) ||
      d.description.toLowerCase().includes(query.toLowerCase())
  );

  const handleStartWithDept = (deptId) => {
    const analysis = analyzeConcerns({ selectedDepartmentId: deptId });
    startNewJourney({
      analysis,
      selectedDepartmentId: deptId,
      additionalDepartmentIds: [],
    });
    navigate('/app/student/mapping');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <Badge variant="teal">Anonymous Browsing • No Details Required</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
            All 12 University Support Services (Demo)
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Explore what each team helps with before deciding to share anything. Simulated wait times and sample resources are shown transparently.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search support services..."
            aria-label="Search support services"
            className="w-full pl-10 pr-4 py-2.5 rounded-[11px] bg-[#122033] border border-[#243B55] text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#2DD4BF] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((dept) => (
          <div
            key={dept.id}
            className="cc-card cc-card-hover p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant={dept.laneDefault === 'A' ? 'red' : dept.laneDefault === 'C' ? 'emerald' : 'navy'}>
                  Lane {dept.laneDefault}
                </Badge>
                {dept.isConfidential && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5EEAD4]">
                    <Shield className="w-3 h-3" /> Confidential
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-base font-bold text-[#F1F5F9]">{dept.name}</h2>
                <p className="text-xs font-medium text-[#2DD4BF]">{dept.category}</p>
              </div>

              <p className="text-xs text-[#94A3B8] leading-relaxed">
                {dept.description}
              </p>

              <div className="pt-2 space-y-1 text-xs text-[#CBD5E1]">
                <div className="flex items-center gap-1.5 text-[#94A3B8]">
                  <Clock className="w-3.5 h-3.5 text-[#2DD4BF]" />
                  <span>Typical wait (demo): {dept.avgWaitLabel}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[#94A3B8]">
                  <BookOpen className="w-3.5 h-3.5 text-[#2DD4BF]" />
                  <span>{dept.resources[0]?.title}</span>
                </div>
              </div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => handleStartWithDept(dept.id)}
            >
              Connect with {dept.shortName}
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
