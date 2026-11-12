'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Activity,
  Calendar,
  Clock,
  Download,
  Filter,
  History,
  Search,
  Shield,
  User
} from 'lucide-react';
import { formatDateTime } from '@/lib/dateUtils';
import { AuditEventType, UserRole } from '@/types';

export function AuditLogScreen() {
  const { auditLogs, currentUser } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('ALL');
  const [selectedEventType, setSelectedEventType] = useState<string>('ALL');

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      if (selectedRole !== 'ALL' && log.userRole !== selectedRole) {
        return false;
      }
      if (selectedEventType !== 'ALL' && log.eventType !== selectedEventType) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        log.eventDetails.toLowerCase().includes(q) ||
        log.userName.toLowerCase().includes(q) ||
        log.patientNumber?.toLowerCase().includes(q) ||
        log.eventType.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, selectedRole, selectedEventType, searchQuery]);

  const eventTypes: AuditEventType[] = [
    'PATIENT_REGISTERED',
    'TEMPERATURE_RECORDED',
    'TEMPERATURE_CORRECTED',
    'DOCTOR_VISIT_COMPLETED',
    'DISCHARGE_RECOMMENDED',
    'DISCHARGE_CONFIRMED',
    'OUTCOME_RECORDED',
    'FEVER_THRESHOLD_CHANGED',
    'DEMO_DATA_RESET',
    'SECURITY_VIOLATION_BLOCKED'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-slate-100 text-slate-800 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
              Compliance & Traceability
            </span>
          </div>
          <h1 className="text-xl font-black text-slate-900">Facility Activity & Security Audit Trail</h1>
          <p className="text-xs text-slate-500 mt-1">
            Immutable log of clinical measurements, audited temperature corrections, physician rounds, and administrative actions.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200">
          <History className="h-4 w-4 text-blue-600" />
          <span>{auditLogs.length} Total Logged Events</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search audit details, staff name, patient ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 bg-white"
          >
            <option value="ALL">All Roles</option>
            <option value="NURSE">Nurse</option>
            <option value="DOCTOR">Doctor</option>
            <option value="ADMINISTRATOR">Administrator</option>
          </select>

          <select
            value={selectedEventType}
            onChange={(e) => setSelectedEventType(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 bg-white max-w-xs"
          >
            <option value="ALL">All Event Types</option>
            {eventTypes.map((et) => (
              <option key={et} value={et}>
                {et.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-100/70 text-slate-700 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Event Type</th>
                <th className="py-3 px-4">User & Role</th>
                <th className="py-3 px-4">Patient</th>
                <th className="py-3 px-4">Event Details & Audit Values</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No audit records match your query.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  return (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                        {formatDateTime(log.eventTimestamp)}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            log.eventType.includes('SECURITY')
                              ? 'bg-red-100 text-red-800 border border-red-200'
                              : log.eventType.includes('CORRECTED')
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : log.eventType.includes('TEMPERATURE')
                              ? 'bg-blue-100 text-blue-800'
                              : log.eventType.includes('DOCTOR')
                              ? 'bg-emerald-100 text-emerald-800'
                              : log.eventType.includes('DISCHARGE')
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {log.eventType.replace(/_/g, ' ')}
                        </span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-bold text-slate-900">{log.userName}</span>
                        <span className="block text-[10px] text-slate-400 font-semibold uppercase">
                          {log.userRole}
                        </span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        {log.patientNumber ? (
                          <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                            {log.patientNumber}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <p className="text-slate-800 font-medium">{log.eventDetails}</p>
                        {log.previousValue && log.updatedValue && (
                          <div className="mt-1 flex items-center gap-2 text-[11px] font-mono">
                            <span className="text-red-600 line-through">Prev: {log.previousValue}</span>
                            <span className="text-slate-400">&rarr;</span>
                            <span className="text-emerald-700 font-bold">New: {log.updatedValue}</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
