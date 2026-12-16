import { useQuery } from '@tanstack/react-query'

import { getCurrentCash } from '../../api/cash.js'

export const CURRENT_CASH_KEY = ['cash', 'current']

/** Caja abierta, o null si no hay ninguna. */
export const useCurrentCash = () =>
  useQuery({ queryKey: CURRENT_CASH_KEY, queryFn: getCurrentCash })
