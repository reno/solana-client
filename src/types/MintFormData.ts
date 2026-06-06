// src/types/MintFormData.ts
import type { NftAttribute } from './NftMetadata'

export interface MintFormData {
  name: string           // max 32 chars (Metaplex limit)
  symbol: string         // max 10 chars
  description: string
  imageFile: File | null
  attributes: NftAttribute[]
  royaltyPercent: number // 0–100
  externalUrl?: string
}
