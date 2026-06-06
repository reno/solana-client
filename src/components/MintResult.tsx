import { MintedNft } from '@/types/NftMetadata'

interface MintResultProps {
  nft: MintedNft
  onMintAnother: () => void
}

export default function MintResult({ nft, onMintAnother }: MintResultProps): JSX.Element {
  return (
    <div className="w-full bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
      {/* Success heading */}
      <div className="flex items-center gap-2 mb-6">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
          <svg
            className="h-5 w-5 text-green-600 dark:text-green-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </span>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">NFT Minted Successfully</h2>
      </div>

      {/* NFT image */}
      <div className="mb-6 flex justify-center">
        <img
          src={nft.imageUri}
          alt={nft.name}
          className="h-40 w-40 sm:h-48 sm:w-48 md:h-64 md:w-64 rounded-lg object-cover border border-gray-200 dark:border-gray-700"
        />
      </div>

      {/* NFT details */}
      <div className="mb-6 space-y-3">
        {/* Name */}
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Name</p>
          <p className="mt-0.5 text-base font-semibold text-gray-900 dark:text-white truncate">{nft.name}</p>
        </div>

        {/* Mint address */}
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Mint Address</p>
          <p className="mt-0.5 break-all font-mono text-sm text-gray-700 dark:text-gray-300">{nft.mintAddress}</p>
        </div>

        {/* Explorer link */}
        <div>
          <a
            href={nft.explorerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
          >
            View on Solana Explorer
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
          </a>
        </div>
      </div>

      {/* Mint Another button */}
      <button
        type="button"
        onClick={onMintAnother}
        className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-400 transition-colors"
      >
        Mint Another
      </button>
    </div>
  )
}
