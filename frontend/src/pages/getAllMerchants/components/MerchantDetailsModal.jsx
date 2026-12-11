import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Building2,
  Calendar,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Tag,
  User,
  X,
} from 'lucide-react';
import { getMerchantById } from '../service/merchantService';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export default function MerchantDetailsModal({
  merchant,
  onClose,
  onEdit,
}) {
  const merchantId = merchant?.merchantId || merchant?._id;

  const { data: details } = useQuery({
    queryKey: ['merchant', merchantId],
    queryFn: () => getMerchantById(merchantId),
    enabled: Boolean(merchantId),
    initialData: merchant,
  });

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const profile = details || merchant;
  const isActive = profile?.status === 'Active';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="merchant-details-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-[1px]"
      />

      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] px-6 py-5">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="merchant-details-title"
                  className="text-[17px] font-bold text-[#0F172A]"
                >
                  {profile?.businessName}
                </h2>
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
                  {profile?.status}
                </span>
              </div>
              <p className="mt-1 font-mono text-xs font-medium text-[#1D4ED8]">
                {profile?.merchantId}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-1.5 text-[#64748B] transition duration-150 ease-out hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                <Tag className="h-3.5 w-3.5" />
                <span>Category</span>
              </p>
              <p className="mt-1 text-[13px] font-semibold text-[#0F172A]">
                {profile?.businessCategory}
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                <Calendar className="h-3.5 w-3.5" />
                <span>Date Joined</span>
              </p>
              <p className="mt-1 text-[13px] font-semibold text-[#0F172A] tabular-nums">
                {formatDate(profile?.registrationDate)}
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0]">
            <div className="flex items-center gap-3 px-4 py-3">
              <User className="h-4 w-4 shrink-0 text-[#64748B]" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-[#64748B]">
                  Contact Person
                </p>
                <p className="text-[13px] font-medium text-[#0F172A]">
                  {profile?.ownerName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-3">
              <Mail className="h-4 w-4 shrink-0 text-[#64748B]" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-[#64748B]">Email</p>
                <p className="truncate text-[13px] font-medium text-[#0F172A]">
                  {profile?.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-3">
              <Phone className="h-4 w-4 shrink-0 text-[#64748B]" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-[#64748B]">Phone</p>
                <p className="text-[13px] font-medium text-[#0F172A] tabular-nums">
                  {profile?.phone}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 px-4 py-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-[#64748B]">
                  Address ({profile?.city})
                </p>
                <p className="text-[13px] text-[#334155]">
                  {profile?.businessAddress}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-[13px] font-medium text-[#334155] transition duration-150 ease-out hover:bg-[#F1F5F9]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onEdit(profile)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-[13px] font-semibold text-white transition duration-150 ease-out hover:bg-[#0037B0]"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit Merchant</span>
          </button>
        </div>
      </div>
    </div>
  );
}
