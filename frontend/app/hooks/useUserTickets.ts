'use client'

import { useAccount } from 'wagmi'
import { useReadContract } from 'wagmi'
import { useQuery } from '@tanstack/react-query'
import { formatEther, decodeEventLog } from 'viem'
import { CONTRACTS } from '@/app/config/contracts'
import { TicketNFTABI } from '@/app/config/abi'
import { usePublicClient } from 'wagmi'

interface TicketInfo {
  tokenId: bigint
  eventId: bigint
  purchasePrice: string
  purchaseTime: number
  originalOwner: `0x${string}`
  used: boolean
}

// Hook to get user's ticket balance
export function useUserTicketBalance() {
  const { address } = useAccount()
  
  const { data: balance, isLoading, error } = useReadContract({
    address: CONTRACTS.TICKET_NFT as `0x${string}`,
    abi: TicketNFTABI as any,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  })

  return {
    balance: balance ? Number(balance) : 0,
    isLoading,
    error,
  }
}

// Hook to get all tickets owned by the user
// We'll query Transfer events to find tokens transferred to the user
export function useUserTickets() {
  const { address } = useAccount()
  const { balance } = useUserTicketBalance()
  const publicClient = usePublicClient()

  const { data: tickets, isLoading, error, refetch } = useQuery({
    queryKey: ['userTickets', address, balance],
    queryFn: async (): Promise<TicketInfo[]> => {
      if (!address || !publicClient || balance === 0) return []

      try {
        let ownedTokenIds: bigint[] = []

        // Try to query Transfer events first (more efficient if it works)
        try {
          const transferEvent = (TicketNFTABI as any[]).find(
            (item) => item.type === 'event' && item.name === 'Transfer'
          )

          if (transferEvent) {
            // Get the current block number and query from a reasonable range
            // Query last 5,000 blocks (approximately last day on testnet)
            const currentBlock = await publicClient.getBlockNumber()
            const fromBlock = currentBlock > BigInt(5000) ? currentBlock - BigInt(5000) : BigInt(0)

            const transferLogs = await publicClient.getLogs({
              address: CONTRACTS.TICKET_NFT as `0x${string}`,
              event: transferEvent,
              args: {
                to: address,
              },
              fromBlock,
              toBlock: currentBlock,
            })

            // Get unique token IDs from events
            const tokenIds = new Set<bigint>()
            for (const log of transferLogs) {
              // Decode the log to get the tokenId
              try {
                const decoded = decodeEventLog({
                  abi: TicketNFTABI as any,
                  data: log.data,
                  topics: log.topics,
                }) as any
                if (decoded?.args?.tokenId !== undefined) {
                  const tokenId = decoded.args.tokenId as bigint
                  tokenIds.add(tokenId)
                }
              } catch (err) {
                // Skip logs that can't be decoded
                console.warn('Failed to decode log:', err)
              }
            }

            // Verify current ownership for each token
            for (const tokenId of tokenIds) {
              try {
                const owner = await publicClient.readContract({
                  address: CONTRACTS.TICKET_NFT as `0x${string}`,
                  abi: TicketNFTABI as any,
                  functionName: 'ownerOf',
                  args: [tokenId],
                }) as `0x${string}`
                if (owner.toLowerCase() === address.toLowerCase()) {
                  ownedTokenIds.push(tokenId)
                }
              } catch (err) {
                // Token might not exist or be burned
              }
            }
          }
        } catch (eventError: any) {
          // If event query fails (e.g., "block range too large"), fall back to checking token IDs
          console.warn('Event query failed, falling back to token ID check:', eventError?.message)
          
          // Fallback: Check a reasonable range of token IDs directly
          // Since balance is small, we can check a limited range
          const maxTokenIdToCheck = Math.min(1000, balance * 10) // Check up to 10x the balance or 1000, whichever is smaller
          
          for (let i = 0; i < maxTokenIdToCheck; i++) {
            try {
              const owner = await publicClient.readContract({
                address: CONTRACTS.TICKET_NFT as `0x${string}`,
                abi: TicketNFTABI as any,
                functionName: 'ownerOf',
                args: [BigInt(i)],
              }) as `0x${string}`
              if (owner.toLowerCase() === address.toLowerCase()) {
                ownedTokenIds.push(BigInt(i))
                // If we found all tickets, we can stop early
                if (ownedTokenIds.length >= balance) break
              }
            } catch (err) {
              // Token doesn't exist, continue
            }
          }
        }

        // Fetch ticket info for each owned token
        const ticketInfoPromises = ownedTokenIds.map(async (tokenId) => {
          try {
            const ticketInfo = await publicClient.readContract({
              address: CONTRACTS.TICKET_NFT as `0x${string}`,
              abi: TicketNFTABI as any,
              functionName: 'getTicketInfo',
              args: [tokenId],
            })

            const [eventId, purchasePrice, purchaseTime, originalOwner, used] = ticketInfo as [
              bigint,
              bigint,
              bigint,
              `0x${string}`,
              boolean
            ]

            return {
              tokenId,
              eventId,
              purchasePrice: formatEther(purchasePrice),
              purchaseTime: Number(purchaseTime),
              originalOwner,
              used,
            }
          } catch (err) {
            console.error(`Error fetching ticket info for token ${tokenId}:`, err)
            return null
          }
        })

        const ticketInfos = (await Promise.all(ticketInfoPromises)).filter(
          (ticket): ticket is TicketInfo => ticket !== null
        )

        return ticketInfos
      } catch (err) {
        console.error('Error fetching user tickets:', err)
        return []
      }
    },
    enabled: !!address && !!publicClient && balance > 0,
    retry: 2,
    staleTime: 30000,
  })

  return {
    tickets: tickets || [],
    isLoading,
    error,
    refetch,
  }
}
