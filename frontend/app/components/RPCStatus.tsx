'use client'

import { useState, useEffect } from 'react'

export function RPCStatus() {
  const [rpcStatus, setRpcStatus] = useState<'checking' | 'online' | 'offline'>('checking')
  const [activeRpc, setActiveRpc] = useState<string>('')

  useEffect(() => {
    const checkRPC = async () => {
      const rpcs = [
        'https://rpc.ankr.com/celo_sepolia',
        'https://celo-sepolia.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161',
        'https://alfajores-forno.celo-testnet.org',
      ]

      for (const rpc of rpcs) {
        try {
          const response = await fetch(rpc, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              method: 'eth_blockNumber',
              params: [],
              id: 1,
            }),
            signal: AbortSignal.timeout(5000), // 5 second timeout
          })

          if (response.ok) {
            setRpcStatus('online')
            setActiveRpc(rpc)
            return
          }
        } catch (error) {
          console.warn(`RPC ${rpc} failed:`, error)
          continue
        }
      }

      setRpcStatus('offline')
    }

    checkRPC()
    const interval = setInterval(checkRPC, 30000) // Check every 30 seconds
    return () => clearInterval(interval)
  }, [])

  if (rpcStatus === 'checking') return null

  if (rpcStatus === 'offline') {
    return (
      <div className="fixed top-20 right-4 bg-red-500/20 border border-red-500/50 rounded-lg p-3 max-w-sm z-50">
        <p className="text-red-400 text-xs font-medium">⚠️ RPC Connection Issues</p>
        <p className="text-red-300 text-xs mt-1">Trying alternative endpoints...</p>
      </div>
    )
  }

  return null // Don't show anything if online
}

