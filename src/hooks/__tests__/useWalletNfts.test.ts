// src/hooks/__tests__/useWalletNfts.test.ts
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import type { Umi } from '@metaplex-foundation/umi'
import type { PublicKey } from '@metaplex-foundation/umi'
import type { DigitalAsset } from '@metaplex-foundation/mpl-token-metadata'
import { useWalletNfts } from '@/hooks/useWalletNfts'
import { useWallet } from '@solana/wallet-adapter-react'
import { useUmi } from '@/context/UmiContext'
import * as tokenMetadata from '@metaplex-foundation/mpl-token-metadata'

vi.mock('@/context/UmiContext', () => ({
  useUmi: vi.fn(),
}))

vi.mock('@solana/wallet-adapter-react', () => ({
  useWallet: vi.fn(),
}))

vi.mock('@metaplex-foundation/mpl-token-metadata', () => ({
  fetchAllDigitalAssetByOwner: vi.fn(),
}))

vi.mock('@metaplex-foundation/umi', () => ({
  publicKey: vi.fn((value) => value),
}))

vi.mock('@/utils/network', () => ({
  currentConfig: {
    endpoint: 'https://devnet.helius-rpc.com',
    irysNode: 'https://devnet.irys.xyz',
  },
}))

vi.mock('@metaplex-foundation/umi-bundle-defaults', () => ({
  createUmi: vi.fn(),
}))

vi.mock('@solana/web3.js', () => ({
  clusterApiUrl: vi.fn((cluster: string) => `https://${cluster}.solana.com`),
}))

