import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useClaims } from '../../context/ClaimsContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../lib/formatters';
import { Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

interface NewClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewClaimModal: React.FC<NewClaimModalProps> = ({ isOpen, onClose }) => {
  const { clinics, addClaim, scrubClaim, config } = useClaims();
  const { allProfiles, user } = useAuth();

  const [patientName, setPatientName] = useState('');
  const [patientDob, setPatientDob] = useState('1980-05-15');
  const [insuredId, setInsuredId] = useState('');
  const [clinicId, setClinicId] = useState(clinics[0]?.id || '');
  const [payerName, setPayerName] = useState('Blue Cross Blue Shield');
  const [dateOfService, setDateOfService] = useState(new Date().toISOString().slice(0, 10));
  const [assignedTo, setAssignedTo] = useState(user?.id || '');
  const [icd10Input, setIcd10Input] = useState('I10, E11.9');
  const [notes, setNotes] = useState('');

  const [cptLines, setCptLines] = useState<
    { code: string; description: string; units: number; charge: number }[]
  >([
    { code: '99214', description: 'Office visit, established patient, level 4', units: 1, charge: 275.00 },
    { code: '93000', description: 'Electrocardiogram, routine ECG with report', units: 1, charge: 145.00 }
  ]);

  const selectedClinic = clinics.find((c) => c.id === clinicId) || clinics[0];

  const totalBilled = cptLines.reduce((sum, item) => sum + item.charge * item.units, 0);

  const handleAddCptLine = () => {
    setCptLines((prev) => [
      ...prev,
      { code: '99213', description: 'Office visit, established patient, level 3', units: 1, charge: 190.00 }
    ]);
  };

  const handleRemoveCptLine = (index: number) => {
    setCptLines((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateCptLine = (index: number, field: string, val: any) => {
    setCptLines((prev) =>
      prev.map((line, i) => (i === index ? { ...line, [field]: val } : line))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) return;

    const icdList = icd10Input
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);

    const assignedProfile = allProfiles.find((p) => p.id === assignedTo);

    const randomPatientNum = Math.floor(1000 + Math.random() * 9000);

    const newClaim = await addClaim({
      patient_id: `PAT-${randomPatientNum}`,
      patient_name: patientName.trim(),
      patient_dob: patientDob,
      insured_id: insuredId || `INS-${Math.floor(100000 + Math.random() * 900000)}`,
      clinic_id: selectedClinic.id,
      clinic_name: selectedClinic.name,
      provider_name: selectedClinic.contact_person,
      provider_npi: selectedClinic.npi,
      payer_name: payerName,
      payer_id: payerName === 'Medicare' ? '00801' : '00020',
      date_of_service: dateOfService,
      status: 'draft',
      billed_amount: totalBilled,
      icd10_codes: icdList.length > 0 ? icdList : ['I10'],
      cpt_codes: cptLines,
      assigned_to: assignedTo,
      assigned_to_name: assignedProfile?.full_name || 'Unassigned',
      notes: notes.trim()
    });

    // Auto-run scrubber for convenience
    await scrubClaim(newClaim.id);

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="New CMS-1500 Medical Claim"
      subtitle="Standard professional electronic claim submission form (EDI 837P)"
      maxWidth="3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5 text-xs">
        {/* Patient Demographics */}
        <div>
          <h4 className="font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px] mb-2.5">
            Section 1: Patient & Insurance Information
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Patient Full Name *
              </label>
              <input
                type="text"
                placeholder="e.g. David Morrison"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>

            <div>
              <label className="block font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Date of Birth (DOB) *
              </label>
              <input
                type="date"
                value={patientDob}
                onChange={(e) => setPatientDob(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>

            <div>
              <label className="block font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Insured / Member ID *
              </label>
              <input
                type="text"
                placeholder="e.g. BCBS-9021948"
                value={insuredId}
                onChange={(e) => setInsuredId(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>
          </div>
        </div>

        {/* Practice and Payer */}
        <div className="pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <h4 className="font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px] mb-2.5">
            Section 2: Provider Practice & Payer Details
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Billing Practice *
              </label>
              <select
                value={clinicId}
                onChange={(e) => setClinicId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              >
                {clinics.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-400 font-mono mt-1">
                NPI: {selectedClinic?.npi} · Tax ID: {selectedClinic?.tax_id}
              </p>
            </div>

            <div>
              <label className="block font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Primary Insurance Payer *
              </label>
              <select
                value={payerName}
                onChange={(e) => setPayerName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              >
                <option value="Blue Cross Blue Shield">Blue Cross Blue Shield</option>
                <option value="Medicare Part B">Medicare Part B</option>
                <option value="Aetna Health">Aetna Health</option>
                <option value="UnitedHealthcare">UnitedHealthcare</option>
                <option value="Cigna Health">Cigna Health</option>
                <option value="Humana">Humana</option>
              </select>
            </div>

            <div>
              <label className="block font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Date of Service (DOS) *
              </label>
              <input
                type="date"
                value={dateOfService}
                onChange={(e) => setDateOfService(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>
          </div>
        </div>

        {/* Diagnosis & Coding */}
        <div className="pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px]">
              Section 3: ICD-10 Diagnoses & CPT-4 Procedures
            </h4>
            <button
              type="button"
              onClick={handleAddCptLine}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add CPT Line</span>
            </button>
          </div>

          <div className="mb-3">
            <label className="block font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
              ICD-10-CM Diagnosis Codes (Comma separated)
            </label>
            <input
              type="text"
              placeholder="e.g. I10, E11.9, M54.5"
              value={icd10Input}
              onChange={(e) => setIcd10Input(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border outline-none font-mono text-xs uppercase"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            />
          </div>

          {/* CPT Lines Table */}
          <div className="space-y-2">
            {cptLines.map((line, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 p-2.5 rounded-xl border"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                <div className="w-24">
                  <input
                    type="text"
                    placeholder="CPT Code"
                    value={line.code}
                    onChange={(e) => handleUpdateCptLine(idx, 'code', e.target.value)}
                    className="w-full px-2 py-1 rounded-lg border font-mono font-bold text-xs"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Procedure Description"
                    value={line.description}
                    onChange={(e) => handleUpdateCptLine(idx, 'description', e.target.value)}
                    className="w-full px-2 py-1 rounded-lg border text-xs"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>
                <div className="w-16">
                  <input
                    type="number"
                    min="1"
                    placeholder="Units"
                    value={line.units}
                    onChange={(e) => handleUpdateCptLine(idx, 'units', parseInt(e.target.value, 10) || 1)}
                    className="w-full px-2 py-1 rounded-lg border font-mono text-xs text-center"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>
                <div className="w-24">
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Charge"
                    value={line.charge}
                    onChange={(e) => handleUpdateCptLine(idx, 'charge', parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1 rounded-lg border font-mono text-xs text-right"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>
                {cptLines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveCptLine(idx)}
                    className="p-1 text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="mt-3 flex justify-between items-center text-xs font-semibold px-2">
            <span>Total Claim Billed Amount:</span>
            <span className="font-mono text-base font-bold text-sky-600 dark:text-sky-400">
              {formatCurrency(totalBilled, config)}
            </span>
          </div>
        </div>

        {/* Assignment & Notes */}
        <div className="pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Assigned Coder / Specialist
              </label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              >
                {allProfiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name} ({p.role.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Internal Audit / Clinical Notes
              </label>
              <input
                type="text"
                placeholder="e.g. Inpatient referral attached; prior auth valid"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div
          className="pt-4 border-t flex items-center justify-end gap-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm flex items-center gap-2 transition-transform active:scale-95 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Save & Scrub Claim</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
