import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  createLender,
  deactivateLender,
  getAllLenders,
  updateLender,
} from './lenderService';

export function useLenders({ search = '', lenderCode = '', onSaved, onDeactivated, onDeactivateError }) {
  const queryClient = useQueryClient();

  const lendersQuery = useQuery({
    queryKey: ['lenders', search, lenderCode],
    queryFn: () =>
      getAllLenders({
        search: search || undefined,
        lender_id: lenderCode || undefined,
      }),
    placeholderData: keepPreviousData,
  });

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) =>
      id ? updateLender(id, payload) : createLender(payload),
    onSuccess: (saved, vars) => {
      queryClient.invalidateQueries({ queryKey: ['lenders'] });
      toast.success(
        `${saved?.lenderName || 'Lender'} ${vars.id ? 'updated' : 'created'} successfully.`
      );
      onSaved?.();
    },
    onError: (err) => toast.error(err?.message || 'Failed to save lender.'),
  });

  const deactivateMutation = useMutation({
    mutationFn: deactivateLender,
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['lenders'] });
      toast.success(`${updated?.lenderName || 'Lender'} deactivated.`);
      onDeactivated?.();
    },
    onError: (err) => {
      onDeactivateError?.({
        code: err?.code,
        message: err?.message || 'Deactivation failed.',
      });
      toast.error(err?.message || 'Unable to deactivate lender.');
    },
  });

  return { lendersQuery, saveMutation, deactivateMutation };
}
