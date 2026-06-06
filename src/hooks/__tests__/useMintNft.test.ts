// src/hooks/__tests__/useMintNft.test.ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { generateSigner as originalGenerateSigner, percentAmount } from '@metaplex-foundation/umi'
import { createNft } from '@metaplex-foundation/mpl-token-metadata'
import type { Umi } from '@metaplex-foundation/umi'
import type { KeypairSigner } from '@metaplex-foundation/umi'
import { useMintNft } from '@/hooks/useMintNft'
import * as uploadMetadata from '@/utils/uploadMetadata'
import * as buildNftMetadata from '@/utils/buildNftMetadata'
import * as errorMessages from '@/utils/errorMessages'
import { useNotification } from '@/context/NotificationContext'
import { useUmi } from '@/context/UmiContext'

vi.mock('@/utils/uploadMetadata', () => ({
  uploadImage: vi.fn(),
  uploadMetadataJson: vi.fn(),
}))

vi.mock('@/utils/buildNftMetadata', () => ({
  buildNftMetadata: vi.fn(),
}))

vi.mock('@/utils/errorMessages', () => ({
  mapMintError: vi.fn(),
}))

vi.mock('@/utils/network', () => ({
  currentNetwork: 'devnet' as const,
}))

vi.mock('@/utils/explorerUrl', () => ({
  getExplorerUrl: vi.fn(),
}))

vi.mock('@/context/NotificationContext', () => ({
  useNotification: vi.fn(),
}))

vi.mock('@/context/UmiContext', () => ({
  useUmi: vi.fn(),
}))

vi.mock('@metaplex-foundation/umi', () => ({
  generateSigner: vi.fn(),
  percentAmount: vi.fn(),
}))

vi.mock('@metaplex-foundation/mpl-token-metadata', () => ({
  createNft: vi.fn(),
}))

function createMockFile(name: string, type: string, size: number): File {
  const content = new Uint8Array(size).fill(0x41)
  return new File([content], name, { type })
}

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

