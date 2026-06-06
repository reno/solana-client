// src/types/NftMetadata.ts

export interface NftAttribute {
  trait_type: string
  value: string | number
}

export interface NftFile {
  uri: string
  type: string // MIME type, e.g. "image/png"
}

export interface NftProperties {
  files: NftFile[]
  category: 'image' | 'video' | 'audio' | 'html'
}

export interface NftMetadata {
  name: string
  symbol: string
  description: string
  image: string          // Arweave URI of the image
  attributes: NftAttribute[]
  properties: NftProperties
  seller_fee_basis_points?: number  // e.g. 500 = 5%
  external_url?: string
}

export interface MintedNft {
  mintAddress: string    // base58 public key
  name: string
  symbol: string
  uri: string            // Arweave metadata URI
  imageUri: string       // Arweave image URI
  explorerUrl: string
}

export type MintStatus =
  | 'idle'
  | 'uploading-image'
  | 'uploading-metadata'
  | 'minting'
  | 'confirming'
  | 'success'
  | 'error'

export interface MintState {
  status: MintStatus
  mintedNft: MintedNft | null
  error: string | null
}

export interface CollectionNft {
  mintAddress: string
  name: string
  imageUri: string
}
