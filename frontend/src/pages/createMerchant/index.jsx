import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, Loader2, Store } from 'lucide-react';
import {
  createMerchant,
  MERCHANT_CATEGORIES,
  MERCHANT_CITIES,
  MERCHANT_STATUSES,
} from '../getAllMerchants/service/merchantService';

export default function CreateMerchant() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    businessName: '',
    businessCategory: MERCHANT_CATEGORIES[0],
    ownerName: '',
    email: '',
    phone: '',
    city: MERCHANT_CITIES[0],
    businessAddress: '',
    status: 'Active',
  });
  const [errors, setErrors] = useState({});

  const mutation = useMutation({
    mutationFn: createMerchant,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['merchants'] });
      toast.success(
        `${created?.businessName || 'Merchant'} registered successfully.`
      );
      navigate('/merchants');
    },
    onError: (err) => {
      toast.error(err?.message || 'Failed to register merchant.');
    },
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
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

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    mutation.mutate({
      ...formData,
      businessName: formData.businessName.trim(),
      ownerName: formData.ownerName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      businessAddress: formData.businessAddress.trim(),
    });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            to="/merchants"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#0037B0]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Merchants</span>
          </Link>
          <h1 className="mt-2 text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-[#0F172A]">
            Register New Merchant
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Add a new merchant partner to the CleverPe platform.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
      >
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
            <Store className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-[15px] font-semibold text-[#0F172A]">
              Business Information
            </h2>
            <p className="text-xs text-[#64748B]">
              Enter merchant profile and primary contact details.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="create-business-name"
              className="block text-[13px] font-medium text-[#0F172A]"
            >
              Business Name <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="create-business-name"
              type="text"
              value={formData.businessName}
              onChange={(e) => handleChange('businessName', e.target.value)}
              placeholder="e.g., Croma Electronics"
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
            {errors.businessName && (
              <p className="mt-1 text-xs text-[#B91C1C]">
                {errors.businessName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="create-category"
              className="block text-[13px] font-medium text-[#0F172A]"
            >
              Category
            </label>
            <select
              id="create-category"
              value={formData.businessCategory}
              onChange={(e) => handleChange('businessCategory', e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            >
              {MERCHANT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="create-status"
              className="block text-[13px] font-medium text-[#0F172A]"
            >
              Status
            </label>
            <select
              id="create-status"
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            >
              {MERCHANT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="create-owner-name"
              className="block text-[13px] font-medium text-[#0F172A]"
            >
              Contact Person <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="create-owner-name"
              type="text"
              value={formData.ownerName}
              onChange={(e) => handleChange('ownerName', e.target.value)}
              placeholder="e.g., Rajesh Khanna"
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
            {errors.ownerName && (
              <p className="mt-1 text-xs text-[#B91C1C]">{errors.ownerName}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="create-city"
              className="block text-[13px] font-medium text-[#0F172A]"
            >
              City
            </label>
            <select
              id="create-city"
              value={formData.city}
              onChange={(e) => handleChange('city', e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            >
              {MERCHANT_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="create-email"
              className="block text-[13px] font-medium text-[#0F172A]"
            >
              Email Address <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="create-email"
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="name@business.com"
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-[#B91C1C]">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="create-phone"
              className="block text-[13px] font-medium text-[#0F172A]"
            >
              Phone Number <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="create-phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="+91 98201 44510"
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-[#B91C1C]">{errors.phone}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="create-address"
              className="block text-[13px] font-medium text-[#0F172A]"
            >
              Business Address <span className="text-[#B91C1C]">*</span>
            </label>
            <textarea
              id="create-address"
              rows={2}
              value={formData.businessAddress}
              onChange={(e) => handleChange('businessAddress', e.target.value)}
              placeholder="Street, area, city and PIN code"
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
            {errors.businessAddress && (
              <p className="mt-1 text-xs text-[#B91C1C]">
                {errors.businessAddress}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4">
          <Link
            to="/merchants"
            className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-[13px] font-semibold text-white transition duration-150 ease-out hover:bg-[#0037B0] disabled:opacity-70"
          >
            {mutation.isPending && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            <span>Register Merchant</span>
          </button>
        </div>
      </form>
    </div>
  );
}
