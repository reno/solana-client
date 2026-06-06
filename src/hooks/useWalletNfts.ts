// src/hooks/useWalletNfts.ts
import { useState, useEffect } from 'react'
import type { CollectionNft } from '@/types/NftMetadata'
import { useWallet } from '@solana/wallet-adapter-react'
import { currentConfig } from '@/utils/network'

const PLACEHOLDER_IMAGE = 'https://placehold.co/400x300/e0e0e0/999999?text=NFT'

interface UseWalletNftsReturn {
  nfts: CollectionNft[]
  loading: boolean
  error: string | null
  refetch: () => void
}

export function useWalletNfts(): UseWalletNftsReturn {
  const { connected, publicKey: walletPublicKey } = useWallet()
  const [nfts, setNfts] = useState<CollectionNft[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function fetchNfts(): Promise<void> {
    if (!connected || !walletPublicKey) {
      setNfts([])
      setLoading(false)
      setError(null)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const owner = walletPublicKey.toString()
      console.log('Fetching NFTs for owner:', owner)
      console.log('Using RPC endpoint:', currentConfig.endpoint)

      // Fallback: Fetch NFTs by looking at transaction metadata
      // Get the wallet's token accounts first, then their metadata
      console.log('Fetching NFTs via token accounts fallback...')

      const allAssets: any[] = []

      // First, get the wallet's token accounts
      const tokenAccountsResponse = await fetch(currentConfig.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: `fetch-token-accounts-${Date.now()}`,
          method: 'getTokenAccountsByOwner',
          params: [
            owner,
            { mint: null }, // Get all token accounts
            { encoding: 'jsonParsed' },
          ],
        }),
      })

      if (!tokenAccountsResponse.ok) {
        throw new Error(`RPC error: ${tokenAccountsResponse.status}`)
      }

      const tokenResult = await tokenAccountsResponse.json()
      console.log('Token accounts response:', tokenResult)

      if (tokenResult.error) {
        throw new Error(`RPC error: ${tokenResult.error.message}`)
      }

      const tokenAccounts = tokenResult.result?.value || []
      console.log('Found', tokenAccounts.length, 'token accounts')

      // Extract mint addresses from token accounts
      const mintAddresses: string[] = []
      for (const account of tokenAccounts) {
        const mint = account?.account?.data?.parsed?.info?.mint
        if (mint) {
          mintAddresses.push(mint)
          console.log('Found mint:', mint)
        }
      }
      console.log('Found', mintAddresses.length, 'unique mints')

      // For each mint, get the metadata account info
      for (let i = 0; i < mintAddresses.length; i++) {
        const mint = mintAddresses[i]
        try {
          console.log(`Fetching metadata for mint ${i + 1}/${mintAddresses.length}:`, mint)
          const accountResponse = await fetch(currentConfig.endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              id: `fetch-metadata-${Date.now()}-${i}`,
              method: 'getAccountInfo',
              params: [mint, { encoding: 'jsonParsed' }],
            }),
          })

          const accountResult = await accountResponse.json()
          console.log('Account info response:', accountResult)

          if (!accountResult.error && accountResult.result?.value) {
            const account = accountResult.result.value
            const data = account.data

            // Check if we have metadata from token accounts
            const parsedInfo = account?.account?.data?.parsed?.info
            if (parsedInfo?.extension?.metadata?.metadata?.uri) {
              // DAS API already has metadata
              const metadataUri = parsedInfo.extension.metadata.metadata.uri
              console.log('Metadata URI:', metadataUri)
              allAssets.push({
                id: mint,
                content: {
                  metadata: { title: parsedInfo.extension.metadata.metadata.name || 'Unknown' },
                  links: { image: metadataUri }, // Use metadata URI as image placeholder
                },
              })
            } else if (typeof data === 'string') {
              // Base64 encoded - try to decode
              try {
                const decoded = atob(data)
                console.log('Decoded data length:', decoded.length)
                // Try to find the metadata URI in the decoded data
                const uriMatch = decoded.match(/"uri"\s*:\s*"([^"]+)"/)
                if (uriMatch) {
                  const metadataUri = uriMatch[1]
                  console.log('Found metadata URI:', metadataUri)
                  // Fetch the metadata to get the image
                  try {
                    const metadataResponse = await fetch(metadataUri)
                    if (metadataResponse.ok) {
                      const metadata = await metadataResponse.json()
                      console.log('Fetched metadata:', metadata)
                      allAssets.push({
                        id: mint,
                        content: {
                          metadata: { title: metadata.name || 'Unknown' },
                          links: { image: metadata.image || PLACEHOLDER_IMAGE },
                        },
                      })
                    }
                  } catch (fetchErr) {
                    console.error('Failed to fetch metadata:', fetchErr)
                  }
                }
              } catch (decodeErr) {
                console.error('Failed to decode metadata:', decodeErr)
              }
            }
          }
        } catch (err) {
          console.error(`Error fetching mint ${mint}:`, err)
        }
      }

      const resolvedNfts = allAssets.map((asset: any) => ({
        mintAddress: asset.id || 'Unknown',
        name: asset.content?.metadata?.title || 'Unknown NFT',
        imageUri: asset.content?.links?.image || PLACEHOLDER_IMAGE,
      }))

      console.log('Resolved NFTs:', resolvedNfts.length)
      setNfts(resolvedNfts)
    } catch (err) {
      console.error('Error fetching wallet NFTs:', err)
      const errorMessage = err instanceof Error ? err.message : String(err)
      setError(`Failed to fetch wallet NFTs: ${errorMessage}`)
      setNfts([])
    } finally {
      setLoading(false)
    }
  }

  // Refetch function
  const refetch = () => {
    fetchNfts()
  }

  // Trigger fetch when wallet changes
  useEffect(() => {
    if (connected && walletPublicKey) {
      fetchNfts()
    } else {
      setNfts([])
      setError(null)
    }
  }, [connected, walletPublicKey])

  return {
    nfts,
    loading,
    error,
    refetch,
  }
}
