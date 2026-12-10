import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { createMerchant } from '../getAllMerchants/service/merchantService';
import AddMerchantForm from './components/AddMerchantForm';

export default function CreateMerchant() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createMerchant,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['merchants'] });
      toast.success(`${created?.businessName || 'Merchant'} added successfully.`);
      navigate('/merchants');
    },
    onError: (err) => toast.error(err?.message || 'Failed to add merchant.'),
  });

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <Link
          to="/merchants"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#0037B0]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Merchants</span>
        </Link>
        <h1 className="mt-2 text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-[#0F172A]">
          Add New Merchant
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Onboard a business partner to your CleverPe platform.
        </p>
      </div>

      <AddMerchantForm
        isSaving={mutation.isPending}
        onCancel={() => navigate('/merchants')}
        onSubmit={(payload) => mutation.mutate(payload)}
      />
    </div>
  );
}
