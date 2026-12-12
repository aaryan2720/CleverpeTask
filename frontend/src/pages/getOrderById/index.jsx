import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import OrderOverviewCard from './components/OrderOverviewCard';
import CustomerInfoCard from './components/CustomerInfoCard';
import MerchantInfoCard from './components/MerchantInfoCard';
import LenderFinancingCard from './components/LenderFinancingCard';
import SettlementInfoCard from './components/SettlementInfoCard';
import EditOrderForm from './components/EditOrderForm';
import { fetchOrderDetail } from './service/orderDetailService';

export default function GetOrderByIdPage({ mode = 'view' }) {
  const { id } = useParams();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [id]);

  const { data: order, isLoading, isError } = useQuery({
    queryKey: ['order', id],
    queryFn: () => fetchOrderDetail(id),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse p-[24px]">
        <div className="h-6 w-40 rounded bg-[#E2E8F0]" />
        <div className="h-36 rounded-[12px] border border-[#E2E8F0] bg-white" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-44 rounded-[12px] border border-[#E2E8F0] bg-white" />
          <div className="h-44 rounded-[12px] border border-[#E2E8F0] bg-white" />
        </div>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="flex flex-col items-start gap-4 p-[24px]">
        <h2 className="text-[20px] font-semibold text-[#0f172a]">Order Not Found</h2>
        <p className="text-[14px] text-[#475569]">
          The requested order could not be found.
        </p>
        <Link
          to="/orders"
          className="rounded-[8px] bg-[#1d4ed8] px-4 py-2 text-[14px] font-medium text-white hover:bg-[#0037b0]"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  if (mode === 'edit') {
    return <EditOrderForm order={order} />;
  }

  return (
    <div className="flex flex-col gap-[24px]">
      {/* Page Header with Back Link */}
      <div className="flex flex-col gap-1.5">
        <Link
          to="/orders"
          className="inline-flex w-fit items-center gap-1.5 text-[13px] font-medium text-[#475569] transition-colors hover:text-[#0f172a]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Orders</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[24px] font-bold leading-[32px] tracking-[-0.48px] text-[#0f172a]">
            #{order.orderId}
          </h1>
          <StatusBadge status={order.orderStatus} />
        </div>
      </div>

      <OrderOverviewCard order={order} />

      <div className="grid grid-cols-1 gap-[24px] lg:grid-cols-2">
        <CustomerInfoCard order={order} />
        <MerchantInfoCard order={order} />
      </div>

      <LenderFinancingCard order={order} />
      <SettlementInfoCard order={order} />
    </div>
  );
}
