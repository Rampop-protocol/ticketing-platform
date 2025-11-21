'use client'

import { useState } from 'react'
import { useAccount, useChainId } from 'wagmi'
import { useAppKit } from '@reown/appkit/react'
import { useCreateEvent } from '@/app/hooks/useTicketingPlatform'
import { CHAIN_ID } from '@/app/config/contracts'

export function CreateEvent() {
  const { isConnected } = useAccount()
  const chainId = useChainId()
  const { open } = useAppKit()
  const { createEvent, isPending, isConfirming, isConfirmed } = useCreateEvent()
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    date: '',
    location: '',
    price: '',
    maxTickets: '',
  })

  const isWrongNetwork = chainId !== CHAIN_ID

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!isConnected || isWrongNetwork) {
      open()
      return
    }

    const dateTimestamp = Math.floor(new Date(formData.date).getTime() / 1000)
    
    createEvent(
      formData.name,
      formData.description,
      dateTimestamp,
      formData.location,
      formData.price,
      parseInt(formData.maxTickets),
      0 // No resale deadline
    )
  }

  if (!isConnected) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 mb-4">Connect your wallet to create events</p>
        <button
          onClick={() => open()}
          className="px-6 py-3 text-sm font-semibold text-white bg-linear-to-r from-purple-600 to-blue-600 rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all"
        >
          Connect Wallet
        </button>
      </div>
    )
  }

  if (isWrongNetwork) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 mb-4">Please switch to Celo Sepolia testnet</p>
        <button
          onClick={() => open()}
          className="px-6 py-3 text-sm font-semibold text-white bg-linear-to-r from-purple-600 to-blue-600 rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all"
        >
          Switch Network
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto bg-black rounded-2xl border border-gray-800 p-8">
      <h2 className="text-3xl font-bold text-white mb-6">Create New Event</h2>
      
      {isConfirmed && (
        <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg text-green-400">
          Event created successfully! 🎉
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Event Name
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
            placeholder="Summer Music Festival 2025"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Description
          </label>
          <textarea
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
            rows={4}
            placeholder="An amazing music festival..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Event Date
            </label>
            <input
              type="datetime-local"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Max Tickets
            </label>
            <input
              type="number"
              required
              min="1"
              value={formData.maxTickets}
              onChange={(e) => setFormData({ ...formData, maxTickets: e.target.value })}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
              placeholder="500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Location
          </label>
          <input
            type="text"
            required
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
            placeholder="Central Park, NYC"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Ticket Price (CELO)
          </label>
          <input
            type="number"
            required
            min="0"
            step="0.001"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
            placeholder="0.05"
          />
        </div>

        <button
          type="submit"
          disabled={isPending || isConfirming}
          className="w-full px-6 py-3 text-sm font-semibold text-white bg-linear-to-r from-purple-600 to-blue-600 rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg shadow-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending || isConfirming ? 'Creating Event...' : 'Create Event'}
        </button>
      </form>
    </div>
  )
}

