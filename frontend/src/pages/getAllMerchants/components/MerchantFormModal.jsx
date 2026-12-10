import { useEffect, useState } from 'react';
import { Loader2, Store, X } from 'lucide-react';
import {
  MERCHANT_CATEGORIES,
  MERCHANT_CITIES,
  MERCHANT_STATUSES,
} from '../service/merchantService';

function buildInitialState(merchant) {
  return {
    businessName: merchant?.businessName || '',
    businessCategory: merchant?.businessCategory || MERCHANT_CATEGORIES[0],
    ownerName: merchant?.ownerName || '',
    email: merchant?.email || '',
    phone: merchant?.phone || '',
    city: merchant?.city || MERCHANT_CITIES[0],
    businessAddress: merchant?.businessAddress || '',
    status: merchant?.status || 'Active',
  };
}

export default function MerchantFormModal({
  merchant,
  isSaving,
  onClose,
  onSubmit,
}) {
  const isEdit = Boolean(merchant);
  const [formData, setFormData] = useState(() => buildInitialState(merchant));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && !isSaving) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isSaving, onClose]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.businessName.trim()) {
      nextErrors.businessName = 'Business name is required.';
    }
    if (!formData.ownerName.trim()) {
      nextErrors.ownerName = 'Contact person name is required.';
    }
    if (!formData.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!formData.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    }
    if (!formData.businessAddress.trim()) {
      nextErrors.businessAddress = 'Business address is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      businessName: formData.businessName.trim(),
      businessCategory: formData.businessCategory,
      ownerName: formData.ownerName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      city: formData.city,
      businessAddress: formData.businessAddress.trim(),
      status: formData.status,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="merchant-form-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={() => !isSaving && onClose()}
        className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-[1px]"
      />

      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
              <Store className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2
                id="merchant-form-modal-title"
                className="text-[16px] font-semibold text-[#0F172A]"
              >
                {isEdit ? 'Edit Merchant' : 'Add New Merchant'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {isEdit
                  ? `Update details for ${merchant.merchantId}`
                  : 'Register a new merchant business on CleverPe.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#64748B] transition duration-150 ease-out hover:bg-[#F1F5F9] hover:text-[#0F172A] disabled:opacity-50"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} className="space-y-4 p-6" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Business Name */}
            <div className="sm:col-span-2">
              <label
                htmlFor="merchant-business-name"
                className="block text-[13px] font-medium text-[#0F172A]"
              >
                Business Name <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="merchant-business-name"
                type="text"
                value={formData.businessName}
                onChange={(e) => handleChange('businessName', e.target.value)}
                placeholder="e.g., Croma Electronics"
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
              {errors.businessName && (
                <p className="mt-1 text-xs text-[#B91C1C]">
                  {errors.businessName}
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="merchant-category"
                className="block text-[13px] font-medium text-[#0F172A]"
              >
                Category
              </label>
              <select
                id="merchant-category"
                value={formData.businessCategory}
                onChange={(e) =>
                  handleChange('businessCategory', e.target.value)
                }
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              >
                {MERCHANT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div>
              <label
                htmlFor="merchant-status"
                className="block text-[13px] font-medium text-[#0F172A]"
              >
                Status
              </label>
              <select
                id="merchant-status"
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              >
                {MERCHANT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            {/* Contact Person */}
            <div>
              <label
                htmlFor="merchant-owner-name"
                className="block text-[13px] font-medium text-[#0F172A]"
              >
                Contact Person <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="merchant-owner-name"
                type="text"
                value={formData.ownerName}
                onChange={(e) => handleChange('ownerName', e.target.value)}
                placeholder="e.g., Rajesh Khanna"
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
              {errors.ownerName && (
                <p className="mt-1 text-xs text-[#B91C1C]">
                  {errors.ownerName}
                </p>
              )}
            </div>

            {/* City */}
            <div>
              <label
                htmlFor="merchant-city"
                className="block text-[13px] font-medium text-[#0F172A]"
              >
                City
              </label>
              <select
                id="merchant-city"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              >
                {MERCHANT_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="merchant-email"
                className="block text-[13px] font-medium text-[#0F172A]"
              >
                Email Address <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="merchant-email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="name@business.com"
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-[#B91C1C]">{errors.email}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="merchant-phone"
                className="block text-[13px] font-medium text-[#0F172A]"
              >
                Phone Number <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="merchant-phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="+91 98201 44510"
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-[#B91C1C]">{errors.phone}</p>
              )}
            </div>

            {/* Business Address */}
            <div className="sm:col-span-2">
              <label
                htmlFor="merchant-address"
                className="block text-[13px] font-medium text-[#0F172A]"
              >
                Business Address <span className="text-[#B91C1C]">*</span>
              </label>
              <textarea
                id="merchant-address"
                rows={2}
                value={formData.businessAddress}
                onChange={(e) =>
                  handleChange('businessAddress', e.target.value)
                }
                placeholder="Street, area, city and PIN code"
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
              {errors.businessAddress && (
                <p className="mt-1 text-xs text-[#B91C1C]">
                  {errors.businessAddress}
                </p>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-[13px] font-medium text-[#334155] transition duration-150 ease-out hover:bg-[#F8FAFC] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-[13px] font-semibold text-white transition duration-150 ease-out hover:bg-[#0037B0] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isEdit ? 'Save Changes' : 'Create Merchant'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