describe('useWalletNfts', () => {
  const originalWarn = console.warn
  const originalFetch = globalThis.fetch

  beforeAll(() => {
    vi.clearAllMocks()
    console.warn = () => {}
    globalThis.fetch = vi.fn() as unknown as typeof fetch
  })

  afterEach(() => {
    console.warn = originalWarn
    globalThis.fetch = originalFetch
  })

  function createMockUmi(): Umi {
    return {
      uploader: {
        upload: vi.fn(),
        uploadJson: vi.fn(),
      },
      wallet: {
        publicKey: { toString: () => 'mock-wallet-public-key' },
      },
      connection: {
        commitment: 'confirmed' as const,
      },
    } as unknown as Umi
  }

  it('sets loading to true during fetch and false when complete', async () => {
    const mockUmi = createMockUmi()
    const mockWallet = {
      connected: true,
      publicKey: { toString: () => 'mock-wallet-address' },
    }

    vi.mocked(useWallet).mockReturnValue(mockWallet)
    vi.mocked(useUmi).mockReturnValue(mockUmi)

    const mockFetchAllDigitalAssetByOwner = vi.mocked(tokenMetadata.fetchAllDigitalAssetByOwner)

    const mockFetch = vi.fn()
    globalThis.fetch = mockFetch as unknown as typeof fetch

    mockFetchAllDigitalAssetByOwner.mockResolvedValue([
      {
        publicKey: 'mint1' as PublicKey,
        mint: {
          publicKey: 'mint1' as PublicKey,
        } as any,
        metadata: { name: 'NFT 1', uri: 'https://metadata1.com' } as any,
      } as unknown as DigitalAsset,
    ])

    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ image: 'https://image1.com' }),
    })

    const { result } = renderHook(() => useWalletNfts())

    // Wait for loading to become true (effect runs after render)
    await waitFor(() => {
      expect(result.current.loading).toBe(true)
    }, { timeout: 2000 })

    // Wait for loading to become false (fetch completes)
    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    }, { timeout: 2000 })

    expect(result.current.nfts).toHaveLength(1)
  })

  it('populates nfts array with resolved imageUri on successful fetch', async () => {
    const mockUmi = createMockUmi()
    const mockWallet = {
      connected: true,
      publicKey: { toString: () => 'mock-wallet-address' },
    }

    vi.mocked(useWallet).mockReturnValue(mockWallet)
    vi.mocked(useUmi).mockReturnValue(mockUmi)

    const mockFetchAllDigitalAssetByOwner = vi.mocked(tokenMetadata.fetchAllDigitalAssetByOwner)

    const mockFetch = vi.fn()
    globalThis.fetch = mockFetch as unknown as typeof fetch

    mockFetchAllDigitalAssetByOwner.mockResolvedValue([
      {
        publicKey: 'mint1' as PublicKey,
        mint: {
          publicKey: 'mint1' as PublicKey,
        } as any,
        metadata: { name: 'NFT 1', uri: 'https://metadata1.com' } as any,
      } as unknown as DigitalAsset,
      {
        publicKey: 'mint2' as PublicKey,
        mint: {
          publicKey: 'mint2' as PublicKey,
        } as any,
        metadata: { name: 'NFT 2', uri: 'https://metadata2.com' } as any,
      } as unknown as DigitalAsset,
    ])

    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ image: 'https://image1.com' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ image: 'https://image2.com' }),
      })

    const { result } = renderHook(() => useWalletNfts())

    await waitFor(() => {
      expect(result.current.nfts).toHaveLength(2)
    })

    expect(result.current.nfts).toEqual([
      {
        mintAddress: 'mint1',
        name: 'NFT 1',
        imageUri: 'https://image1.com',
      },
      {
        mintAddress: 'mint2',
        name: 'NFT 2',
        imageUri: 'https://image2.com',
      },
    ])
  })

  it('uses placeholder image for partial off-chain metadata failures', async () => {
    const mockUmi = createMockUmi()
    const mockWallet = {
      connected: true,
      publicKey: { toString: () => 'mock-wallet-address' },
    }

    vi.mocked(useWallet).mockReturnValue(mockWallet)
    vi.mocked(useUmi).mockReturnValue(mockUmi)

    const mockFetchAllDigitalAssetByOwner = vi.mocked(tokenMetadata.fetchAllDigitalAssetByOwner)

    const mockFetch = vi.fn()
    globalThis.fetch = mockFetch as unknown as typeof fetch

    mockFetchAllDigitalAssetByOwner.mockResolvedValue([
      {
        publicKey: 'mint1' as PublicKey,
        mint: {
          publicKey: 'mint1' as PublicKey,
        } as any,
        metadata: { name: 'NFT 1', uri: 'https://metadata1.com' } as any,
      } as unknown as DigitalAsset,
      {
        publicKey: 'mint2' as PublicKey,
        mint: {
          publicKey: 'mint2' as PublicKey,
        } as any,
        metadata: { name: 'NFT 2', uri: 'https://metadata2.com' } as any,
      } as unknown as DigitalAsset,
    ])

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ image: 'https://image1.com' }),
    })

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
    })

    const { result } = renderHook(() => useWalletNfts())

    await waitFor(() => {
      expect(result.current.nfts).toHaveLength(2)
    })

    expect(result.current.nfts).toEqual([
      {
        mintAddress: 'mint1',
        name: 'NFT 1',
        imageUri: 'https://image1.com',
      },
      {
        mintAddress: 'mint2',
        name: 'NFT 2',
        imageUri: 'https://placehold.co/400x300/e0e0e0/999999?text=NFT',
      },
    ])
  })

  it('sets error string on total fetch failure', async () => {
    const mockUmi = createMockUmi()
    const mockWallet = {
      connected: true,
      publicKey: { toString: () => 'mock-wallet-address' },
    }

    vi.mocked(useWallet).mockReturnValue(mockWallet)
    vi.mocked(useUmi).mockReturnValue(mockUmi)

    const mockFetchAllDigitalAssetByOwner = vi.mocked(tokenMetadata.fetchAllDigitalAssetByOwner)

    mockFetchAllDigitalAssetByOwner.mockRejectedValue(new Error('Network error'))

    const { result } = renderHook(() => useWalletNfts())

    await waitFor(() => {
      expect(result.current.error).toBe('Failed to fetch wallet NFTs. Please try again.')
    })

    expect(result.current.nfts).toEqual([])
  })

  it('refetch function re-triggers the fetch', async () => {
    const mockUmi = createMockUmi()
    const mockWallet = {
      connected: true,
      publicKey: { toString: () => 'mock-wallet-address' },
    }

    vi.mocked(useWallet).mockReturnValue(mockWallet)
    vi.mocked(useUmi).mockReturnValue(mockUmi)

    const mockFetchAllDigitalAssetByOwner = vi.mocked(tokenMetadata.fetchAllDigitalAssetByOwner)

    const mockFetch = vi.fn()
    globalThis.fetch = mockFetch as unknown as typeof fetch

    mockFetchAllDigitalAssetByOwner.mockResolvedValue([
      {
        publicKey: 'mint1' as PublicKey,
        mint: {
          publicKey: 'mint1' as PublicKey,
        } as any,
        metadata: { name: 'NFT 1', uri: 'https://metadata1.com' } as any,
      } as unknown as DigitalAsset,
    ])

    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ image: 'https://image1.com' }),
    })

    const { result } = renderHook(() => useWalletNfts())

    await waitFor(() => {
      expect(result.current.nfts).toHaveLength(1)
    })

    mockFetchAllDigitalAssetByOwner.mockResolvedValue([
      {
        publicKey: 'mint2' as PublicKey,
        mint: {
          publicKey: 'mint2' as PublicKey,
        } as any,
        metadata: { name: 'NFT 2', uri: 'https://metadata2.com' } as any,
      } as unknown as DigitalAsset,
    ])

    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ image: 'https://image2.com' }),
    })

    act(() => {
      result.current.refetch()
    })

    await waitFor(() => {
      expect(result.current.nfts).toHaveLength(1)
    })

    expect(result.current.nfts[0].mintAddress).toBe('mint2')
    expect(result.current.nfts[0].name).toBe('NFT 2')
  })

  it('returns empty nfts array when wallet is disconnected', async () => {
    const mockUmi = createMockUmi()
    const mockWallet = {
      connected: false,
      publicKey: null,
    }

    vi.mocked(useWallet).mockReturnValue(mockWallet)
    vi.mocked(useUmi).mockReturnValue(mockUmi)

    const { result } = renderHook(() => useWalletNfts())

    await waitFor(() => {
      expect(result.current.nfts).toEqual([])
    })

    expect(result.current.error).toBeNull()
  })

  it('handles metadata without image field by using placeholder', async () => {
    const mockUmi = createMockUmi()
    const mockWallet = {
      connected: true,
      publicKey: { toString: () => 'mock-wallet-address' },
    }

    vi.mocked(useWallet).mockReturnValue(mockWallet)
    vi.mocked(useUmi).mockReturnValue(mockUmi)

    const mockFetchAllDigitalAssetByOwner = vi.mocked(tokenMetadata.fetchAllDigitalAssetByOwner)

    const mockFetch = vi.fn()
    globalThis.fetch = mockFetch as unknown as typeof fetch

    mockFetchAllDigitalAssetByOwner.mockResolvedValue([
      {
        publicKey: 'mint1' as PublicKey,
        mint: {
          publicKey: 'mint1' as PublicKey,
        } as any,
        metadata: { name: 'NFT 1', uri: 'https://metadata1.com' } as any,
      } as unknown as DigitalAsset,
    ])

    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    })

    const { result } = renderHook(() => useWalletNfts())

    await waitFor(() => {
      expect(result.current.nfts).toHaveLength(1)
    })

    expect(result.current.nfts[0].imageUri).toBe(
      'https://placehold.co/400x300/e0e0e0/999999?text=NFT'
    )
  })

  it('sets error to null when wallet disconnects', async () => {
    const mockUmi = createMockUmi()
    const mockWalletConnected = {
      connected: true,
      publicKey: { toString: () => 'mock-wallet-address' },
    }

    vi.mocked(useWallet).mockReturnValue(mockWalletConnected)
    vi.mocked(useUmi).mockReturnValue(mockUmi)

    const mockFetchAllDigitalAssetByOwner = vi.mocked(tokenMetadata.fetchAllDigitalAssetByOwner)

    mockFetchAllDigitalAssetByOwner.mockRejectedValue(new Error('Network error'))

    const { result, rerender } = renderHook(() => useWalletNfts())

    await waitFor(() => {
      expect(result.current.error).toBe('Failed to fetch wallet NFTs. Please try again.')
    })

    const mockWalletDisconnected = {
      connected: false,
      publicKey: null,
    }

    vi.mocked(useWallet).mockReturnValue(mockWalletDisconnected)
    rerender()

    await waitFor(() => {
      expect(result.current.error).toBeNull()
    })
  })
})