describe('useMintNft', () => {
  const mockNotify = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useNotification).mockReturnValue({ notify: mockNotify })
  })

  afterEach(() => {
    vi.clearAllTimers()
  })

  // Simple wrapper function without JSX
  const Wrapper = ({ children }: { children: React.ReactNode }) => children

  it('transitions through all statuses on successful mint', async () => {
    const mockUmi = createMockUmi()
    vi.mocked(useUmi).mockReturnValue(mockUmi)

    vi.mocked(uploadMetadata.uploadImage).mockImplementation(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
      return 'arweave://image-uri'
    })
    vi.mocked(uploadMetadata.uploadMetadataJson).mockImplementation(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
      return 'arweave://metadata-uri'
    })
    vi.mocked(buildNftMetadata.buildNftMetadata).mockReturnValue({
      name: 'My NFT',
      symbol: 'MNFT',
      description: 'A test NFT',
      image: 'arweave://image-uri',
      attributes: [],
      properties: {
        files: [{ uri: 'arweave://image-uri', type: 'image/png' }],
        category: 'image' as const,
      },
    })

    const mockMintSigner = {
      publicKey: 'mock-mint-address' as any,
      // KeypairSigner mock - use any to bypass strict type checking
      signMessage: vi.fn(),
      signTransaction: vi.fn(),
      signAllTransactions: vi.fn(),
    } as unknown as KeypairSigner
    const mockBuilder = {
      sendAndConfirm: vi.fn().mockImplementation(async () => {
        await new Promise(resolve => setTimeout(resolve, 0))
        return { signature: 'mock-signature' }
      }),
    }

    vi.mocked(originalGenerateSigner).mockReturnValue(mockMintSigner)
    vi.mocked(percentAmount).mockReturnValue(500 as any)
    vi.mocked(createNft).mockReturnValue(mockBuilder as any)

    const { result } = renderHook(() => useMintNft(), {
      wrapper: Wrapper,
    })

    const mockFormData = {
      name: 'My NFT',
      symbol: 'MNFT',
      description: 'A test NFT',
      imageFile: createMockFile('test.png', 'image/png', 1024),
      attributes: [],
      royaltyPercent: 5,
    }

    expect(result.current.mintState.status).toBe('idle')

    act(() => {
      result.current.mint(mockFormData)
    })

    await waitFor(() => {
      expect(result.current.mintState.status).toBe('success')
    })

    expect(mockNotify).toHaveBeenCalledWith('success', 'Successfully minted My NFT!')

    expect(result.current.mintState.mintedNft).toBeDefined()
    expect(result.current.mintState.mintedNft?.mintAddress).toBe('mock-mint-address')
    expect(result.current.mintState.mintedNft?.name).toBe('My NFT')
  })

  it('handles image upload error and transitions to error status', async () => {
    const mockUmi = createMockUmi()
    vi.mocked(useUmi).mockReturnValue(mockUmi)
    vi.mocked(useNotification).mockReturnValue({ notify: mockNotify })

    vi.mocked(uploadMetadata.uploadImage).mockRejectedValue(new Error('Irys upload failed'))

    const mockMapError = vi.fn().mockReturnValue('Failed to upload to Arweave, please retry')
    vi.mocked(errorMessages.mapMintError).mockImplementation(mockMapError)

    const { result } = renderHook(() => useMintNft(), {
      wrapper: Wrapper,
    })

    const mockFormData = {
      name: 'My NFT',
      symbol: 'MNFT',
      description: 'A test NFT',
      imageFile: createMockFile('test.png', 'image/png', 1024),
      attributes: [],
      royaltyPercent: 5,
    }

    act(() => {
      result.current.mint(mockFormData)
    })

    await waitFor(() => {
      expect(result.current.mintState.status).toBe('error')
    })

    expect(mockNotify).toHaveBeenCalledWith('error', 'Failed to upload to Arweave, please retry')
    expect(errorMessages.mapMintError).toHaveBeenCalled()
  })

  it('handles metadata upload error and transitions to error status', async () => {
    const mockUmi = createMockUmi()
    vi.mocked(useUmi).mockReturnValue(mockUmi)
    vi.mocked(useNotification).mockReturnValue({ notify: mockNotify })

    vi.mocked(uploadMetadata.uploadImage).mockResolvedValue('arweave://image-uri')
    vi.mocked(uploadMetadata.uploadMetadataJson).mockRejectedValue(
      new Error('Irys metadata upload failed')
    )

    const mockMapError = vi.fn().mockReturnValue('Failed to upload to Arweave, please retry')
    vi.mocked(errorMessages.mapMintError).mockImplementation(mockMapError)

    const { result } = renderHook(() => useMintNft(), {
      wrapper: Wrapper,
    })

    const mockFormData = {
      name: 'My NFT',
      symbol: 'MNFT',
      description: 'A test NFT',
      imageFile: createMockFile('test.png', 'image/png', 1024),
      attributes: [],
      royaltyPercent: 5,
    }

    act(() => {
      result.current.mint(mockFormData)
    })

    await waitFor(() => {
      expect(result.current.mintState.status).toBe('error')
    })

    expect(mockNotify).toHaveBeenCalledWith('error', 'Failed to upload to Arweave, please retry')
  })

  it('handles user rejected transaction with Transaction cancelled message', async () => {
    const mockUmi = createMockUmi()
    vi.mocked(useUmi).mockReturnValue(mockUmi)
    vi.mocked(useNotification).mockReturnValue({ notify: mockNotify })

    vi.mocked(uploadMetadata.uploadImage).mockResolvedValue('arweave://image-uri')
    vi.mocked(uploadMetadata.uploadMetadataJson).mockResolvedValue('arweave://metadata-uri')

    const mockMintSigner = {
      publicKey: 'mock-mint-address' as any,
      signMessage: vi.fn(),
      signTransaction: vi.fn(),
      signAllTransactions: vi.fn(),
    } as unknown as KeypairSigner
    const mockBuilder = {
      sendAndConfirm: vi.fn().mockRejectedValue(new Error('User rejected the transaction')),
    }

    vi.mocked(originalGenerateSigner).mockReturnValue(mockMintSigner)
    vi.mocked(percentAmount).mockReturnValue(500 as any)
    vi.mocked(createNft).mockReturnValue(mockBuilder as any)

    const mockMapError = vi.fn().mockReturnValue('Transaction cancelled')
    vi.mocked(errorMessages.mapMintError).mockImplementation(mockMapError)

    const { result } = renderHook(() => useMintNft(), {
      wrapper: Wrapper,
    })

    const mockFormData = {
      name: 'My NFT',
      symbol: 'MNFT',
      description: 'A test NFT',
      imageFile: createMockFile('test.png', 'image/png', 1024),
      attributes: [],
      royaltyPercent: 5,
    }

    act(() => {
      result.current.mint(mockFormData)
    })

    await waitFor(() => {
      expect(result.current.mintState.status).toBe('error')
    })

    expect(mockNotify).toHaveBeenCalledWith('error', 'Transaction cancelled')
    expect(errorMessages.mapMintError).toHaveBeenCalled()
  })

  it('reset clears mintState but does not clear form data', () => {
    const mockUmi = createMockUmi()
    vi.mocked(useUmi).mockReturnValue(mockUmi)

    const { result } = renderHook(() => useMintNft(), {
      wrapper: Wrapper,
    })

    act(() => {
      result.current.mintState = {
        status: 'uploading-image',
        mintedNft: {
          mintAddress: 'abc123',
          name: 'Test',
          symbol: 'TST',
          uri: 'uri',
          imageUri: 'img',
          explorerUrl: 'url',
        },
        error: 'Some error',
      }
    })

    expect(result.current.mintState.status).toBe('uploading-image')
    expect(result.current.mintState.mintedNft).not.toBeNull()
    expect(result.current.mintState.error).toBe('Some error')

    act(() => {
      result.current.reset()
    })

    expect(result.current.mintState.status).toBe('idle')
    expect(result.current.mintState.mintedNft).toBeNull()
    expect(result.current.mintState.error).toBeNull()
  })

  it('throws error when no image file is provided', async () => {
    const mockUmi = createMockUmi()
    vi.mocked(useUmi).mockReturnValue(mockUmi)
    vi.mocked(useNotification).mockReturnValue({ notify: mockNotify })

    const { result } = renderHook(() => useMintNft(), {
      wrapper: Wrapper,
    })

    const mockFormData = {
      name: 'My NFT',
      symbol: 'MNFT',
      description: 'A test NFT',
      imageFile: null,
      attributes: [],
      royaltyPercent: 5,
    }

    act(() => {
      result.current.mint(mockFormData)
    })

    await waitFor(() => {
      expect(result.current.mintState.status).toBe('error')
    })

    expect(mockNotify).toHaveBeenCalledWith('error', expect.any(String))
  })
})
