import React, { useState, useRef } from 'react';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { TeamTask, Team, UserProfile } from '../../types';
import * as XLSX from 'xlsx';
import {
  Users,
  Building2,
  Crown,
  Plus,
  Upload,
  Download,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileSpreadsheet,
  Filter,
  Search,
  Phone,
  Mail,
  Calendar,
  Check,
  Trash2,
  ChevronRight,
  TrendingUp,
  Sparkles,
  UserCheck
} from 'lucide-react';
import { Modal } from '../common/Modal';

export const MyTeamView: React.FC = () => {
  const { teams, teamTasks, createTeamTask, createTeamTasksBatch, updateTeamTaskStatus, deleteTeamTask, attendanceRecords } = useOperations();
  const { user, allProfiles, role } = useAuth();

  // Find user's assigned team, or default to first team for superadmin
  const userTeam = teams.find(
    (t) => t.id === user?.team_id || t.member_ids.includes(user?.id || '') || t.lead_id === user?.id
  ) || teams[0];

  const [selectedTeamId, setSelectedTeamId] = useState<string>(userTeam?.id || teams[0]?.id || '');
  const activeTeam = teams.find((t) => t.id === selectedTeamId) || teams[0];

  // Filters & State
  const [taskFilter, setTaskFilter] = useState<'all' | 'my' | 'pending' | 'in_progress' | 'completed'>('all');
  const [taskSearch, setTaskSearch] = useState('');

  // Modals
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const [isSingleTaskModalOpen, setIsSingleTaskModalOpen] = useState(false);

  // Single Task Form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [assignedToId, setAssignedToId] = useState('');
  const [priority, setPriority] = useState<'low' | 'normal' | 'high' | 'urgent'>('normal');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [formError, setFormError] = useState('');

  // Excel Upload State
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [parsedTasks, setParsedTasks] = useState<Array<{
    task_title: string;
    description: string;
    assigned_to: string;
    assigned_to_name: string;
    priority: 'low' | 'normal' | 'high' | 'urgent';
    due_date: string;
  }>>([]);
  const [excelError, setExcelError] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Team Lead Check
  const isTeamLeadOrManager =
    role === 'superadmin' ||
    role === 'admin' ||
    activeTeam?.lead_id === user?.id;

  // Resolve members of the active team
  const teamMembers = allProfiles.filter((p) =>
    activeTeam?.member_ids?.includes(p.id) || activeTeam?.lead_id === p.id
  );

  const teamLead = allProfiles.find((p) => p.id === activeTeam?.lead_id);

  // Active Team's Tasks
  const currentTeamTasks = teamTasks.filter((t) => t.team_id === activeTeam?.id);

  const filteredTasks = currentTeamTasks.filter((t) => {
    if (taskFilter === 'my') {
      if (t.assigned_to !== user?.id) return false;
    } else if (taskFilter !== 'all') {
      if (t.status !== taskFilter) return false;
    }

    if (taskSearch.trim()) {
      const q = taskSearch.toLowerCase();
      const matchTitle = t.task_title.toLowerCase().includes(q);
      const matchDesc = (t.description || '').toLowerCase().includes(q);
      const matchAssignee = (t.assigned_to_name || '').toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchAssignee) return false;
    }

    return true;
  });

  const completedCount = currentTeamTasks.filter((t) => t.status === 'completed').length;
  const completionPercentage = currentTeamTasks.length > 0
    ? Math.round((completedCount / currentTeamTasks.length) * 100)
    : 0;

  // Today date for attendance lookup
  const todayStr = new Date().toISOString().slice(0, 10);

  // Excel Parser Function
  const handleExcelFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setExcelFile(file);
    setExcelError('');

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data: any[] = XLSX.utils.sheet_to_json(ws);

        if (!data || data.length === 0) {
          setExcelError('The uploaded spreadsheet contains no rows.');
          return;
        }

        const validParsed: any[] = [];

        data.forEach((row, idx) => {
          // Flexible key lookup
          const title = row['Task'] || row['Task Title'] || row['Title'] || row['Task Name'] || row['task_title'] || row['Subject'] || `Task #${idx + 1}`;
          const desc = row['Description'] || row['Details'] || row['Notes'] || row['description'] || '';
          const assigneeStr = String(row['Assignee'] || row['Assigned To'] || row['Employee'] || row['Name'] || row['Member'] || row['Email'] || '').trim().toLowerCase();
          const prioInput = String(row['Priority'] || row['Urgency'] || 'normal').toLowerCase();
          const rawDate = row['Due Date'] || row['Deadline'] || row['Date'] || todayStr;

          // Match member
          const matchedMember = teamMembers.find((m) =>
            m.full_name.toLowerCase().includes(assigneeStr) ||
            m.email.toLowerCase() === assigneeStr ||
            m.employee_code.toLowerCase() === assigneeStr
          ) || teamMembers[0] || user;

          const prio: 'low' | 'normal' | 'high' | 'urgent' =
            prioInput.includes('urg') ? 'urgent' :
            prioInput.includes('high') ? 'high' :
            prioInput.includes('low') ? 'low' : 'normal';

          validParsed.push({
            task_title: String(title).trim(),
            description: String(desc).trim(),
            assigned_to: matchedMember?.id || user?.id || '',
            assigned_to_name: matchedMember?.full_name || user?.full_name || 'Team Member',
            priority: prio,
            due_date: String(rawDate).slice(0, 10)
          });
        });

        setParsedTasks(validParsed);
      } catch (err: any) {
        setExcelError('Could not parse spreadsheet. Please verify format (.xlsx, .xls, .csv).');
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleDownloadSampleExcel = () => {
    const sampleData = [
      {
        'Task Title': 'Review Outpatient E/M Modifiers',
        'Description': 'Verify modifier 25 and 59 on outpatient encounters.',
        'Assignee': teamMembers[0]?.full_name || 'Medical Billing Specialist',
        'Priority': 'High',
        'Due Date': todayStr
      },
      {
        'Task Title': 'Reconcile AthenaHealth ERA Remittance',
        'Description': 'Match clearinghouse checks against daily clinical deposits.',
        'Assignee': teamMembers[1]?.full_name || teamMembers[0]?.full_name || 'Clinical Associate',
        'Priority': 'Urgent',
        'Due Date': todayStr
      },
      {
        'Task Title': 'Pediatric Vaccine Administration CPT Check',
        'Description': 'Confirm state immunization codes for pediatric clinic.',
        'Assignee': teamMembers[2]?.full_name || teamMembers[0]?.full_name || 'Staff Member',
        'Priority': 'Normal',
        'Due Date': todayStr
      }
    ];

    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'DailyTasks');
    XLSX.writeFile(wb, `eCure_Team_Daily_Tasks_Template_${todayStr}.xlsx`);
  };

  const handleConfirmBatchUpload = async () => {
    if (parsedTasks.length === 0) return;
    setIsImporting(true);
    try {
      const payload = parsedTasks.map((pt) => ({
        team_id: activeTeam.id,
        task_title: pt.task_title,
        description: pt.description,
        assigned_to: pt.assigned_to,
        assigned_to_name: pt.assigned_to_name,
        assigned_by: user?.id || '',
        assigned_by_name: user?.full_name || 'Team Lead',
        due_date: pt.due_date,
        priority: pt.priority,
        status: 'pending' as const,
        file_attachment_name: excelFile?.name || 'Spreadsheet Tasks'
      }));

      await createTeamTasksBatch(payload);
      setIsExcelModalOpen(false);
      setParsedTasks([]);
      setExcelFile(null);
    } finally {
      setIsImporting(false);
    }
  };

  const handleCreateSingleTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) {
      setFormError('Task title is required.');
      return;
    }
    const assignee = allProfiles.find((p) => p.id === assignedToId) || user;

    await createTeamTask({
      team_id: activeTeam.id,
      task_title: taskTitle.trim(),
      description: taskDesc.trim(),
      assigned_to: assignee?.id || user?.id || '',
      assigned_to_name: assignee?.full_name || user?.full_name || '',
      assigned_by: user?.id || '',
      assigned_by_name: user?.full_name || 'Team Lead',
      due_date: dueDate,
      priority,
      status: 'pending'
    });

    setTaskTitle('');
    setTaskDesc('');
    setIsSingleTaskModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Team Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 font-mono">
              Collaborative Workspace
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs text-slate-500 font-medium">Daily Task Operations</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            My Team & Daily Tasks
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Real-time team directory, lead task dispatching, spreadsheet imports, and milestone completion tracking.
          </p>
        </div>

        {/* Team Selector (For Superadmin, Admin, or Multi-team members) */}
        {teams.length > 1 && (role === 'superadmin' || role === 'admin') && (
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-500 whitespace-nowrap">Active Team:</label>
            <select
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              className="px-3 py-2 rounded-xl border text-xs font-semibold focus:ring-2 focus:ring-sky-500 outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            >
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Team Overview Card */}
      <div
        className="p-5 rounded-2xl border shadow-xs"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b pb-4 mb-4" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{activeTeam?.name}</h2>
                <p className="text-xs text-slate-500">{activeTeam?.department}</p>
              </div>
            </div>
            {activeTeam?.description && (
              <p className="text-xs text-slate-500 mt-2.5 max-w-2xl leading-relaxed">
                {activeTeam.description}
              </p>
            )}
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-4 sm:gap-6 self-start lg:self-auto">
            <div className="text-center sm:text-left">
              <span className="text-[11px] text-slate-400 block font-mono">Members</span>
              <span className="text-lg font-bold font-mono text-slate-800 dark:text-slate-200">{teamMembers.length} Staff</span>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
            <div className="text-center sm:text-left">
              <span className="text-[11px] text-slate-400 block font-mono">Today's Progress</span>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">{completionPercentage}%</span>
                <span className="text-xs text-slate-400 font-mono">({completedCount}/{currentTeamTasks.length})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Team Lead Highlight */}
        {teamLead && (
          <div className="p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs" style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={teamLead.avatar_url || '/src/assets/images/avatar_superadmin_1790934834073.jpg'}
                  alt={teamLead.full_name}
                  className="w-10 h-10 rounded-full object-cover border"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 rounded-full text-white flex items-center justify-center shadow-xs" title="Team Lead">
                  <Crown className="w-2.5 h-2.5" />
                </span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-900 dark:text-slate-100">{teamLead.full_name}</span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 uppercase font-mono">
                    Team Lead
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-0.5">
                  <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-slate-400" /> {teamLead.email}</span>
                  {teamLead.phone && (
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> {teamLead.phone}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 flex items-center gap-2 self-end sm:self-auto font-mono">
              <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Shift: {teamLead.shift_start?.slice(0, 5)} EST</span>
            </div>
          </div>
        )}
      </div>

      {/* Team Members Roster */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Users className="w-4 h-4 text-sky-500" />
            <span>Assigned Team Members ({teamMembers.length})</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {teamMembers.map((member) => {
            const memberAttendance = attendanceRecords.find(
              (a) => a.user_id === member.id && a.date === todayStr
            );
            const isSelf = member.id === user?.id;

            return (
              <div
                key={member.id}
                className={`p-4 rounded-2xl border transition-all text-xs flex flex-col justify-between ${
                  isSelf ? 'ring-2 ring-sky-500/40' : ''
                }`}
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                <div className="flex items-start gap-3">
                  <img
                    src={member.avatar_url || '/src/assets/images/avatar_specialist_1790934863353.jpg'}
                    alt={member.full_name}
                    className="w-10 h-10 rounded-full object-cover border shrink-0"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold truncate text-slate-900 dark:text-slate-100">{member.full_name}</span>
                      {isSelf && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-sky-500 text-white font-bold shrink-0">
                          YOU
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">{member.employee_code} · {member.role.toUpperCase()}</p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{member.email}</p>
                  </div>
                </div>

                <div className="mt-3.5 pt-3 border-t flex items-center justify-between text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center gap-1.5 text-slate-500 truncate">
                    <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{member.phone || 'No phone recorded'}</span>
                  </div>

                  {/* Attendance status for today */}
                  <span
                    className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                      memberAttendance?.check_out_at
                        ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        : memberAttendance
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {memberAttendance?.check_out_at
                      ? 'Completed Shift'
                      : memberAttendance
                      ? `Checked In (${memberAttendance.status})`
                      : 'Pending Check-In'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily Tasks Section */}
      <div
        className="p-5 rounded-2xl border space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        {/* Section Header & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-sky-500" />
              <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                Daily Team Tasks
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Tasks assigned by Team Lead. Upload spreadsheets or mark progress in real time.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {isTeamLeadOrManager && (
              <>
                <button
                  onClick={handleDownloadSampleExcel}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                  title="Download sample Excel task sheet"
                >
                  <Download className="w-3.5 h-3.5 text-slate-400" />
                  <span>Sample Template</span>
                </button>

                <button
                  onClick={() => setIsExcelModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-xs hover:opacity-95 transition-all cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Task Sheet (Excel)</span>
                </button>

                <button
                  onClick={() => {
                    setTaskTitle('');
                    setTaskDesc('');
                    setAssignedToId(teamMembers[0]?.id || user?.id || '');
                    setFormError('');
                    setIsSingleTaskModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  <Plus className="w-3.5 h-3.5 text-sky-500" />
                  <span>Add Task</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Daily Task Completion</span>
            <span className="font-mono text-slate-500">{completedCount} of {currentTeamTasks.length} tasks completed ({completionPercentage}%)</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${completionPercentage}%`,
                backgroundColor: completionPercentage === 100 ? '#10b981' : 'var(--accent-primary)'
              }}
            />
          </div>
        </div>

        {/* Task Filters & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 text-xs">
            {[
              { id: 'all', label: 'All Team Tasks' },
              { id: 'my', label: 'Assigned To Me' },
              { id: 'pending', label: 'Pending' },
              { id: 'in_progress', label: 'In Progress' },
              { id: 'completed', label: 'Completed' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setTaskFilter(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  taskFilter === tab.id
                    ? 'bg-sky-500 text-white font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search daily tasks..."
              value={taskSearch}
              onChange={(e) => setTaskSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs bg-transparent outline-none focus:ring-2 focus:ring-sky-500"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
          </div>
        </div>

        {/* Task List */}
        <div className="space-y-2.5 pt-2">
          {filteredTasks.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 rounded-2xl border border-dashed" style={{ borderColor: 'var(--border-subtle)' }}>
              <FileSpreadsheet className="w-8 h-8 text-slate-300 mx-auto mb-2 opacity-50" />
              <p className="font-semibold text-slate-600 dark:text-slate-400">No tasks match the active filter</p>
              <p className="text-[11px] text-slate-400 mt-1">
                {isTeamLeadOrManager ? 'Click "Upload Task Sheet (Excel)" or "Add Task" to assign work.' : 'Your team lead has not assigned tasks under this filter.'}
              </p>
            </div>
          ) : (
            filteredTasks.map((t) => {
              const isAssignedToUser = t.assigned_to === user?.id;
              const isCompleted = t.status === 'completed';

              return (
                <div
                  key={t.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                    isCompleted ? 'opacity-70 bg-slate-50/50 dark:bg-slate-900/30' : ''
                  }`}
                  style={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderColor: 'var(--border-subtle)'
                  }}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    {/* Checkbox / 1-Click Status Button */}
                    <button
                      type="button"
                      onClick={() => updateTeamTaskStatus(t.id, isCompleted ? 'in_progress' : 'completed')}
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition-transform active:scale-90 cursor-pointer ${
                        isCompleted
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'hover:border-sky-500 text-transparent border-slate-300 dark:border-slate-700'
                      }`}
                      title={isCompleted ? 'Click to mark incomplete' : 'Click to mark as DONE'}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`font-semibold text-xs leading-snug ${
                            isCompleted ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {t.task_title}
                        </span>

                        {/* Priority Badge */}
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                            t.priority === 'urgent'
                              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                              : t.priority === 'high'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                              : 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20'
                          }`}
                        >
                          {t.priority}
                        </span>

                        {/* Status Badge */}
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                            t.status === 'completed'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                              : t.status === 'in_progress'
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {t.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>

                      {t.description && (
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                          {t.description}
                        </p>
                      )}

                      <div className="flex items-center gap-4 text-[11px] text-slate-400 mt-2 flex-wrap font-mono">
                        <span>Assigned to: <strong className="text-slate-700 dark:text-slate-300">{t.assigned_to_name}</strong></span>
                        {t.due_date && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" /> Due: {t.due_date}
                          </span>
                        )}
                        {t.file_attachment_name && (
                          <span className="text-sky-500 flex items-center gap-1">
                            <FileSpreadsheet className="w-3 h-3" /> {t.file_attachment_name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                      type="button"
                      onClick={() => updateTeamTaskStatus(t.id, isCompleted ? 'pending' : 'completed')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isCompleted
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20'
                          : 'bg-sky-500 text-white hover:opacity-90'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isCompleted ? 'Done' : 'Mark Done'}</span>
                    </button>

                    {isTeamLeadOrManager && (
                      <button
                        type="button"
                        onClick={() => deleteTeamTask(t.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Delete task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Excel Sheet Upload Modal */}
      <Modal
        isOpen={isExcelModalOpen}
        onClose={() => {
          setIsExcelModalOpen(false);
          setParsedTasks([]);
          setExcelFile(null);
        }}
        title="Upload Daily Tasks Sheet (Excel / CSV)"
        subtitle="Team leads can upload bulk daily assignments. Columns: Task Title, Description, Assignee, Priority, Due Date."
        maxWidth="lg"
      >
        <div className="space-y-4 text-xs">
          {excelError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{excelError}</span>
            </div>
          )}

          {/* File Drag / Drop / Picker */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="p-8 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center cursor-pointer transition-colors hover:border-sky-500"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          >
            <FileSpreadsheet className="w-10 h-10 text-sky-500 mb-2" />
            <h4 className="font-semibold text-xs text-slate-800 dark:text-slate-200">
              {excelFile ? excelFile.name : 'Select or drop daily task spreadsheet'}
            </h4>
            <p className="text-[11px] text-slate-400 mt-1">Supports Microsoft Excel (.xlsx, .xls) and CSV (.csv) files</p>
            <span className="mt-3 px-3 py-1.5 rounded-xl border text-xs font-semibold bg-white dark:bg-slate-800 shadow-2xs">
              Browse Computer
            </span>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleExcelFileSelect}
              accept=".xlsx,.xls,.csv"
              className="hidden"
            />
          </div>

          {/* Parsed Preview Table */}
          {parsedTasks.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between font-semibold">
                <span>Detected Tasks ({parsedTasks.length} rows found)</span>
                <span className="text-[11px] text-emerald-600 font-mono">Ready to import</span>
              </div>

              <div className="max-h-56 overflow-y-auto rounded-xl border divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {parsedTasks.map((pt, idx) => (
                  <div key={idx} className="p-2.5 flex items-center justify-between gap-3 text-[11px]">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold truncate">{pt.task_title}</p>
                      <p className="text-[10px] text-slate-400 truncate">{pt.description || 'No description'}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 font-mono text-[10px]">
                      <span className="text-slate-600 dark:text-slate-300">To: {pt.assigned_to_name}</span>
                      <span className="uppercase font-bold text-sky-600">{pt.priority}</span>
                      <span className="text-slate-400">{pt.due_date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={handleDownloadSampleExcel}
              className="text-xs text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Blank Template</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsExcelModalOpen(false)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={parsedTasks.length === 0 || isImporting}
                onClick={handleConfirmBatchUpload}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-xs disabled:opacity-50 transition-all cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                {isImporting ? 'Importing Tasks...' : `Confirm & Import ${parsedTasks.length} Tasks`}
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Single Task Modal */}
      <Modal
        isOpen={isSingleTaskModalOpen}
        onClose={() => setIsSingleTaskModalOpen(false)}
        title="Add Daily Team Task"
        subtitle="Assign a specific daily task to a member of your team"
        maxWidth="md"
      >
        <form onSubmit={handleCreateSingleTask} className="space-y-4 text-xs">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              Task Title *
            </label>
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              required
              placeholder="e.g. Audit cardiology claim batch for modifier -59"
              className="w-full px-3 py-2 rounded-xl border text-xs bg-transparent outline-none focus:ring-2 focus:ring-sky-500"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              Task Instructions / Description
            </label>
            <textarea
              rows={3}
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              placeholder="Provide clinical details, practice reference, or specific lines to check..."
              className="w-full px-3 py-2 rounded-xl border text-xs bg-transparent outline-none focus:ring-2 focus:ring-sky-500"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Assign Member *
              </label>
              <select
                value={assignedToId}
                onChange={(e) => setAssignedToId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border text-xs bg-transparent outline-none cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id} style={{ backgroundColor: 'var(--bg-surface)' }}>
                    {m.full_name} ({m.employee_code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border text-xs bg-transparent outline-none cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <option value="low" style={{ backgroundColor: 'var(--bg-surface)' }}>Low</option>
                <option value="normal" style={{ backgroundColor: 'var(--bg-surface)' }}>Normal</option>
                <option value="high" style={{ backgroundColor: 'var(--bg-surface)' }}>High</option>
                <option value="urgent" style={{ backgroundColor: 'var(--bg-surface)' }}>Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border text-xs bg-transparent outline-none cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => setIsSingleTaskModalOpen(false)}
              className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-xs hover:opacity-95 transition-all cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Assign Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
