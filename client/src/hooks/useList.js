import { useSearchParams } from 'react-router-dom'
import { apiPath } from '../services/api.js'
import { useRequest } from './useRequest.js'

export function useList(path) {
  const [params, setParams] = useSearchParams()
  const query = Object.fromEntries(params)
  const { page: _page, paymentId, ...filters } = query
  const state = useRequest(apiPath(path, query))
  return {
    state,
    query,
    filters,
    paymentId,
    setFilters: next => setParams(paymentId ? { ...next, paymentId } : next),
    setPage: page => setParams({ ...query, page }),
    clearPayment: () => setParams(filters)
  }
}
