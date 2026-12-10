export default function DeleteOrderModal({ open, orderId, onCancel, onConfirm }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[1px] p-4">
      <div className="w-full max-w-[420px] rounded-[12px] border border-[#e2e8f0] bg-white p-6 shadow-xl">
        <h3 className="text-[18px] font-semibold text-[#0f172a]">Delete Order #{orderId}</h3>
        <p className="mt-2 text-[14px] leading-[20px] text-[#475569]">
          Are you sure you want to delete this order? This action will remove the order and its
          settlement record from the dashboard.
        </p>
        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-[8px] border border-[#e2e8f0] bg-white px-4 py-2 text-[14px] font-medium text-[#0f172a] hover:bg-[#f8fafc] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-[8px] bg-[#dc2626] px-4 py-2 text-[14px] font-medium text-white hover:bg-[#b91c1c] cursor-pointer"
          >
            Delete Order
          </button>
        </div>
      </div>
    </div>
  );
}
