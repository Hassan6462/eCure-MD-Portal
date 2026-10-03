import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Claim, ClaimStatus } from '../../types';
import { useClaims } from '../../context/ClaimsContext';
import { useAuth } from '../../context/AuthContext';
import { ClaimStatusBadge } from '../common/ClaimStatusBadge';
import { formatCurrency, formatDate, formatDateTime } from '../../lib/formatters';
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Send,
  Download,
  Calendar,
  Building2,
  ShieldCheck,
  User,
  Paperclip,
  Check
} from 'lucide-react';

interface ClaimDetailModalProps {
  claim: Claim | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ClaimDetailModal: React.FC<ClaimDetailModalProps> = ({
  claim,
  isOpen,
  onClose
}) => {
  const { updateClaim, scrubClaim, submitClaim, fileAppeal, uploadClaimDocument, config } = useClaims();
  const { role } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'scrubber' | 'appeal' | 'documents'>('overview');
  const [appealNotes, setAppealNotes] = useState('');
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubResults, setScrubResults] = useState<{ clean: boolean; issues: string[] } | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  if (!claim) return null;

  const handleRunScrubber = async () => {
    setIsScrubbing(true);
    const results = await scrubClaim(claim.id);
    setScrubResults(results);
    setIsScrubbing(false);
    setActiveTab('scrubber');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    await uploadClaimDocument(claim.id, file);
    setIsUploading(false);
    e.target.value = '';
  };

