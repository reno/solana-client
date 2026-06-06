// src/hooks/useWalletNfts.ts
import { useState, useEffect } from 'react';
import { useUmi } from '@/context/UmiContext';
import { useWallet } from '@solana/wallet-adapter-react';
import { fetchAllDigitalAssetByOwner } from '@metaplex-foundation/mpl-token-metadata';
import { publicKey } from '@metaplex-foundation/umi';
const PLACEHOLDER_IMAGE = 'https://placehold.co/400x300/e0e0e0/999999?text=NFT';
export function useWalletNfts() {
    const { connected, publicKey: walletPublicKey } = useWallet();
    const umi = useUmi();
    const [nfts, setNfts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    async function fetchNfts() {
        if (!connected || !walletPublicKey) {
            setNfts([]);
            setLoading(false);
            setError(null);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const assets = await fetchAllDigitalAssetByOwner(umi, publicKey(walletPublicKey.toString()));
            // Fetch off-chain metadata for each NFT in parallel
            const metadataFetches = assets.map(async (asset) => {
                try {
                    const response = await fetch(asset.metadata.uri);
                    if (!response.ok) {
                        throw new Error('Failed to fetch metadata');
                    }
                    const metadata = await response.json();
                    return {
                        mintAddress: asset.mint.publicKey.toString(),
                        name: asset.metadata.name,
                        imageUri: metadata.image || PLACEHOLDER_IMAGE,
                    };
                }
                catch {
                    // Use placeholder image for failed individual fetches
                    return {
                        mintAddress: asset.mint.publicKey.toString(),
                        name: asset.metadata.name,
                        imageUri: PLACEHOLDER_IMAGE,
                    };
                }
            });
            const resolvedNfts = await Promise.all(metadataFetches);
            setNfts(resolvedNfts);
        }
        catch (err) {
            setError('Failed to fetch wallet NFTs. Please try again.');
            setNfts([]);
        }
        finally {
            setLoading(false);
        }
    }
    // Refetch function
    const refetch = () => {
        fetchNfts();
    };
    // Trigger fetch when wallet changes
    useEffect(() => {
        if (connected && walletPublicKey) {
            fetchNfts();
        }
        else {
            setNfts([]);
            setError(null);
        }
    }, [connected, walletPublicKey]);
    return {
        nfts,
        loading,
        error,
        refetch,
    };
}
