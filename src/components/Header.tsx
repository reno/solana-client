import { Link } from 'react-router-dom'
import { WalletButton } from './WalletButton'

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3 sm:space-x-4 md:space-x-8">
            <Link to="/" className="text-base sm:text-lg md:text-xl font-bold text-gray-900 dark:text-white hover:text-purple-600 dark:hover:text-purple-400 transition-colors flex-shrink-0">
              Solana NFT Mint
            </Link>
            <nav className="hidden md:flex space-x-4 md:space-x-8">
              <Link to="/" className="text-sm md:text-base text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors">
                Mint
              </Link>
              <Link to="/collection" className="text-sm md:text-base text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors">
                Collection
              </Link>
            </nav>
          </div>
          <div className="flex items-center">
            <WalletButton />
          </div>
        </div>
      </div>
    </header>
  )
}
