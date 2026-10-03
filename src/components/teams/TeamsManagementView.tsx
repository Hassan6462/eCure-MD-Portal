import React, { useState } from 'react';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate } from '../../lib/formatters';
import { Team, Practice, UserProfile } from '../../types';
import {
  Users,
  Building2,
  Crown,
  Plus,
  Edit2,
  Trash2,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Stethoscope,
  Laptop,
  Search,
  Filter,
  UserCheck,
  ChevronRight
} from 'lucide-react';
import { Modal } from '../common/Modal';

export const TeamsManagementView: React.FC = () => {
  const {
    teams,
    practices,
    createTeam,
    updateTeam,
    deleteTeam,
    assignPracticeToTeam,
    createPractice
  } = useOperations();
  const { allProfiles, role, user } = useAuth();

  const [activeTab, setActiveTab] = useState<'teams' | 'practices'>('teams');
  const [searchQuery, setSearchQuery] = useState('');

  // Team Modals State
  const [isCreateTeamOpen, setIsCreateTeamOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [teamName, setTeamName] = useState('');
  const [teamDept, setTeamDept] = useState('Cardiology & General Medicine');
  const [teamLeadId, setTeamLeadId] = useState('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [teamDescription, setTeamDescription] = useState('');
  const [teamError, setTeamError] = useState('');

  // Practice Modals State
  const [isAssignPracticeOpen, setIsAssignPracticeOpen] = useState(false);
  const [selectedPractice, setSelectedPractice] = useState<Practice | null>(null);
  const [targetTeamId, setTargetTeamId] = useState<string>('');

  const [isCreatePracticeOpen, setIsCreatePracticeOpen] = useState(false);
  const [practiceName, setPracticeName] = useState('');
  const [practiceSpecialty, setPracticeSpecialty] = useState('Cardiovascular Disease');
  const [practiceEhr, setPracticeEhr] = useState('AthenaHealth / AthenaCollector');
  const [practiceContact, setPracticeContact] = useState('');
  const [practiceEmail, setPracticeEmail] = useState('');
  const [practicePhone, setPracticePhone] = useState('');
  const [practiceAddress, setPracticeAddress] = useState('');
  const [practiceVolume, setPracticeVolume] = useState('350000');
  const [practiceError, setPracticeError] = useState('');

  const activeStaff = allProfiles.filter((p) => p.status === 'active');

  const openCreateTeamModal = () => {
    setTeamName('');
    setTeamDept('Cardiology & General Medicine');
    setTeamLeadId(activeStaff[0]?.id || '');
    setSelectedMemberIds([]);
    setTeamDescription('');
    setTeamError('');
    setIsCreateTeamOpen(true);
  };

  const openEditTeamModal = (t: Team) => {
    setEditingTeam(t);
    setTeamName(t.name);
    setTeamDept(t.department);
    setTeamLeadId(t.lead_id);
    setSelectedMemberIds(t.member_ids || []);
    setTeamDescription(t.description || '');
    setTeamError('');
  };

  const handleSaveTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) {
      setTeamError('Please provide a team title.');
      return;
    }
    if (!teamLeadId) {
      setTeamError('Every team must have an assigned Team Lead.');
      return;
    }

    if (editingTeam) {
      await updateTeam(editingTeam.id, {
        name: teamName.trim(),
        department: teamDept.trim(),
        lead_id: teamLeadId,
        member_ids: Array.from(new Set([teamLeadId, ...selectedMemberIds])),
        description: teamDescription.trim()
      });
      setEditingTeam(null);
    } else {
      await createTeam(
        teamName.trim(),
        teamDept.trim(),
        teamLeadId,
        selectedMemberIds,
        teamDescription.trim()
      );
      setIsCreateTeamOpen(false);
    }
  };

  const openAssignPracticeModal = (p: Practice) => {
    setSelectedPractice(p);
    setTargetTeamId(p.assigned_team_id || '');
    setIsAssignPracticeOpen(true);
  };

  const handleSavePracticeAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPractice) return;
    await assignPracticeToTeam(selectedPractice.id, targetTeamId ? targetTeamId : null);
    setIsAssignPracticeOpen(false);
    setSelectedPractice(null);
  };

  const handleCreatePracticeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!practiceName.trim()) {
      setPracticeError('Practice name is required.');
      return;
    }

    await createPractice({
      name: practiceName.trim(),
      specialty: practiceSpecialty.trim(),
      ehr_system: practiceEhr.trim(),
      contact_person: practiceContact.trim() || 'Clinical Practice Director',
      email: practiceEmail.trim() || 'billing@practice.org',
      phone: practicePhone.trim() || '+1 (555) 000-0000',
      address: practiceAddress.trim(),
      monthly_volume_avg: parseFloat(practiceVolume) || 250000,
      assigned_team_id: null,
      status: 'active'
    });

    setIsCreatePracticeOpen(false);
    setPracticeName('');
    setPracticeContact('');
    setPracticeEmail('');
  };

  const toggleMemberSelection = (userId: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  // Enriched teams with lead and practice details
  const enrichedTeams = teams.map((t) => {
    const leadProfile = allProfiles.find((p) => p.id === t.lead_id);
    const members = (t.member_ids || [])
      .map((id) => allProfiles.find((p) => p.id === id))
      .filter(Boolean) as UserProfile[];
    const assignedPractices = practices.filter((p) => p.assigned_team_id === t.id);

    return {
      ...t,
      lead_name: leadProfile?.full_name || 'Assigned Lead',
      lead_email: leadProfile?.email || '',
      lead_code: leadProfile?.employee_code || 'LEAD',
      members,
      assigned_practices: assignedPractices
    };
  });

  const filteredTeams = enrichedTeams.filter((t) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      t.name.toLowerCase().includes(q) ||
      t.department.toLowerCase().includes(q) ||
      (t.lead_name || '').toLowerCase().includes(q)
    );
  });

  const filteredPractices = practices.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.specialty.toLowerCase().includes(q) ||
      (p.ehr_system || '').toLowerCase().includes(q) ||
      (p.assigned_team_name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Teams & Practice Allocations
            </h1>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 font-semibold border border-sky-200 dark:border-sky-800">
              OPERATIONS GOVERNANCE
            </span>
          </div>
          <p className="text-xs mt-1 text-slate-500">
            Form operational billing units, designate certified Team Leads, and allocate client medical practices & EHRs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsCreatePracticeOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-slate-700 dark:text-slate-200"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <Building2 className="w-3.5 h-3.5 text-sky-500" />
            <span>Add Practice</span>
          </button>

          <button
            onClick={openCreateTeamModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-transform active:scale-95 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Plus className="w-4 h-4" />
            <span>Create New Team</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div
          className="p-4 rounded-2xl border"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-400">Operational Teams</span>
            <Users className="w-4 h-4 text-sky-500" />
          </div>
          <p className="text-2xl font-bold font-mono" style={{ color: 'var(--text-primary)' }}>
            {teams.length}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">With assigned team leads</p>
        </div>

        <div
          className="p-4 rounded-2xl border"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-400">Client Practices</span>
            <Building2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold font-mono" style={{ color: 'var(--text-primary)' }}>
            {practices.length}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Active hospital/clinic accounts</p>
        </div>

        <div
          className="p-4 rounded-2xl border"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-400">Allocated Practices</span>
            <CheckCircle2 className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-bold font-mono" style={{ color: 'var(--text-primary)' }}>
            {practices.filter((p) => p.assigned_team_id).length} / {practices.length}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Directly assigned to teams</p>
        </div>

        <div
          className="p-4 rounded-2xl border"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-400">Billing Specialists</span>
            <UserCheck className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold font-mono" style={{ color: 'var(--text-primary)' }}>
            {activeStaff.filter((s) => s.role === 'employee').length}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Certified coders & billers</p>
        </div>
      </div>

      {/* Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('teams')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'teams'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            All Teams ({teams.length})
          </button>

          <button
            onClick={() => setActiveTab('practices')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'practices'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Client Practices & Allocation ({practices.length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={`Search ${activeTab === 'teams' ? 'teams or leads...' : 'practices or EHRs...'}`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs outline-none"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          />
        </div>
      </div>

      {/* TAB 1: TEAMS VIEW */}
      {activeTab === 'teams' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredTeams.map((team) => (
            <div
              key={team.id}
              className="p-5 rounded-2xl border flex flex-col justify-between shadow-xs transition-all hover:shadow-md"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)'
              }}
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
                        {team.name}
                      </h3>
                    </div>
                    <span className="text-[11px] font-mono text-sky-600 dark:text-sky-400 font-medium">
                      {team.department}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditTeamModal(team)}
                      className="p-1.5 rounded-lg border text-slate-400 hover:text-sky-500 transition-colors cursor-pointer"
                      style={{ borderColor: 'var(--border-subtle)' }}
                      title="Edit Team & Lead"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteTeam(team.id)}
                      className="p-1.5 rounded-lg border text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                      style={{ borderColor: 'var(--border-subtle)' }}
                      title="Delete Team"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {team.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                    {team.description}
                  </p>
                )}

                {/* Team Lead Card */}
                <div
                  className="p-3.5 rounded-xl border mb-4 flex items-center justify-between"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)'
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 flex items-center justify-center shrink-0">
                      <Crown className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs" style={{ color: 'var(--text-primary)' }}>
                          {team.lead_name}
                        </span>
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-bold">
                          TEAM LEAD
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                        {team.lead_code} · {team.lead_email}
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                    Active Lead
                  </span>
                </div>

                {/* Team Members List */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono font-semibold uppercase text-slate-400">
                      Assigned Specialists ({team.members.length})
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {team.members.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)'
                        }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {m.full_name.split(',')[0]}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          ({m.employee_code})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Assigned Medical Practices */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono font-semibold uppercase text-slate-400">
                      Assigned Client Practices ({team.assigned_practices.length})
                    </span>
                  </div>

                  {team.assigned_practices.length === 0 ? (
                    <div
                      className="p-3 rounded-xl border border-dashed text-center text-xs text-slate-400"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      No practices assigned to this unit yet.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {team.assigned_practices.map((p) => (
                        <div
                          key={p.id}
                          className="p-2.5 rounded-xl border flex items-center justify-between text-xs"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-subtle)'
                          }}
                        >
                          <div className="flex items-center gap-2.5">
                            <Building2 className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                            <div>
                              <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                                {p.name}
                              </p>
                              <p className="text-[10px] font-mono text-slate-400">
                                {p.ehr_system || 'Standard EDI'} · {p.specialty}
                              </p>
                            </div>
                          </div>

                          <button
                            onClick={() => openAssignPracticeModal(p)}
                            className="text-[11px] font-mono text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                          >
                            Reassign
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Card Actions */}
              <div className="pt-4 mt-4 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                <span className="text-slate-400 font-mono text-[11px]">
                  Created {formatDate(team.created_at)}
                </span>

                <button
                  onClick={() => {
                    const unassignedPractice = practices.find((p) => !p.assigned_team_id);
                    if (unassignedPractice) {
                      openAssignPracticeModal(unassignedPractice);
                    } else if (practices[0]) {
                      openAssignPracticeModal(practices[0]);
                    }
                  }}
                  className="font-medium text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Allocate Practice to Team</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: PRACTICES ALLOCATION TABLE */}
      {activeTab === 'practices' && (
        <div
          className="rounded-2xl border overflow-hidden shadow-xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead
                className="bg-slate-50 dark:bg-slate-800/60 border-b font-mono uppercase text-[10px] text-slate-400 tracking-wider"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <tr>
                  <th className="py-3 px-5">Medical Practice</th>
                  <th className="py-3 px-5">Specialty</th>
                  <th className="py-3 px-5">EHR / Billing System</th>
                  <th className="py-3 px-5">Assigned Operational Team</th>
                  <th className="py-3 px-5 text-right">Avg Monthly Billed</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {filteredPractices.map((practice) => {
                  const assignedTeam = teams.find((t) => t.id === practice.assigned_team_id);
                  const lead = assignedTeam ? allProfiles.find((p) => p.id === assignedTeam.lead_id) : null;

                  return (
                    <tr
                      key={practice.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <Building2 className="w-4 h-4 text-sky-500 shrink-0" />
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                              {practice.name}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {practice.contact_person} · {practice.phone}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300">
                        {practice.specialty}
                      </td>

                      <td className="py-3.5 px-5 font-mono">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium border border-slate-200 dark:border-slate-700">
                          {practice.ehr_system || 'EDI Direct'}
                        </span>
                      </td>

                      <td className="py-3.5 px-5">
                        {assignedTeam ? (
                          <div>
                            <span className="font-semibold text-slate-900 dark:text-slate-100 block">
                              {assignedTeam.name}
                            </span>
                            <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono flex items-center gap-1 mt-0.5">
                              <Crown className="w-3 h-3" />
                              Lead: {lead?.full_name.split(',')[0] || 'Team Lead'}
                            </span>
                          </div>
                        ) : (
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/40 text-rose-600 border border-rose-200 dark:border-rose-900 font-semibold">
                            UNASSIGNED
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-5 text-right font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {formatCurrency(practice.monthly_volume_avg || 250000)}
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => openAssignPracticeModal(practice)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 border border-sky-200 dark:border-sky-800 transition-colors cursor-pointer"
                        >
                          {practice.assigned_team_id ? 'Change Team' : 'Assign Team'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: CREATE / EDIT TEAM */}
      <Modal
        isOpen={isCreateTeamOpen || !!editingTeam}
        onClose={() => {
          setIsCreateTeamOpen(false);
          setEditingTeam(null);
        }}
        title={editingTeam ? 'Edit Operational Team' : 'Form New Operational Team'}
        subtitle="Designate a Team Lead and allocate specialist members"
        maxWidth="lg"
      >
        <form onSubmit={handleSaveTeam} className="space-y-4 text-xs">
          {teamError && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {teamError}
            </div>
          )}

          <div>
            <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              Team Name
            </label>
            <input
              type="text"
              placeholder="e.g. Cardiology & Surgical Adjudication Unit"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border outline-none text-xs"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Department Focus
              </label>
              <select
                value={teamDept}
                onChange={(e) => setTeamDept(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <option value="Cardiology & General Medicine">Cardiology & General Medicine</option>
                <option value="Surgical & Oncology Specialties">Surgical & Oncology Specialties</option>
                <option value="Orthopedics & Physical Medicine">Orthopedics & Physical Medicine</option>
                <option value="Pediatrics & Adolescent Care">Pediatrics & Adolescent Care</option>
                <option value="Denials & Payer Adjudication">Denials & Payer Adjudication</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1 flex items-center gap-1 text-amber-600 dark:text-amber-400">
                <Crown className="w-3.5 h-3.5" />
                <span>Designate Team Lead</span>
              </label>
              <select
                value={teamLeadId}
                onChange={(e) => setTeamLeadId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none text-xs font-semibold"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                required
              >
                <option value="">Select Team Lead...</option>
                {activeStaff.map((staff) => (
                  <option key={staff.id} value={staff.id}>
                    {staff.full_name} ({staff.employee_code} · {staff.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Members Checkbox List */}
          <div>
            <label className="block font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
              Select Team Members
            </label>
            <div
              className="max-h-40 overflow-y-auto p-2.5 rounded-xl border space-y-1.5"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              {activeStaff.map((staff) => {
                const isSelected = selectedMemberIds.includes(staff.id) || teamLeadId === staff.id;
                const isLead = teamLeadId === staff.id;

                return (
                  <label
                    key={staff.id}
                    className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={isLead}
                        onChange={() => toggleMemberSelection(staff.id)}
                        className="rounded text-sky-600"
                      />
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {staff.full_name}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        ({staff.employee_code})
                      </span>
                    </div>

                    {isLead && (
                      <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
                        <Crown className="w-3 h-3" /> LEAD
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              Operational Scope & Responsibilities
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Manages outpatient cardiology encounters, NCCI modifier scrubbing, and electronic ERA posting."
              value={teamDescription}
              onChange={(e) => setTeamDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border outline-none text-xs resize-none"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => {
                setIsCreateTeamOpen(false);
                setEditingTeam(null);
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer text-slate-600 dark:text-slate-300"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              {editingTeam ? 'Save Changes' : 'Confirm & Form Team'}
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: ASSIGN PRACTICE TO TEAM */}
      <Modal
        isOpen={isAssignPracticeOpen}
        onClose={() => {
          setIsAssignPracticeOpen(false);
          setSelectedPractice(null);
        }}
        title="Assign Medical Practice to Operational Team"
        subtitle={`Select which specialized team will manage ${selectedPractice?.name || 'this practice'}`}
        maxWidth="md"
      >
        <form onSubmit={handleSavePracticeAssignment} className="space-y-4 text-xs">
          <div
            className="p-3 rounded-xl border flex items-center gap-3"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          >
            <Building2 className="w-5 h-5 text-sky-500 shrink-0" />
            <div>
              <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                {selectedPractice?.name}
              </p>
              <p className="text-[11px] font-mono text-slate-400">
                Specialty: {selectedPractice?.specialty} · EHR: {selectedPractice?.ehr_system}
              </p>
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              Assigned Operational Unit
            </label>
            <select
              value={targetTeamId}
              onChange={(e) => setTargetTeamId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border outline-none text-xs font-medium"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <option value="">-- Unassigned (Do not allocate) --</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} (Lead: {allProfiles.find((p) => p.id === t.lead_id)?.full_name.split(',')[0] || 'Lead'})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => setIsAssignPracticeOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer text-slate-600 dark:text-slate-300"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Save Allocation
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: ADD NEW MEDICAL PRACTICE */}
      <Modal
        isOpen={isCreatePracticeOpen}
        onClose={() => setIsCreatePracticeOpen(false)}
        title="Add Client Medical Practice"
        subtitle="Register healthcare facility, provider contact, and billing EHR"
        maxWidth="lg"
      >
        <form onSubmit={handleCreatePracticeSubmit} className="space-y-4 text-xs">
          {practiceError && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {practiceError}
            </div>
          )}

          <div>
            <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              Practice / Clinic Name
            </label>
            <input
              type="text"
              placeholder="e.g. Gotham Neurology & Spine Center"
              value={practiceName}
              onChange={(e) => setPracticeName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border outline-none text-xs"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Medical Specialty
              </label>
              <input
                type="text"
                placeholder="e.g. Neurology & Pain Management"
                value={practiceSpecialty}
                onChange={(e) => setPracticeSpecialty(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                required
              />
            </div>

            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                EHR / Practice Management System
              </label>
              <select
                value={practiceEhr}
                onChange={(e) => setPracticeEhr(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <option value="AthenaHealth / AthenaCollector">AthenaHealth / AthenaCollector</option>
                <option value="Kareo / Tebra Clinical">Kareo / Tebra Clinical</option>
                <option value="Epic Systems / Resolute">Epic Systems / Resolute</option>
                <option value="AdvancedMD / PM">AdvancedMD / PM</option>
                <option value="eClinicalWorks (eCW)">eClinicalWorks (eCW)</option>
                <option value="NextGen Healthcare">NextGen Healthcare</option>
                <option value="DrChrono EHR">DrChrono EHR</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Practice Contact Person
              </label>
              <input
                type="text"
                placeholder="Dr. Gregory Vance, MD"
                value={practiceContact}
                onChange={(e) => setPracticeContact(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>

            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Billing Contact Email
              </label>
              <input
                type="email"
                placeholder="billing@practice.org"
                value={practiceEmail}
                onChange={(e) => setPracticeEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Practice Phone Number
              </label>
              <input
                type="text"
                placeholder="+1 (555) 000-0000"
                value={practicePhone}
                onChange={(e) => setPracticePhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>

            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Estimated Monthly Billing Volume ($)
              </label>
              <input
                type="number"
                placeholder="350000"
                value={practiceVolume}
                onChange={(e) => setPracticeVolume(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => setIsCreatePracticeOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer text-slate-600 dark:text-slate-300"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Save Practice
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
