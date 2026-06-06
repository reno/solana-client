import { useWallet } from '@solana/wallet-adapter-react'
import { useMintNft } from '@/hooks/useMintNft'
import { MintFormData } from '@/types/MintFormData'
import MintForm from '@/components/MintForm'
import MintProgress from '@/components/MintProgress'
import MintResult from '@/components/MintResult'

export function MintPage(): JSX.Element {
  const { connected } = useWallet()
  const { mintState, mint, reset } = useMintNft()

  const handleSubmit = (formData: MintFormData): void => {
    mint(formData)
  }

  const handleReset = (): void => {
    reset()
  }

  if (!connected) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Mint Your NFT
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Create and mint your own NFT on the Solana blockchain
          </p>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-300">
          <div className="flex items-center gap-3">
            <svg
              className="h-5 w-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
            <span>Connect your wallet to mint</span>
          </div>
        </div>
      </div>
    )
  }

  // Render MintForm when status is 'idle' or 'error'
  if (mintState.status === 'idle' || mintState.status === 'error') {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Mint Your NFT
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Create and mint your own NFT on the Solana blockchain
          </p>
        </div>
        <div className="space-y-6">
          <MintForm
            onSubmit={handleSubmit}
            disabled={!connected || mintState.status !== 'idle'}
          />
          {/* Retry button when status is 'error' */}
          {mintState.status === 'error' && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                Retry
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  // Render MintProgress during active minting phases
  if (
    mintState.status === 'uploading-image' ||
    mintState.status === 'uploading-metadata' ||
    mintState.status === 'minting' ||
    mintState.status === 'confirming'
  ) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Mint Your NFT
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Create and mint your own NFT on the Solana blockchain
          </p>
        </div>
        <MintProgress status={mintState.status} />
      </div>
    )
  }

  // Render MintResult when status is 'success'
  if (mintState.status === 'success' && mintState.mintedNft) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Mint Your NFT
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Create and mint your own NFT on the Solana blockchain
          </p>
        </div>
        <MintResult nft={mintState.mintedNft} onMintAnother={handleReset} />
      </div>
    )
  }

  // Fallback for unreachable state
  return (
    <div className="max-w-4xl mx-auto">
      <p className="text-gray-600 dark:text-gray-300">
        An unexpected error occurred. Please try again.
      </p>
    </div>
  )
}
