import type { Umi } from '@metaplex-foundation/umi'
import { createGenericFile } from '@metaplex-foundation/umi'
import type { NftMetadata } from '@/types/NftMetadata'

export async function uploadImage(umi: Umi, file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const uint8Array = new Uint8Array(arrayBuffer)
  const genericFile = createGenericFile(uint8Array, file.name, {
    contentType: file.type,
  })
  const [uri] = await umi.uploader.upload([genericFile])
  if (!uri) {
    throw new Error('Irys upload returned no URI for image')
  }
  return uri
}

export async function uploadMetadataJson(umi: Umi, metadata: NftMetadata): Promise<string> {
  const uri = await umi.uploader.uploadJson(metadata)
  if (!uri) {
    throw new Error('Irys upload returned no URI for metadata JSON')
  }
  return uri
}
