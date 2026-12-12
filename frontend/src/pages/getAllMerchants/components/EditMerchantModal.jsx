import { useEffect, useState } from 'react';
import { Loader2, Pencil, X } from 'lucide-react';
import { MERCHANT_CATEGORIES, MERCHANT_CITIES } from '../service/merchantService';

function stripPhonePrefix(phone = '') {
  return phone.replace(/^\+91\s*/, '').trim();
}

export default function EditMerchantModal({
  merchant,
  isSaving = false,
  onClose,
  onSubmit,
}) {
  const [formData, setFormData] = useState(() => ({
    businessName: merchant?.businessName || '',
    ownerName: merchant?.ownerName || '',
    email: merchant?.email || '',
    phone: stripPhonePrefix(merchant?.phone || ''),
    businessAddress: merchant?.businessAddress || '',
    city: merchant?.city || '',
    businessCategory: merchant?.businessCategory || '',
  }));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isSaving, onClose]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!formData.businessName.trim()) nextErrors.businessName = 'Business name is required.';
    if (!formData.ownerName.trim()) nextErrors.ownerName = 'Owner name is required.';
    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    const rawDigits = formData.phone.replace(/^\+91/, '').replace(/\D/g, '');
    if (!formData.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    } else if (!/^[1-9]\d{9}$/.test(rawDigits)) {
      nextErrors.phone = 'Enter a valid 10-digit phone number.';
    }
    if (!formData.businessAddress.trim()) nextErrors.businessAddress = 'Business address is required.';
    if (!formData.city.trim()) nextErrors.city = 'City is required.';
    if (!formData.businessCategory) nextErrors.businessCategory = 'Business category is required.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      businessName: formData.businessName.trim(),
      ownerName: formData.ownerName.trim(),
      email: formData.email.trim(),
      phone: `+91${rawDigits}`,
      businessAddress: formData.businessAddress.trim(),
      city: formData.city.trim(),
      businessCategory: formData.businessCategory,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-merchant-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={() => !isSaving && onClose()}
        className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-[1px]"
      />

      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-xl">
        <div className="flex items-start justify-between px-6 pt-5 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
              <Pencil className="h-4 w-4" />
            </div>
            <div>
              <h2 id="edit-merchant-title" className="text-[16px] font-semibold text-[#0F172A]">
                Edit Merchant
              </h2>
              <p className="text-xs text-[#64748B]">
                Update business details for {merchant?.merchantId}.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 pb-6 pt-2" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-m-name" className="block text-xs font-medium text-[#0F172A]">
                Business Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="edit-m-name"
                type="text"
                value={formData.businessName}
                onChange={(e) => handleChange('businessName', e.target.value)}
                placeholder="Enter business name"
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
              />
              {errors.businessName && <p className="mt-1 text-xs text-[#DC2626]">{errors.businessName}</p>}
            </div>

            <div>
              <label htmlFor="edit-m-owner" className="block text-xs font-medium text-[#0F172A]">
                Owner Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="edit-m-owner"
                type="text"
                value={formData.ownerName}
                onChange={(e) => handleChange('ownerName', e.target.value)}
                placeholder="Enter owner's full name"
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
              />
              {errors.ownerName && <p className="mt-1 text-xs text-[#DC2626]">{errors.ownerName}</p>}
            </div>

            <div>
              <label htmlFor="edit-m-email" className="block text-xs font-medium text-[#0F172A]">
                Email <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="edit-m-email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="Enter business email address"
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
              />
              {errors.email && <p className="mt-1 text-xs text-[#DC2626]">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="edit-m-phone" className="block text-xs font-medium text-[#0F172A]">
                Phone <span className="text-[#DC2626]">*</span>
              </label>
              <div className="mt-1.5 flex overflow-hidden rounded-lg border border-[#E2E8F0] focus-within:border-[#1D4ED8] focus-within:ring-2 focus-within:ring-[#1D4ED8]/20">
                <span className="flex items-center border-r border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs font-medium text-[#475569]">
                  +91
                </span>
                <input
                  id="edit-m-phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="Enter phone number"
                  className="w-full px-3 py-2 text-[13px] text-[#0F172A] tabular-nums focus:outline-none"
                />
              </div>
              {errors.phone && <p className="mt-1 text-xs text-[#DC2626]">{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="edit-m-address" className="block text-xs font-medium text-[#0F172A]">
                Business Address <span className="text-[#DC2626]">*</span>
              </label>
              <textarea
                id="edit-m-address"
                rows={2}
                value={formData.businessAddress}
                onChange={(e) => handleChange('businessAddress', e.target.value)}
                placeholder="Enter complete business address"
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
              />
              {errors.businessAddress && <p className="mt-1 text-xs text-[#DC2626]">{errors.businessAddress}</p>}
            </div>

            <div>
              <label htmlFor="edit-m-city" className="block text-xs font-medium text-[#0F172A]">
                City <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="edit-m-city"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
              >
                <option value="">Select city</option>
                {MERCHANT_CITIES.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
              {errors.city && <p className="mt-1 text-xs text-[#DC2626]">{errors.city}</p>}
            </div>

            <div>
              <label htmlFor="edit-m-category" className="block text-xs font-medium text-[#0F172A]">
                Business Category <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="edit-m-category"
                value={formData.businessCategory}
                onChange={(e) => handleChange('businessCategory', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
              >
                <option value="">Select business category</option>
                {MERCHANT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.businessCategory && <p className="mt-1 text-xs text-[#DC2626]">{errors.businessCategory}</p>}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#0037B0] disabled:opacity-70"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
