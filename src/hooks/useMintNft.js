// src/hooks/useMintNft.ts
import { useState } from 'react';
import { uploadImage, uploadMetadataJson } from '@/utils/uploadMetadata';
import { buildNftMetadata } from '@/utils/buildNftMetadata';
import { mapMintError } from '@/utils/errorMessages';
import { useNotification } from '@/context/NotificationContext';
import { useUmi } from '@/context/UmiContext';
import { generateSigner, percentAmount } from '@metaplex-foundation/umi';
import { createNft } from '@metaplex-foundation/mpl-token-metadata';
import { currentNetwork } from '@/utils/network';
import { getExplorerUrl } from '@/utils/explorerUrl';
export function useMintNft() {
    const { notify } = useNotification();
    const umi = useUmi();
    const [mintState, setMintState] = useState({
        status: 'idle',
        mintedNft: null,
        error: null,
    });
    async function mint(formData) {
        try {
            // Step 1: Upload image
            setMintState((prev) => ({ ...prev, status: 'uploading-image', error: null }));
            if (!formData.imageFile) {
                throw new Error('No image file provided');
            }
            const imageUri = await uploadImage(umi, formData.imageFile);
            // Step 2: Build and upload metadata
            setMintState((prev) => ({ ...prev, status: 'uploading-metadata' }));
            const metadata = buildNftMetadata(formData, imageUri);
            const metadataUri = await uploadMetadataJson(umi, metadata);
            // Step 3: Mint on-chain
            setMintState((prev) => ({ ...prev, status: 'minting' }));
            const mint = generateSigner(umi);
            const sellerFeeBasisPoints = percentAmount(formData.royaltyPercent, 2);
            const builder = createNft(umi, {
                mint,
                name: metadata.name,
                symbol: metadata.symbol,
                uri: metadataUri,
                sellerFeeBasisPoints,
                isMutable: true,
            });
            // Step 4: Confirm
            setMintState((prev) => ({ ...prev, status: 'confirming' }));
            await builder.sendAndConfirm(umi, { confirm: { commitment: 'confirmed' } });
            const explorerUrl = getExplorerUrl(mint.publicKey.toString(), currentNetwork);
            const mintedNft = {
                mintAddress: mint.publicKey.toString(),
                name: metadata.name,
                symbol: metadata.symbol,
                uri: metadataUri,
                imageUri: imageUri,
                explorerUrl,
            };
            // Step 5: Success
            setMintState((prev) => ({
                ...prev,
                status: 'success',
                mintedNft,
                error: null,
            }));
            notify('success', `Successfully minted ${metadata.name}!`);
        }
        catch (error) {
            const errorMessage = mapMintError(error);
            setMintState((prev) => ({
                ...prev,
                status: 'error',
                error: errorMessage,
                mintedNft: null,
            }));
            notify('error', errorMessage);
        }
    }
    function reset() {
        setMintState({
            status: 'idle',
            mintedNft: null,
            error: null,
        });
    }
    return {
        mintState,
        mint,
        reset,
    };
}
