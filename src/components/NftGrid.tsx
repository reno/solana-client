import { NftCard } from '@/components/NftCard'
import { currentNetwork } from '@/utils/network'

export interface CollectionNft {
  mintAddress: string
  name: string
  imageUri: string
}

interface NftGridProps {
  nfts: CollectionNft[]
}

export function NftGrid({ nfts }: NftGridProps): JSX.Element {
  const network = currentNetwork

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {nfts.map((nft) => (
        <NftCard
          key={nft.mintAddress}
          name={nft.name}
          imageUri={nft.imageUri}
          mintAddress={nft.mintAddress}
          network={network}
        />
      ))}
    </div>
  )
}
