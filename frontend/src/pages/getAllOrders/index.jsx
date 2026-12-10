import Card from '../../components/Card';

export default function GetAllOrders() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-[#0F172A]">
          Orders
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Track financing orders, settlements, and repayment statuses.
        </p>
      </div>

      <Card
        title="Orders Directory"
        subtitle="Scheduled for upcoming implementation."
      >
        <p className="text-[13px] text-[#64748B]">
          Full order management and filters will be implemented here.
        </p>
      </Card>
    </div>
  );
}
