'use client'

import { useAppKit } from '@reown/appkit/react'
import { useAccount, useChainId } from 'wagmi'
import { useEventCount, useEvent, usePurchaseTicket } from '@/app/hooks/useTicketingPlatform'
import { CHAIN_ID } from '@/app/config/contracts'
import { useMemo, useState, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { PurchaseNotification } from './PurchaseNotification'
import { format } from 'date-fns'

// Component to fetch and display a single event
function EventCard({ 
  eventId, 
  onPurchase, 
  isPurchasingGlobal,
  isConfirmingGlobal,
  purchasingEventId
}: { 
  eventId: number
  onPurchase: (id: number, price: string) => void
  isPurchasingGlobal: boolean
  isConfirmingGlobal: boolean
  purchasingEventId: number | null
}) {
  // All hooks must be called before any conditional returns
  const { event, isLoading, error } = useEvent(BigInt(eventId))
  const { open } = useAppKit()
  const { isConnected, address } = useAccount()
  const chainId = useChainId()
  const isWrongNetwork = chainId !== CHAIN_ID
  const [localPurchasing, setLocalPurchasing] = useState(false)

  // Reset local purchasing state when purchase is confirmed or when global state resets
  useEffect(() => {
    if (!isPurchasingGlobal && !isConfirmingGlobal && purchasingEventId !== eventId) {
      setLocalPurchasing(false)
    }
  }, [isPurchasingGlobal, isConfirmingGlobal, purchasingEventId, eventId])

  // Check if this specific event is being purchased
  const isPurchasingThis = (isPurchasingGlobal && purchasingEventId === eventId) || localPurchasing

  // Now we can do conditional returns after all hooks
  if (isLoading) {
    return (
      <div className="bg-black rounded-2xl border border-gray-800 p-6 animate-pulse">
        <div className="h-56 bg-gray-800 rounded-lg mb-4"></div>
        <div className="h-6 bg-gray-800 rounded mb-2"></div>
        <div className="h-4 bg-gray-800 rounded"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-black rounded-2xl border border-red-500/50 p-6">
        <p className="text-red-400 text-sm">Error loading event {eventId}</p>
        <p className="text-gray-500 text-xs mt-2">Check console for details</p>
      </div>
    )
  }

  if (!event || !event.active || event.cancelled) return null

  const handlePurchase = () => {
    if (!isConnected || isWrongNetwork) {
      open()
      return
    }
    // Prevent duplicate purchases
    if (isPurchasingThis || isConfirmingGlobal || event.availableTickets === 0) {
      console.log('Purchase blocked:', { isPurchasingThis, isConfirmingGlobal, availableTickets: event.availableTickets, localPurchasing })
      return
    }
    console.log('Initiating purchase for event:', event.eventId)
    setLocalPurchasing(true) // Set local state immediately to disable button
    onPurchase(event.eventId, event.price)
  }

  // Check if purchase is allowed
  const canPurchase = isConnected && 
                      !isWrongNetwork && 
                      event.availableTickets > 0 && 
                      !isPurchasingThis && 
                      !isConfirmingGlobal

  const getEventEmoji = (name: string) => {
    const lower = name.toLowerCase()
    if (lower.includes('music') || lower.includes('festival')) return '🎵'
    if (lower.includes('tech') || lower.includes('conference')) return '💻'
    if (lower.includes('art') || lower.includes('exhibition')) return '🎨'
    if (lower.includes('sport')) return '⚽'
    return '🎫'
  }

  const formatDate = (timestamp: number) => {
    try {
      return format(new Date(timestamp * 1000), 'MMMM d, yyyy')
    } catch {
      return 'Date TBD'
    }
  }

  return (
    <div className="group bg-black rounded-2xl border border-gray-800 overflow-hidden hover:border-purple-500/50 transition-all hover:shadow-2xl hover:shadow-purple-500/20">
      <div className="relative h-56 bg-linear-to-br from-purple-600 to-blue-600 flex items-center justify-center text-8xl overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent"></div>
        <span className="relative z-10 transform group-hover:scale-110 transition-transform">
          {getEventEmoji(event.name)}
        </span>
        {event.availableTickets === 0 && (
          <div className="absolute top-4 right-4 px-3 py-1 bg-red-500/80 backdrop-blur-sm rounded-full text-sm text-white font-medium border border-red-400">
            Sold Out
          </div>
        )}
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold text-white mb-4 group-hover:text-purple-400 transition-colors">
          {event.name}
        </h3>
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">{event.description}</p>
        <div className="space-y-2 mb-6">
          <p className="text-gray-400 flex items-center gap-2 text-sm">
            <span>📅</span> {formatDate(event.date)}
          </p>
          <p className="text-gray-400 flex items-center gap-2 text-sm">
            <span>📍</span> {event.location}
          </p>
          <p className="text-gray-400 flex items-center gap-2 text-sm">
            <span>🎟️</span> {event.availableTickets} of {event.maxTickets} tickets available
          </p>
        </div>
        <div className="flex items-center justify-between pt-4 border-t border-gray-800">
          <div>
            <div className="text-2xl font-bold text-white mb-1">
              {parseFloat(event.price).toFixed(4)} CELO
            </div>
            <div className="text-sm text-gray-500">Per ticket</div>
          </div>
          {canPurchase ? (
            <button
              onClick={handlePurchase}
              disabled={isPurchasingThis || isConfirmingGlobal || event.availableTickets === 0}
              className="px-6 py-3 text-sm font-semibold text-white bg-linear-to-r from-purple-600 to-blue-600 rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-purple-600 disabled:hover:to-blue-600"
            >
              {isPurchasingThis || isConfirmingGlobal 
                ? (isConfirmingGlobal ? 'Confirming...' : 'Sign Transaction...') 
                : 'Buy Ticket'}
            </button>
          ) : (
            <button
              onClick={() => open()}
              className="px-6 py-3 text-sm font-semibold text-white bg-linear-to-r from-purple-600 to-blue-600 rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50"
            >
              {isWrongNetwork ? 'Switch Network' : 'Connect'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function FeaturedEvents() {
  const { count, isLoading: countLoading } = useEventCount()
  const { purchaseTicket, hash, isPending, isConfirming, isConfirmed } = usePurchaseTicket()
  const { isConnected } = useAccount()
  const queryClient = useQueryClient()
  const [purchaseEventId, setPurchaseEventId] = useState<number | null>(null)
  
  const handlePurchase = (eventId: number, price: string) => {
    setPurchaseEventId(eventId)
    purchaseTicket(eventId, price)
  }

  // Refetch event data after successful purchase
  useEffect(() => {
    if (isConfirmed && hash && purchaseEventId) {
      console.log('✅ Purchase confirmed! Refreshing event data for event:', purchaseEventId)
      
      // Wait a moment for blockchain state to sync, then invalidate queries
      const refreshTimer = setTimeout(() => {
        // Invalidate and refetch all event-related queries
        queryClient.invalidateQueries({ queryKey: ['readContract'] })
        
        // Also refetch event count
        queryClient.invalidateQueries({ 
          queryKey: ['readContract', { functionName: 'getEventCount' }] 
        })
        
        // Force refetch all events
        queryClient.refetchQueries({ queryKey: ['readContract'] })
        
        console.log('🔄 Event data refreshed')
      }, 1500) // Wait 1.5 seconds for blockchain state to sync
      
      // Reset purchase state after UI updates
      const resetTimer = setTimeout(() => {
        setPurchaseEventId(null)
      }, 3000)
      
      return () => {
        clearTimeout(refreshTimer)
        clearTimeout(resetTimer)
      }
    }
  }, [isConfirmed, hash, purchaseEventId, queryClient])

  const eventIds = useMemo(() => {
    if (!count || count === 0) return []
    return Array.from({ length: Math.min(count, 10) }, (_, i) => i + 1)
  }, [count])

  // Debug logging
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log('📊 Events Debug:', { count, countLoading, eventIds, isConnected, isPending, isConfirming, isConfirmed })
  }

  return (
    <section id="events" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Featured Events
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Discover amazing events happening near you
          </p>
        </div>

        {countLoading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
            <p className="mt-4 text-gray-400">Loading events from blockchain...</p>
            <p className="mt-2 text-gray-500 text-sm">This may take a moment if RPC is slow</p>
            <p className="mt-1 text-gray-600 text-xs">Make sure you're connected to Celo Sepolia</p>
          </div>
        ) : eventIds.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">No events available yet.</p>
            <p className="text-gray-500 text-sm mt-2">Check back soon or create your own event!</p>
            {!isConnected && (
              <p className="text-yellow-500 text-sm mt-4">
                💡 Connect your wallet to see events and create new ones
              </p>
            )}
            {isConnected && (
              <p className="text-blue-400 text-sm mt-4">
                ✨ You can create the first event using the form below!
              </p>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {eventIds.map((id) => (
              <EventCard 
                key={id} 
                eventId={id} 
                onPurchase={handlePurchase}
                isPurchasingGlobal={isPending || isConfirming}
                isConfirmingGlobal={isConfirming}
                purchasingEventId={purchaseEventId}
              />
            ))}
          </div>
        )}
      </div>
      
      {/* Purchase Success Notification */}
      {isConfirmed && (
        <PurchaseNotification
          isConfirmed={isConfirmed}
          hash={hash}
          onClose={() => setPurchaseEventId(null)}
        />
      )}
    </section>
  )
}
