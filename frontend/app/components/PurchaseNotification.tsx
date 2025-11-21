'use client'

import { useEffect, useState } from 'react'

interface PurchaseNotificationProps {
  isConfirmed: boolean
  hash?: `0x${string}`
  onClose: () => void
}

export function PurchaseNotification({ isConfirmed, hash, onClose }: PurchaseNotificationProps) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (isConfirmed) {
      setShow(true)
      const timer = setTimeout(() => {
        setShow(false)
        onClose()
      }, 5000) // Auto-hide after 5 seconds
      return () => clearTimeout(timer)
    }
  }, [isConfirmed, onClose])

  if (!show || !isConfirmed) return null

  return (
    <div className="fixed top-20 right-4 bg-green-500/20 border border-green-500/50 rounded-lg p-4 max-w-sm z-50 animate-in slide-in-from-right">
      <div className="flex items-start gap-3">
        <div className="text-green-400 text-xl">✅</div>
        <div className="flex-1">
          <p className="text-green-400 font-semibold text-sm">Ticket Purchased!</p>
          <p className="text-green-300 text-xs mt-1">
            Your transaction was successful. The page will refresh shortly.
          </p>
          {hash && (
            <a
              href={`https://sepolia.celoscan.io/tx/${hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-400 text-xs mt-2 underline hover:text-green-300"
            >
              View on Celoscan →
            </a>
          )}
        </div>
        <button
          onClick={() => {
            setShow(false)
            onClose()
          }}
          className="text-green-400 hover:text-green-300 text-lg"
        >
          ×
        </button>
      </div>
    </div>
  )
}

