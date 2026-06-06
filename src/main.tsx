import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react'
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui'
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
} from '@solana/wallet-adapter-wallets'
import '@solana/wallet-adapter-react-ui/styles.css'
import { UmiProvider } from '@/context/UmiContext'
import { NotificationProvider } from '@/context/NotificationContext'
import { NETWORKS } from '@/utils/network'
import { App } from '@/App'
import './index.css'

declare global {
  interface ImportMeta {
    env: {
      VITE_SOLANA_NETWORK?: string
      VITE_RPC_ENDPOINT?: string
      VITE_IRYS_NODE?: string
    }
  }
}

const network = (import.meta.env.VITE_SOLANA_NETWORK ?? 'devnet') as keyof typeof NETWORKS
const rpcEndpoint = NETWORKS[network].endpoint

function Root(): JSX.Element {
  const wallets = [
    new PhantomWalletAdapter(),
    new SolflareWalletAdapter(),
  ]

  return (
    <BrowserRouter>
      {/* @ts-ignore */}
      <ConnectionProvider endpoint={rpcEndpoint}>
        <WalletProvider wallets={wallets} autoConnect>
          <WalletModalProvider>
            <UmiProvider>
              <NotificationProvider>
                <App />
              </NotificationProvider>
            </UmiProvider>
          </WalletModalProvider>
        </WalletProvider>
      </ConnectionProvider>
    </BrowserRouter>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
)
