import type { TSwapResult } from '@cityofzion/bs-multichain'
import { SwapOrchestrator } from '@cityofzion/bs-multichain'
import { useQuery } from '@tanstack/react-query'

import { BlockchainServiceHelper } from '@/helpers/BlockchainServiceHelper'
import { ReactQueryHelper } from '@/helpers/ReactQueryHelper'

export type TSwapOrderResult = TSwapResult & {
  executionError?: string
}

export const PENDING_SWAP_STATUSES: TSwapResult['status'][] = ['confirming', 'exchanging']

const getSwapOrderExecutionErrorQueryKey = (orderId?: string) => ['swap-order-execution-error', orderId]

// Errors thrown while executing the order locally (e.g. signing rejected) never reach the swap API
export const setSwapOrderExecutionError = (orderId: string, message: string) => {
  ReactQueryHelper.client.setQueryData(getSwapOrderExecutionErrorQueryKey(orderId), message)
}

export const useSwapOrderQuery = (orderId?: string) => {
  const { data: executionError } = useQuery<string | null>({
    queryKey: getSwapOrderExecutionErrorQueryKey(orderId),
    queryFn: () => null,
    // Only filled by setSwapOrderExecutionError
    enabled: false,
  })

  return useQuery({
    queryKey: ['swap-order', orderId],
    queryFn: () => SwapOrchestrator.getOrder(orderId!, BlockchainServiceHelper.bsAggregator),
    enabled: !!orderId,
    staleTime: 0,
    select: (data): TSwapOrderResult => {
      if (executionError) return { ...data, status: 'failed', executionError }
      return data
    },
    // Keeps polling while the swap is still in progress
    refetchInterval: query => {
      if (executionError) return false

      const status = query.state.data?.status
      return status && PENDING_SWAP_STATUSES.includes(status) ? 4000 : false
    },
  })
}
