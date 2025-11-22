'use client'

import { useAccount } from 'wagmi'
import { useUserTickets } from '@/app/hooks/useUserTickets'
import { useEvent } from '@/app/hooks/useTicketingPlatform'
import { format } from 'date-fns'
import { CONTRACTS } from '@/app/config/contracts'

export function MyTickets() {
  const { address, isConnected } = useAccount()
  const { tickets, isLoading, error, refetch } = useUserTickets()

  if (!isConnected) {
    return (
      <section id="my-tickets" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-20">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">My Tickets</h2>
            <p className="text-xl text-gray-400 mb-8">Connect your wallet to view your tickets</p>
          </div>
        </div>
      </section>
    )
  }

  if (isLoading) {
    return (
      <section id="my-tickets" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-8 text-center">My Tickets</h2>
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
            <p className="mt-4 text-gray-400">Loading your tickets...</p>
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section id="my-tickets" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-8 text-center">My Tickets</h2>
          <div className="text-center py-20">
            <p className="text-red-400 mb-4">Error loading tickets</p>
            <button
              onClick={() => refetch()}
              className="px-6 py-3 text-sm font-semibold text-white bg-purple-600 rounded-xl hover:bg-purple-700 transition-all"
            >
              Retry
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (tickets.length === 0) {
    return (
      <section id="my-tickets" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-8 text-center">My Tickets</h2>
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg mb-4">You don't have any tickets yet.</p>
            <p className="text-gray-500 text-sm">Purchase tickets from the events section above!</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="my-tickets" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-8 text-center">My Tickets</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tickets.map((ticket) => (
            <TicketCard key={ticket.tokenId.toString()} ticket={ticket} />
          ))}
        </div>
      </div>
    </section>
  )
}

function TicketCard({ ticket }: { ticket: any }) {
  const { event, isLoading: eventLoading } = useEvent(ticket.eventId)

  const formatDate = (timestamp: number) => {
    try {
      return format(new Date(timestamp * 1000), 'MMMM d, yyyy')
    } catch {
      return 'Date TBD'
    }
  }

  const getEventEmoji = (name?: string) => {
    if (!name) return '🎫'
    const lower = name.toLowerCase()
    if (lower.includes('music') || lower.includes('festival')) return '🎵'
    if (lower.includes('tech') || lower.includes('conference')) return '💻'
    if (lower.includes('art') || lower.includes('exhibition')) return '🎨'
    if (lower.includes('sport')) return '⚽'
    return '🎫'
  }

  return (
    <div className="bg-black rounded-2xl border border-gray-800 overflow-hidden hover:border-purple-500/50 transition-all">
      <div className="relative h-48 bg-linear-to-br from-purple-600 to-blue-600 flex items-center justify-center text-6xl overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent"></div>
        <span className="relative z-10">
          {getEventEmoji(event?.name)}
        </span>
        {ticket.used && (
          <div className="absolute top-4 right-4 px-3 py-1 bg-red-500/80 backdrop-blur-sm rounded-full text-sm text-white font-medium border border-red-400">
            Used
          </div>
        )}
      </div>
      <div className="p-6">
        {eventLoading ? (
          <div className="animate-pulse space-y-2">
            <div className="h-6 bg-gray-800 rounded"></div>
            <div className="h-4 bg-gray-800 rounded"></div>
          </div>
        ) : event ? (
          <>
            <h3 className="text-xl font-bold text-white mb-2">{event.name}</h3>
            <p className="text-gray-400 text-sm mb-4 line-clamp-2">{event.description}</p>
            <div className="space-y-2 mb-4">
              <p className="text-gray-400 flex items-center gap-2 text-sm">
                <span>📅</span> {formatDate(event.date)}
              </p>
              <p className="text-gray-400 flex items-center gap-2 text-sm">
                <span>📍</span> {event.location}
              </p>
              <p className="text-gray-400 flex items-center gap-2 text-sm">
                <span>💰</span> Paid: {parseFloat(ticket.purchasePrice).toFixed(4)} CELO
              </p>
              <p className="text-gray-400 flex items-center gap-2 text-sm">
                <span>🆔</span> Token ID: {ticket.tokenId.toString()}
              </p>
            </div>
          </>
        ) : (
          <div>
            <h3 className="text-xl font-bold text-white mb-2">Event #{ticket.eventId.toString()}</h3>
            <p className="text-gray-400 text-sm mb-4">Loading event details...</p>
            <p className="text-gray-400 flex items-center gap-2 text-sm">
              <span>🆔</span> Token ID: {ticket.tokenId.toString()}
            </p>
          </div>
        )}
        <div className="pt-4 border-t border-gray-800">
          <a
            href={`https://sepolia.celoscan.io/token/${CONTRACTS.TICKET_NFT}?a=${ticket.tokenId.toString()}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-400 hover:text-purple-300 text-sm underline"
          >
            View on Celoscan →
          </a>
        </div>
      </div>
    </div>
  )
}

