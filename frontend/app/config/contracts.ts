// Contract addresses on Celo Sepolia Testnet
export const CONTRACTS = {
  TICKET_NFT: '0x2A4690ec1Ef5d97A1366eB69e30C5a2a13E91773',
  TICKETING_PLATFORM: '0x2431B645983ef9A58042479095B80d72100BFf04',
} as const

// Celo Sepolia Testnet Chain ID
export const CHAIN_ID = 11142220

// Network configuration
export const CELO_SEPOLIA = {
  id: CHAIN_ID,
  name: 'Celo Sepolia',
  network: 'celo-sepolia',
  nativeCurrency: {
    decimals: 18,
    name: 'CELO',
    symbol: 'CELO',
  },
  rpcUrls: {
    default: {
      http: [
        'https://rpc.ankr.com/celo_sepolia',
        'https://celo-sepolia.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161', // Public Infura endpoint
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
    default: {
      name: 'Celoscan',
      url: 'https://sepolia.celoscan.io',
    },
  },
  testnet: true,
} as const

