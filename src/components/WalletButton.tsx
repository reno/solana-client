import { useWallet } from '@solana/wallet-adapter-react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import { useNotification } from '@/context/NotificationContext'

export function WalletButton() {
  const { connected, publicKey, connect, disconnect } = useWallet()
  const { notify } = useNotification()

  const handleConnect = async () => {
    try {
      await connect()
    } catch (error) {
      console.error('Wallet connection error:', error)
      notify('error', 'Wallet connection failed. Please try again.')
    }
  }

  const handleDisconnect = () => {
    disconnect()
  }

  if (connected && publicKey) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {publicKey.toString().slice(0, 4)}...{publicKey.toString().slice(-4)}
        </span>
        <button
          onClick={handleDisconnect}
          className="text-xs text-red-500 hover:text-red-600 underline"
        >
          Disconnect
        </button>
      </div>
    )
  }

  return (
    <WalletMultiButton
      className="bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm sm:text-base"
      onClick={handleConnect}
    />
  )
}
