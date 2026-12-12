import { useEffect, useState } from 'react';
import { Hash, Landmark, Mail, Pencil, Phone, X } from 'lucide-react';
import Button from '../../../components/Button';

export default function LenderFormModal({
  lender,
  isSaving = false,
  onClose,
  onSubmit,
}) {
  const isEdit = Boolean(lender);
  const [formData, setFormData] = useState(() => ({
    lenderName: lender?.lenderName || '',
    lenderCode: lender?.lenderCode || '',
    email: lender?.email || '',
    phone: lender?.phone || '',
    status: lender?.status || 'Active',
  }));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isSaving, onClose]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!formData.lenderName.trim()) {
      nextErrors.lenderName = 'Lender name is required.';
    }
    if (!formData.lenderCode.trim()) {
      nextErrors.lenderCode = 'Lender code is required.';
    }
    if (
      formData.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      lenderName: formData.lenderName.trim(),
      lenderCode: formData.lenderCode.trim().toUpperCase(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
    };
    if (isEdit) {
      payload.status = formData.status;
    }
    onSubmit(payload);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lender-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={() => !isSaving && onClose()}
        className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-[1px]"
      />

      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-5 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
              {isEdit ? <Pencil className="h-4 w-4" /> : <Landmark className="h-4.5 w-4.5" />}
            </div>
            <div>
              <h2
                id="lender-form-title"
                className="text-[16px] font-semibold text-[#0F172A]"
              >
                {isEdit ? 'Edit Lender' : 'Add Lender'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {isEdit
                  ? `Update details for ${lender.lenderId}.`
                  : 'Register a new lending partner to the platform.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 px-6 pb-6 pt-2" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lender-name" className="block text-xs font-medium text-[#0F172A]">
                Lender Name <span className="text-[#DC2626]">*</span>
              </label>
              <div className="relative mt-1.5">
                <Landmark className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  id="lender-name"
                  type="text"
                  value={formData.lenderName}
                  onChange={(e) => handleChange('lenderName', e.target.value)}
                  placeholder="Enter lender name"
                  className="w-full rounded-lg border border-[#E2E8F0] py-2 pr-3 pl-9 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>
              {errors.lenderName && <p className="mt-1 text-xs text-[#DC2626]">{errors.lenderName}</p>}
            </div>

            <div>
              <label htmlFor="lender-code" className="block text-xs font-medium text-[#0F172A]">
                Lender Code <span className="text-[#DC2626]">*</span>
              </label>
              <div className="relative mt-1.5">
                <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  id="lender-code"
                  type="text"
                  value={formData.lenderCode}
                  onChange={(e) => handleChange('lenderCode', e.target.value)}
                  placeholder="e.g. LND-1070"
                  className="w-full rounded-lg border border-[#E2E8F0] py-2 pr-3 pl-9 font-mono text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>
              {errors.lenderCode && <p className="mt-1 text-xs text-[#DC2626]">{errors.lenderCode}</p>}
            </div>

            <div>
              <label htmlFor="lender-email" className="block text-xs font-medium text-[#0F172A]">
                Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  id="lender-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="lender@example.com"
                  className="w-full rounded-lg border border-[#E2E8F0] py-2 pr-3 pl-9 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-[#DC2626]">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="lender-phone" className="block text-xs font-medium text-[#0F172A]">
                Phone
              </label>
              <div className="relative mt-1.5">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  id="lender-phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+91 XXXXX XXXXX"
                  className="w-full rounded-lg border border-[#E2E8F0] py-2 pr-3 pl-9 text-[13px] text-[#0F172A] tabular-nums focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>
            </div>

            {isEdit && (
              <div className="sm:col-span-2">
                <label htmlFor="lender-status" className="block text-xs font-medium text-[#0F172A]">
                  Status
                </label>
                <select
                  id="lender-status"
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="secondary" disabled={isSaving} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={isSaving}>
              {isEdit ? 'Save Changes' : 'Create Lender'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
