import { describe, it, expect } from 'vitest'
import { getExplorerUrl } from '../explorerUrl'

describe('getExplorerUrl', () => {
  const mintAddress = 'So11111111111111111111111111111111111111112'

  it('appends ?cluster=devnet for devnet', () => {
    const url = getExplorerUrl(mintAddress, 'devnet')
    expect(url).toBe(`https://explorer.solana.com/address/${mintAddress}?cluster=devnet`)
  })

  it('does not append cluster param for mainnet-beta', () => {
    const url = getExplorerUrl(mintAddress, 'mainnet-beta')
    expect(url).toBe(`https://explorer.solana.com/address/${mintAddress}`)
  })

  it('includes the mint address in the URL', () => {
    const url = getExplorerUrl(mintAddress, 'devnet')
    expect(url).toContain(mintAddress)
  })
})
