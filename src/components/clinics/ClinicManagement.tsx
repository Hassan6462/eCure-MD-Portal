import React, { useState } from 'react';
import { useClaims } from '../../context/ClaimsContext';
import { formatCurrency, formatPercent } from '../../lib/formatters';
import { Building2, Plus, Phone, Mail, MapPin, CheckCircle2 } from 'lucide-react';
import { Modal } from '../common/Modal';

export const ClinicManagement: React.FC = () => {
  const { clinics, addClinic, config } = useClaims();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [npi, setNpi] = useState('');
  const [taxId, setTaxId] = useState('');
  const [specialty, setSpecialty] = useState('Cardiology & Internal Medicine');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('NY');
  const [zip, setZip] = useState('10001');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !npi) return;

    await addClinic({
      name: name.trim(),
      npi: npi.trim(),
      tax_id: taxId.trim(),
      specialty: specialty.trim(),
      contact_person: contactPerson.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      zip: zip.trim()
    });

    setName('');
    setNpi('');
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Client Practices & Providers
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Registered medical practices, NPI identifiers, tax IDs, and clean claims compliance rates.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-transform active:scale-95 cursor-pointer"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <Plus className="w-4 h-4" />
          <span>Register Practice</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {clinics.map((clinic) => (
          <div
            key={clinic.id}
            className="p-6 rounded-2xl border space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-sm tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  {clinic.name}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{clinic.specialty}</p>
              </div>
              <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                {formatPercent(clinic.clean_claim_rate)} Clean Rate
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-canvas)' }}>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Billing NPI</span>
                <span className="font-semibold text-sky-600 dark:text-sky-400">{clinic.npi}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Federal Tax ID</span>
                <span className="font-semibold">{clinic.tax_id}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Active Claims</span>
                <span className="font-semibold">{clinic.active_claims_count}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Total Billed YTD</span>
                <span className="font-semibold">{formatCurrency(clinic.total_billed_ytd, config)}</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-500 pt-1 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{clinic.address}, {clinic.city}, {clinic.state} {clinic.zip}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{clinic.email} · {clinic.contact_person}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Register Medical Practice"
        subtitle="Add a new clinic or hospital department to revenue billing cycle"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium mb-1">Practice / Clinic Name *</label>
            <input
              type="text"
              placeholder="e.g. Gotham Neurology Associates"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border outline-none"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">10-Digit Billing NPI *</label>
              <input
                type="text"
                placeholder="1092849102"
                value={npi}
                onChange={(e) => setNpi(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Federal Tax ID (EIN) *</label>
              <input
                type="text"
                placeholder="12-3456789"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1">Clinical Specialty</label>
            <input
              type="text"
              placeholder="e.g. Neurology & Pain Management"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border outline-none"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Practice Contact Name</label>
              <input
                type="text"
                placeholder="Dr. Bruce Wayne, MD"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Billing Email</label>
              <input
                type="email"
                placeholder="billing@gothamneuro.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1">Street Address</label>
            <input
              type="text"
              placeholder="100 Wayne Tower Boulevard"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border outline-none"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="pt-3 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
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
