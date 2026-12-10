import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  Mail,
  MapPin,
  Phone,
  Tag,
  User,
} from 'lucide-react';
import { getMerchantById } from '../getAllMerchants/service/merchantService';

export default function GetMerchantById() {
  const { id } = useParams();

  const { data: merchant, isLoading, isError, error } = useQuery({
    queryKey: ['merchant', id],
    queryFn: () => getMerchantById(id),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 animate-pulse">
        <div className="h-6 w-36 rounded bg-[#E2E8F0]" />
        <div className="h-64 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF]" />
      </div>
    );
  }

  if (isError || !merchant) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Link
          to="/merchants"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#0037B0]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Merchants</span>
        </Link>
        <div className="flex items-center gap-3 rounded-[10px] border border-[#FECACA] bg-[#FEE2E2]/60 p-5 text-[#991B1B]">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">
            {error?.message || 'Merchant details could not be loaded.'}
          </p>
        </div>
      </div>
    );
  }

  const isActive = merchant.status === 'Active';

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        to="/merchants"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#0037B0]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Merchants</span>
      </Link>

      <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex items-start gap-4 border-b border-[#E2E8F0] px-6 py-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-[20px] font-bold text-[#0F172A]">
                {merchant.businessName}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  isActive
                    ? 'bg-[#DCFCE7] text-[#166534]'
                    : 'bg-[#F1F5F9] text-[#475569]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isActive ? 'bg-[#15803D]' : 'bg-[#64748B]'
                  }`}
                />
                {merchant.status}
              </span>
            </div>
            <p className="mt-1 font-mono text-xs font-medium text-[#1D4ED8]">
              {merchant.merchantId}
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#E2E8F0] px-6">
          <div className="flex items-center gap-3 py-3.5 text-[13px]">
            <Tag className="h-4 w-4 text-[#64748B]" />
            <span className="w-32 text-[#64748B]">Category</span>
            <span className="font-medium text-[#0F172A]">
              {merchant.businessCategory}
            </span>
          </div>
          <div className="flex items-center gap-3 py-3.5 text-[13px]">
            <User className="h-4 w-4 text-[#64748B]" />
            <span className="w-32 text-[#64748B]">Contact Person</span>
            <span className="font-medium text-[#0F172A]">
              {merchant.ownerName}
            </span>
          </div>
          <div className="flex items-center gap-3 py-3.5 text-[13px]">
            <Mail className="h-4 w-4 text-[#64748B]" />
            <span className="w-32 text-[#64748B]">Email</span>
            <span className="font-medium text-[#0F172A]">{merchant.email}</span>
          </div>
          <div className="flex items-center gap-3 py-3.5 text-[13px]">
            <Phone className="h-4 w-4 text-[#64748B]" />
            <span className="w-32 text-[#64748B]">Phone</span>
            <span className="font-medium text-[#0F172A] tabular-nums">
              {merchant.phone}
            </span>
          </div>
          <div className="flex items-center gap-3 py-3.5 text-[13px]">
            <Calendar className="h-4 w-4 text-[#64748B]" />
            <span className="w-32 text-[#64748B]">Date Joined</span>
            <span className="font-medium text-[#0F172A] tabular-nums">
              {merchant.registrationDate}
            </span>
          </div>
          <div className="flex items-start gap-3 py-3.5 text-[13px]">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
            <span className="w-32 shrink-0 text-[#64748B]">Address</span>
            <span className="font-medium text-[#0F172A]">
              {merchant.businessAddress} ({merchant.city})
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
