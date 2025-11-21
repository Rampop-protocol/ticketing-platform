'use client'

import { useAccount, useChainId } from 'wagmi'
import { useAppKit } from '@reown/appkit/react'
import { CHAIN_ID } from '@/app/config/contracts'

export function NetworkStatus() {
  const { isConnected } = useAccount()
  const chainId = useChainId()
  const { open } = useAppKit()
  const isWrongNetwork = chainId !== CHAIN_ID

  if (!isConnected) return null

  if (isWrongNetwork) {
    return (
      <div className="fixed bottom-4 right-4 bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-4 max-w-sm z-50">
        <div className="flex items-center gap-3">
          <div className="text-yellow-400 text-xl">⚠️</div>
          <div className="flex-1">
            <p className="text-yellow-400 font-semibold text-sm">Wrong Network</p>
            <p className="text-yellow-300 text-xs mt-1">
              Please switch to Celo Sepolia (Chain ID: {CHAIN_ID})
            </p>
          </div>
          <button
            onClick={() => open()}
            className="px-3 py-1.5 text-xs font-medium text-yellow-400 bg-yellow-500/20 rounded hover:bg-yellow-500/30 transition-colors"
          >
            Switch
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 bg-green-500/20 border border-green-500/50 rounded-lg p-3 max-w-sm z-50">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
        <p className="text-green-400 text-xs font-medium">Connected to Celo Sepolia</p>
      </div>
    </div>
  )
}

