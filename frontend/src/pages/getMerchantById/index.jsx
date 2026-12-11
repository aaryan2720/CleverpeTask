import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Building2, Calendar, Mail, MapPin, Phone, Tag, User } from 'lucide-react';
import ErrorState from '../../components/Error';
import { formatDisplayDate } from '../../utils/dateUtils';
import { getMerchantById } from '../getAllMerchants/service/merchantService';

export default function GetMerchantById() {
  const { id } = useParams();
  const { data: merchant, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['merchant', id],
    queryFn: () => getMerchantById(id),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 animate-pulse">
        <div className="h-5 w-32 rounded bg-[#E2E8F0]" />
        <div className="h-72 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF]" />
      </div>
    );
  }

  if (isError || !merchant) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Link to="/merchants" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#0037B0]">
          <ArrowLeft className="h-3.5 w-3.5" /><span>Back to Merchants</span>
        </Link>
        <ErrorState status={404} title="Merchant not found" message={error?.message} onAction={refetch} />
      </div>
    );
  }

  const isActive = merchant.status === 'Active';
  const rows = [
    { icon: Tag, label: 'Category', value: merchant.businessCategory },
    { icon: User, label: 'Owner Name', value: merchant.ownerName },
    { icon: Mail, label: 'Email', value: merchant.email },
    { icon: Phone, label: 'Phone', value: merchant.phone },
    { icon: Calendar, label: 'Date Joined', value: formatDisplayDate(merchant.registrationDate) },
    { icon: MapPin, label: 'Business Address', value: `${merchant.businessAddress} (${merchant.city})` },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        to="/merchants"
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC] hover:text-[#1D4ED8]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /><span>Back to Merchants</span>
      </Link>

      <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex items-start gap-4 border-b border-[#E2E8F0] px-6 py-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-[20px] font-bold text-[#0F172A]">{merchant.businessName}</h1>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${isActive ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#F1F5F9] text-[#475569]'}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-[#15803D]' : 'bg-[#64748B]'}`} />
                {merchant.status}
              </span>
            </div>
            <p className="mt-1 font-mono text-xs font-medium text-[#1D4ED8]">{merchant.merchantId}</p>
          </div>
        </div>

        <div className="divide-y divide-[#E2E8F0] px-6">
          {rows.map((row) => {
            const Icon = row.icon;
            return (
              <div key={row.label} className="flex items-start gap-3 py-3.5 text-[13px]">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                <span className="w-36 shrink-0 text-[#64748B]">{row.label}</span>
                <span className="font-medium text-[#0F172A]">{row.value}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
