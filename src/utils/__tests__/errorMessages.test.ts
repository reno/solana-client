import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mapMintError } from '../errorMessages'

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('mapMintError', () => {
  it('returns "Transaction cancelled" for user rejected error', () => {
    const error = new Error('User rejected the request')
    expect(mapMintError(error)).toBe('Transaction cancelled')
  })

  it('returns "Transaction cancelled" for WalletSignTransactionError', () => {
    const error = new Error('sign failed')
    error.name = 'WalletSignTransactionError'
    expect(mapMintError(error)).toBe('Transaction cancelled')
  })

  it('returns "Not enough SOL to cover minting fees" for insufficient lamports', () => {
    const error = new Error('insufficient lamports: 0, need 5000')
    expect(mapMintError(error)).toBe('Not enough SOL to cover minting fees')
  })

  it('returns "Not enough SOL to cover minting fees" for 0x1 error', () => {
    const error = new Error('Transaction simulation failed: Error processing Instruction 0: custom program error: 0x1')
    expect(mapMintError(error)).toBe('Not enough SOL to cover minting fees')
  })

  it('returns "Network request timed out, please retry" for timeout', () => {
    const error = new Error('request timed out')
    expect(mapMintError(error)).toBe('Network request timed out, please retry')
  })

  it('returns "Network request timed out, please retry" for ETIMEDOUT', () => {
    const error = new Error('ETIMEDOUT connect')
    expect(mapMintError(error)).toBe('Network request timed out, please retry')
  })

  it('returns "Failed to upload to Arweave, please retry" for upload error', () => {
    const error = new Error('irys upload failed')
    expect(mapMintError(error)).toBe('Failed to upload to Arweave, please retry')
  })

  it('returns "Failed to upload to Arweave, please retry" for arweave error', () => {
    const error = new Error('arweave connection refused')
    expect(mapMintError(error)).toBe('Failed to upload to Arweave, please retry')
  })

  it('returns default message for unknown errors', () => {
    const error = new Error('something completely unexpected')
    expect(mapMintError(error)).toBe('An unexpected error occurred. Please try again.')
  })

  it('returns default message for non-Error objects', () => {
    expect(mapMintError('string error')).toBe('An unexpected error occurred. Please try again.')
    expect(mapMintError(null)).toBe('An unexpected error occurred. Please try again.')
    expect(mapMintError(42)).toBe('An unexpected error occurred. Please try again.')
  })

  it('logs the full error to console.error', () => {
    const error = new Error('test')
    mapMintError(error)
    expect(console.error).toHaveBeenCalledWith(error)
  })
})
