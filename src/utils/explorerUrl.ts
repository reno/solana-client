import type { SolanaNetwork } from './network'

export function getExplorerUrl(mintAddress: string, network: SolanaNetwork): string {
  const cluster = network === 'devnet' ? '?cluster=devnet' : ''
  return `https://explorer.solana.com/address/${mintAddress}${cluster}`
}
