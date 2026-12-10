import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import DeleteOrderModal from '../../components/DeleteOrderModal';
import OrderActionBar from './components/OrderActionBar';
import OrderOverviewCard from './components/OrderOverviewCard';
import CustomerInfoCard from './components/CustomerInfoCard';
import MerchantInfoCard from './components/MerchantInfoCard';
import LenderFinancingCard from './components/LenderFinancingCard';
import SettlementInfoCard from './components/SettlementInfoCard';
import EditOrderForm from './components/EditOrderForm';
import { deleteOrder, fetchOrderDetail } from './service/orderDetailService';

export default function GetOrderByIdPage({ mode = 'view' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const order = fetchOrderDetail(id);

  if (!order) {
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

  const handleConfirmDelete = () => {
    deleteOrder(order.id);
    toast.success(`Order #${order.orderId} deleted`);
    setDeleteOpen(false);
    navigate('/orders');
  };

  return (
    <div className="flex flex-col gap-[24px]">
      <OrderActionBar order={order} onDeleteClick={() => setDeleteOpen(true)} />
      <OrderOverviewCard order={order} />

      <div className="grid grid-cols-1 gap-[24px] lg:grid-cols-2">
        <CustomerInfoCard order={order} />
        <MerchantInfoCard order={order} />
      </div>

      <LenderFinancingCard order={order} />
      <SettlementInfoCard order={order} />

      <DeleteOrderModal
        open={deleteOpen}
        orderId={order.orderId}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