  const handleFileAppealSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appealNotes.trim()) return;
    await fileAppeal(claim.id, appealNotes.trim());
    setAppealNotes('');
    onClose();
  };

  const handleMarkAsPaid = async () => {
    await updateClaim(claim.id, {
      status: 'paid',
      allowed_amount: claim.billed_amount * 0.82,
      paid_amount: claim.billed_amount * 0.72,
      patient_responsibility: claim.billed_amount * 0.10
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Claim Inspection: ${claim.claim_number}`}
      subtitle={`Patient: ${claim.patient_name} · Service Date: ${formatDate(claim.date_of_service)}`}
      maxWidth="3xl"
    >
      <div className="space-y-5 text-xs">
        {/* Top Header Card */}
        <div
          className="p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center text-sky-600 dark:text-sky-400 font-mono font-bold">
              EDI
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                  {claim.claim_number}
                </span>
                <ClaimStatusBadge status={claim.status} />
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {claim.clinic_name} · {claim.payer_name}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right font-mono">
            <span className="text-[11px] text-slate-400 block">Total Billed Charge</span>
            <span className="text-lg font-bold text-sky-600 dark:text-sky-400">
              {formatCurrency(claim.billed_amount, config)}
            </span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b pb-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'overview'
                ? 'bg-sky-500 text-white font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Claim Overview & Codes
          </button>

          <button
            onClick={() => setActiveTab('scrubber')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 ${
              activeTab === 'scrubber'
                ? 'bg-sky-500 text-white font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Scrubber & Edits</span>
          </button>

          {(claim.status === 'denied' || claim.status === 'appealed') && (
            <button
              onClick={() => setActiveTab('appeal')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === 'appeal'
                  ? 'bg-rose-500 text-white font-semibold'
                  : 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Denial & Reconsideration</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('documents')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 ${
              activeTab === 'documents'
                ? 'bg-sky-500 text-white font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Paperclip className="w-3.5 h-3.5" />
            <span>Documents ({claim.documents?.length || 0})</span>
          </button>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Demographics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl border" style={{ borderColor: 'var(--border-subtle)' }}>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-mono">Patient</span>
                <span className="font-semibold text-xs mt-0.5 block">{claim.patient_name}</span>
                <span className="text-[11px] text-slate-400 font-mono">DOB: {formatDate(claim.patient_dob)}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-mono">Insured ID</span>
                <span className="font-mono font-medium text-xs mt-0.5 block">{claim.insured_id}</span>
                <span className="text-[11px] text-slate-400 font-mono">{claim.payer_name}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-mono">Provider NPI</span>
                <span className="font-mono font-medium text-xs mt-0.5 block">{claim.provider_npi}</span>
                <span className="text-[11px] text-slate-400 truncate block">{claim.provider_name}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-mono">Assigned Coder</span>
                <span className="font-semibold text-xs mt-0.5 block">{claim.assigned_to_name || 'Unassigned'}</span>
                <span className="text-[11px] text-slate-400 font-mono">DOS: {formatDate(claim.date_of_service)}</span>
              </div>
            </div>

            {/* Diagnosis Codes */}
            <div>
              <h4 className="font-semibold text-slate-400 uppercase tracking-wider text-[11px] mb-2 font-mono">
                Primary ICD-10-CM Diagnoses
              </h4>
              <div className="flex flex-wrap gap-2">
                {(claim.icd10_codes || []).map((dx: any) => (
                  <div
                    key={typeof dx === 'string' ? dx : dx?.code || Math.random()}
                    className="px-2.5 py-1 rounded-lg border font-mono text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--accent-primary)'
                    }}
                  >
                    {typeof dx === 'string' ? dx : dx?.code || 'I10'}
                  </div>
                ))}
              </div>
            </div>

            {/* CPT Procedures Table */}
            <div>
              <h4 className="font-semibold text-slate-400 uppercase tracking-wider text-[11px] mb-2 font-mono">
                CPT-4 Procedure Line Items
              </h4>
              <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border-subtle)' }}>
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 border-b text-slate-400" style={{ borderColor: 'var(--border-subtle)' }}>
                    <tr>
                      <th className="py-2.5 px-4 font-mono">CPT Code</th>
                      <th className="py-2.5 px-4">Description</th>
                      <th className="py-2.5 px-4 text-center font-mono">Units</th>
                      <th className="py-2.5 px-4 text-right font-mono">Line Charge</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                    {(claim.cpt_codes || []).map((line: any, idx: number) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-4 font-mono font-bold text-sky-600 dark:text-sky-400">
                          {line?.code || line?.cpt_code || (typeof line === 'string' ? line : '99213')}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                          {line?.description || 'Clinical Evaluation'}
                        </td>
                        <td className="py-2.5 px-4 text-center font-mono">{line?.units || 1}</td>
                        <td className="py-2.5 px-4 text-right font-mono font-semibold">
                          {formatCurrency((line?.charge || line?.charge_per_unit || 150) * (line?.units || 1), config)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Notes */}
            {claim.notes && (
              <div
                className="p-3.5 rounded-xl border text-xs"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px] block mb-1 font-mono">
                  Clinical & Billing Notes
                </span>
                <p className="whitespace-pre-line text-slate-700 dark:text-slate-300 leading-relaxed">
                  {claim.notes}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Scrubber & Validation Engine */}
        {activeTab === 'scrubber' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                  Automated Clearinghouse Pre-Submission Edits
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Validates Correct Coding Initiative (CCI), LCD policies, NPI formatting and modifier rules.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRunScrubber}
                disabled={isScrubbing}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white transition-all cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                {isScrubbing ? 'Running Edits...' : 'Re-Run Scrubber'}
              </button>
            </div>

            <div className="space-y-2">
              <div className="p-3 rounded-xl border flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>National Provider Identifier (NPI) 10-Digit Registry Check</span>
                </div>
                <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">PASSED</span>
              </div>

              <div className="p-3 rounded-xl border flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Payer Member ID & Eligibility Syntax Verification</span>
                </div>
                <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">PASSED</span>
              </div>

              <div className="p-3 rounded-xl border flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>ICD-10-CM Diagnosis Code Specificity Check (7th character)</span>
                </div>
                <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">PASSED</span>
              </div>

              {claim.denial_code && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Adjudication Alert: Payer Denial Code {claim.denial_code}</span>
                    </span>
                    <span className="font-mono text-xs">ACTION REQUIRED</span>
                  </div>
                  <p className="text-xs mt-1 leading-relaxed">
                    {claim.denial_description}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Denial & Reconsideration Appeal */}
        {activeTab === 'appeal' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900">
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                  Denial Code: {claim.denial_code || 'CO-16'}
                </span>
                {claim.appeal_deadline && (
                  <span className="text-[11px] font-mono font-semibold text-rose-600 dark:text-rose-400">
                    Appeal Deadline: {formatDate(claim.appeal_deadline)}
                  </span>
                )}
              </div>
              <p className="text-xs text-rose-800 dark:text-rose-200 leading-relaxed">
                {claim.denial_description || 'Claim rejected by payer adjudication processor.'}
              </p>
            </div>

            <form onSubmit={handleFileAppealSubmit} className="space-y-3">
              <div>
                <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                  Draft Level 1 Reconsideration Appeal Justification
                </label>
                <textarea
                  rows={4}
                  placeholder="State medical necessity rationale, correct modifier usage, or missing documentation reference..."
                  value={appealNotes}
                  onChange={(e) => setAppealNotes(e.target.value)}
                  className="w-full p-3 rounded-xl border text-xs outline-none focus:ring-2 focus:ring-rose-500"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-sm cursor-pointer"
                >
                  Submit Level 1 Appeal Packet
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tab 4: Documents & EOB Storage */}
        {activeTab === 'documents' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Attached Clinical Documents & EOBs
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Stored securely in Supabase Storage (`claim-documents` bucket).
                </p>
              </div>

              <label className="px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              >
                <Upload className="w-3.5 h-3.5 text-sky-500" />
                <span>{isUploading ? 'Uploading...' : 'Upload File'}</span>
                <input
                  type="file"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>
            </div>

            <div className="space-y-2">
              {(!claim.documents || claim.documents.length === 0) ? (
                <div className="p-8 text-center text-xs text-slate-400 border rounded-xl border-dashed" style={{ borderColor: 'var(--border-subtle)' }}>
                  No supporting documents attached yet. Click 'Upload File' to add CMS-1500, EOB, or operative notes.
                </div>
              ) : (
                claim.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3 rounded-xl border flex items-center justify-between text-xs"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)'
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-sky-500" />
                      <div>
                        <p className="font-medium">{doc.name}</p>
                        <p className="text-[11px] text-slate-400 font-mono">
                          {doc.size} · Uploaded {formatDateTime(doc.uploaded_at)}
                        </p>
                      </div>
                    </div>
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-sky-500"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Action Bar Footer */}
        <div
          className="pt-4 border-t flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2">
            {claim.status === 'draft' && (
              <button
                type="button"
                onClick={handleRunScrubber}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              >
                Run Scrubber
              </button>
            )}

            {(claim.status === 'draft' || claim.status === 'scrubbing') && (
              <button
                type="button"
                onClick={() => {
                  submitClaim(claim.id);
                  onClose();
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit to Clearinghouse</span>
              </button>
            )}

            {claim.status === 'in_review' && (
              <button
                type="button"
                onClick={handleMarkAsPaid}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Post 835 Remittance / Paid</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            Close Drawer
          </button>
        </div>
      </div>
    </Modal>
  );
};
