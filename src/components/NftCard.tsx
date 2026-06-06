import { getExplorerUrl } from '@/utils/explorerUrl'
import type { SolanaNetwork } from '@/utils/network'

interface NftCardProps {
  name: string
  imageUri: string
  mintAddress: string
  network: SolanaNetwork
}

export function NftCard({ name, imageUri, mintAddress, network }: NftCardProps): JSX.Element {
  const explorerUrl = getExplorerUrl(mintAddress, network)

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
      {/* NFT image */}
      <div className="aspect-square w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          src={imageUri}
          alt={name}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Card body */}
      <div className="flex flex-col gap-2 p-4">
        {/* NFT name */}
        <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">{name}</p>

        {/* Mint address + explorer link */}
        <a
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
          title={mintAddress}
        >
          <span className="truncate font-mono">
            {mintAddress.slice(0, 4)}…{mintAddress.slice(-4)}
          </span>
          {/* External link icon */}
          <svg
            className="h-3 w-3 shrink-0"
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
  )
}
