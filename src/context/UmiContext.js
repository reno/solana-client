import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useMemo } from 'react';
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { mplTokenMetadata } from '@metaplex-foundation/mpl-token-metadata';
import { irysUploader } from '@metaplex-foundation/umi-uploader-irys';
import { walletAdapterIdentity } from '@metaplex-foundation/umi-signer-wallet-adapters';
import { useWallet } from '@solana/wallet-adapter-react';
import { currentConfig } from '@/utils/network';
const UmiContext = createContext(null);
export function UmiProvider({ children }) {
    const wallet = useWallet();
    const umi = useMemo(() => createUmi(currentConfig.endpoint)
        .use(mplTokenMetadata())
        .use(irysUploader({ address: currentConfig.irysNode })), []);
    useEffect(() => {
        if (wallet.publicKey) {
            umi.use(walletAdapterIdentity(wallet));
        }
    }, [wallet.publicKey, umi, wallet]);
    return _jsx(UmiContext.Provider, { value: { umi }, children: children });
}
export function useUmi() {
    const ctx = useContext(UmiContext);
    if (!ctx)
        throw new Error('useUmi must be used within UmiProvider');
    return ctx.umi;
}
