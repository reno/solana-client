import React, { createContext, useContext, useMemo } from 'react'
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults'
import { mplTokenMetadata } from '@metaplex-foundation/mpl-token-metadata'
import { irysUploader } from '@metaplex-foundation/umi-uploader-irys'
import { walletAdapterIdentity } from '@metaplex-foundation/umi-signer-wallet-adapters'
import { useWallet } from '@solana/wallet-adapter-react'
import type { Umi } from '@metaplex-foundation/umi'
import { currentConfig } from '@/utils/network'

interface UmiContextValue {
  umi: Umi
}

const UmiContext = createContext<UmiContextValue | null>(null)

export function UmiProvider({ children }: { children: React.ReactNode }): JSX.Element {
  const wallet = useWallet()

  const umi = useMemo(
    () =>
      createUmi(currentConfig.endpoint)
        .use(mplTokenMetadata())
        .use(irysUploader({ address: currentConfig.irysNode }))
        .use(walletAdapterIdentity(wallet)),
    [currentConfig.endpoint, currentConfig.irysNode, wallet]
  )

  return <UmiContext.Provider value={{ umi }}>{children}</UmiContext.Provider>
}

export function useUmi(): Umi {
  const ctx = useContext(UmiContext)
  if (!ctx) throw new Error('useUmi must be used within UmiProvider')
  return ctx.umi
}
