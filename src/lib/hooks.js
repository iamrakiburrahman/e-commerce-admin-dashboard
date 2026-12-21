import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api, get, errMsg } from './api';

// Paginated, searchable list
export function useList(key, url, extra = {}) {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const params = { page, limit: 10, ...extra, ...(searchTerm ? { searchTerm } : {}) };
  const q = useQuery({ queryKey: [key, params], queryFn: () => get(url, params), placeholderData: (p) => p });
  return {
    ...q,
    rows: q.data?.data ?? [],
    pagination: q.data?.pagination,
    page,
    setPage,
    setSearch: (v) => { setSearchTerm(v); setPage(1); },
    searchTerm,
  };
}

// Mutation with toast + cache invalidation
export function useAction(fn, { invalidate = [], success = 'Done', onSuccess } = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (res) => {
      toast.success(res?.data?.message || success);
      invalidate.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      onSuccess?.(res);
    },
    onError: (e) => toast.error(errMsg(e)),
  });
}

export { api };
