import type { MintFormData } from '@/types/MintFormData'
import type { NftMetadata } from '@/types/NftMetadata'

export function buildNftMetadata(formData: MintFormData, imageUri: string): NftMetadata {
  const metadata: NftMetadata = {
    name: formData.name,
    symbol: formData.symbol,
    description: formData.description,
    image: imageUri,
    attributes: formData.attributes,
    properties: {
      files: [
        {
          uri: imageUri,
          type: formData.imageFile?.type ?? 'image/png',
        },
      ],
      category: 'image',
    },
    seller_fee_basis_points: formData.royaltyPercent * 100,
  }

  if (formData.externalUrl) {
    metadata.external_url = formData.externalUrl
  }

  return metadata
}
