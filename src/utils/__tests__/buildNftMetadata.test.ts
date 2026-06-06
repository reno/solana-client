import { describe, it, expect } from 'vitest'
import { buildNftMetadata } from '../buildNftMetadata'
import type { MintFormData } from '@/types/MintFormData'

const baseFormData: MintFormData = {
  name: 'Test NFT',
  symbol: 'TNFT',
  description: 'A test NFT',
  imageFile: new File([''], 'test.png', { type: 'image/png' }),
  attributes: [{ trait_type: 'Background', value: 'Blue' }],
  royaltyPercent: 5,
}

describe('buildNftMetadata', () => {
  it('converts royaltyPercent to seller_fee_basis_points', () => {
    const metadata = buildNftMetadata(baseFormData, 'https://arweave.net/image')
    expect(metadata.seller_fee_basis_points).toBe(500)
  })

  it('sets seller_fee_basis_points to 0 when royaltyPercent is 0', () => {
    const metadata = buildNftMetadata({ ...baseFormData, royaltyPercent: 0 }, 'https://arweave.net/image')
    expect(metadata.seller_fee_basis_points).toBe(0)
  })

  it('sets seller_fee_basis_points to 10000 when royaltyPercent is 100', () => {
    const metadata = buildNftMetadata({ ...baseFormData, royaltyPercent: 100 }, 'https://arweave.net/image')
    expect(metadata.seller_fee_basis_points).toBe(10000)
  })

  it('sets properties.files with image URI and MIME type', () => {
    const imageUri = 'https://arweave.net/image123'
    const metadata = buildNftMetadata(baseFormData, imageUri)
    expect(metadata.properties.files).toHaveLength(1)
    expect(metadata.properties.files[0].uri).toBe(imageUri)
    expect(metadata.properties.files[0].type).toBe('image/png')
  })

  it('sets properties.category to image', () => {
    const metadata = buildNftMetadata(baseFormData, 'https://arweave.net/image')
    expect(metadata.properties.category).toBe('image')
  })

  it('omits external_url when not provided', () => {
    const metadata = buildNftMetadata(baseFormData, 'https://arweave.net/image')
    expect(metadata.external_url).toBeUndefined()
  })

  it('includes external_url when provided', () => {
    const metadata = buildNftMetadata(
      { ...baseFormData, externalUrl: 'https://example.com' },
      'https://arweave.net/image'
    )
    expect(metadata.external_url).toBe('https://example.com')
  })

  it('sets image field to the provided imageUri', () => {
    const imageUri = 'https://arweave.net/abc123'
    const metadata = buildNftMetadata(baseFormData, imageUri)
    expect(metadata.image).toBe(imageUri)
  })
})
