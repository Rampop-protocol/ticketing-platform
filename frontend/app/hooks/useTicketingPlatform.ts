'use client'

import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { CONTRACTS } from '@/app/config/contracts'
import { TicketingPlatformABI } from '@/app/config/abi'
import { parseEther, formatEther } from 'viem'
import { useMemo } from 'react'

export function useTicketingPlatform() {
  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  })

  return {
    writeContract,
    hash,
    isPending,
    isConfirming,
    isConfirmed,
  }
}

// Hook to get event details
export function useEvent(eventId: bigint | undefined) {
  const { data, isLoading, error, refetch } = useReadContract({
    address: CONTRACTS.TICKETING_PLATFORM as `0x${string}`,
    abi: TicketingPlatformABI as any,
    functionName: 'getEvent',
    args: eventId !== undefined ? [eventId] : undefined,
    query: {
      enabled: eventId !== undefined,
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      gcTime: 30000,
      staleTime: 5000, // Consider stale after 5 seconds (faster refresh)
    },
  })

  const event = useMemo(() => {
    if (!data) return null
    const [
      eventId,
      name,
      description,
      date,
      location,
      price,
      maxTickets,
      soldTickets,
      organizer,
      active,
      cancelled,
    ] = data as [bigint, string, string, bigint, string, bigint, bigint, bigint, string, boolean, boolean]

    return {
      eventId: Number(eventId),
      name,
      description,
      date: Number(date),
      location,
      price: formatEther(price),
      priceWei: price,
      maxTickets: Number(maxTickets),
      soldTickets: Number(soldTickets),
      organizer,
      active,
      cancelled,
      availableTickets: Number(maxTickets) - Number(soldTickets),
    }
  }, [data])

  return { event, isLoading, error, refetch }
}

// Hook to get event count
export function useEventCount() {
  const { data, isLoading, error } = useReadContract({
    address: CONTRACTS.TICKETING_PLATFORM as `0x${string}`,
    abi: TicketingPlatformABI as any,
    functionName: 'getEventCount',
    query: {
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchInterval: 10000, // Refetch every 10 seconds
      gcTime: 30000, // Cache for 30 seconds
      staleTime: 10000, // Consider stale after 10 seconds
    },
  })

  // Debug logging
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    if (error) {
      console.error('❌ Event count error:', error)
      if (error.message?.includes('timeout') || error.message?.includes('TIMEOUT')) {
        console.warn('⚠️ RPC timeout - trying alternative endpoint...')
      }
    }
    if (data !== undefined) {
      console.log('✅ Event count:', Number(data))
    }
  }

  return {
    count: data ? Number(data) : 0,
    isLoading,
    error,
  }
}

// Hook to get available tickets
export function useAvailableTickets(eventId: bigint | undefined) {
  const { data, isLoading } = useReadContract({
    address: CONTRACTS.TICKETING_PLATFORM as `0x${string}`,
    abi: TicketingPlatformABI as any,
    functionName: 'getAvailableTickets',
    args: eventId !== undefined ? [eventId] : undefined,
    query: {
      enabled: eventId !== undefined,
      retry: 2,
      retryDelay: 1000,
    },
  })

  return {
    available: data ? Number(data) : 0,
    isLoading,
  }
}

// Hook to purchase ticket
export function usePurchaseTicket() {
  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  })

  const purchaseTicket = (eventId: number, price: string) => {
    writeContract({
      address: CONTRACTS.TICKETING_PLATFORM as `0x${string}`,
      abi: TicketingPlatformABI as any,
      functionName: 'purchaseTicket',
      args: [BigInt(eventId)],
      value: parseEther(price),
    })
  }

  return {
    purchaseTicket,
    hash,
    isPending,
    isConfirming,
    isConfirmed,
  }
}

// Hook to create event
export function useCreateEvent() {
  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  })

  const createEvent = (
    name: string,
    description: string,
    date: number, // Unix timestamp
    location: string,
    price: string, // In CELO
    maxTickets: number,
    resaleAllowedUntil: number = 0
  ) => {
    writeContract({
      address: CONTRACTS.TICKETING_PLATFORM as `0x${string}`,
      abi: TicketingPlatformABI as any,
      functionName: 'createEvent',
      args: [name, description, BigInt(date), location, parseEther(price), BigInt(maxTickets), BigInt(resaleAllowedUntil)],
    })
  }

  return {
    createEvent,
    hash,
    isPending,
    isConfirming,
    isConfirmed,
  }
}

