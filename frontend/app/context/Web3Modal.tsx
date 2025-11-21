'use client'

import { createAppKit } from '@reown/appkit/react'
import { WagmiProvider } from 'wagmi'
import { defineChain } from 'viem'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'
import { ReactNode, useMemo } from 'react'
import { CELO_SEPOLIA } from '@/app/config/contracts'

// 1. Get projectId from https://cloud.reown.com
// Force read from environment - Next.js sometimes caches this
const getProjectId = () => {
  if (typeof window !== 'undefined') {
    // Client-side: try to get from window or use env
    return process.env.NEXT_PUBLIC_PROJECT_ID || ''
  }
  // Server-side
  return process.env.NEXT_PUBLIC_PROJECT_ID || ''
}

const projectId = getProjectId()

// Debug logging (remove in production)
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  console.log('🔍 Project ID loaded:', projectId ? `${projectId.slice(0, 8)}...` : 'NOT SET')
}

// Define Celo Sepolia chain for Reown with multiple RPC endpoints for reliability
const celoSepolia = defineChain({
  id: CELO_SEPOLIA.id,
  name: CELO_SEPOLIA.name,
  network: CELO_SEPOLIA.network,
  nativeCurrency: CELO_SEPOLIA.nativeCurrency,
  rpcUrls: {
    default: {
      http: [
        'https://rpc.ankr.com/celo_sepolia',
        'https://celo-sepolia.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161',
        'https://alfajores-forno.celo-testnet.org',
      ],
    },
    public: {
      http: [
        'https://rpc.ankr.com/celo_sepolia',
        'https://celo-sepolia.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161',
        'https://alfajores-forno.celo-testnet.org',
      ],
    },
  },
  blockExplorers: {
    default: CELO_SEPOLIA.blockExplorers.default,
  },
  testnet: CELO_SEPOLIA.testnet,
})

// 2. Set up Wagmi adapter with Celo Sepolia
const wagmiAdapter = new WagmiAdapter({
  projectId,
  networks: [celoSepolia],
  ssr: true,
})

// 3. Create modal
createAppKit({
  adapters: [wagmiAdapter],
  networks: [celoSepolia],
  projectId,
  metadata: {
    name: 'Event Ticketing Platform',
    description: 'Decentralized Event Ticketing on Celo',
    url: 'https://ticketing-platform.com',
    icons: ['https://avatars.githubusercontent.com/u/37784886']
  },
  features: {
    analytics: true,
    email: false,
    socials: false
  }
})

export function Web3ModalProvider({ children }: { children: ReactNode }) {
  // 0. Setup queryClient
  const queryClient = useMemo(() => new QueryClient(), [])
  
  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </WagmiProvider>
  )
}
