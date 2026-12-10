import Card from '../../components/Card';

export default function GetAllCustomers() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-[#0F172A]">
          Customers
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Monitor registered CleverPe customers and credit profiles.
        </p>
      </div>

      <Card
        title="Customer Directory"
        subtitle="Scheduled for upcoming implementation."
      >
        <p className="text-[13px] text-[#64748B]">
          Customer listing and search controls will be implemented here.
        </p>
      </Card>
    </div>
  );
}
