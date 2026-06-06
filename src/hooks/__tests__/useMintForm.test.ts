// src/hooks/__tests__/useMintForm.test.ts
import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useMintForm } from '@/hooks/useMintForm'

// Helper to create a mock File with a given size and MIME type
function makeFile(name: string, type: string, sizeBytes: number): File {
  const content = new Uint8Array(sizeBytes)
  return new File([content], name, { type })
}

describe('useMintForm', () => {
  // ─── Initial state ────────────────────────────────────────────────────────

  it('initialises with empty formData and no errors', () => {
    const { result } = renderHook(() => useMintForm())
    expect(result.current.formData.name).toBe('')
    expect(result.current.formData.symbol).toBe('')
    expect(result.current.formData.description).toBe('')
    expect(result.current.formData.imageFile).toBeNull()
    expect(result.current.formData.attributes).toEqual([])
    expect(result.current.formData.royaltyPercent).toBe(0)
    expect(result.current.errors).toEqual({})
  })

  // ─── handleChange ─────────────────────────────────────────────────────────

  it('handleChange updates string fields', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => result.current.handleChange('name', 'My NFT'))
    expect(result.current.formData.name).toBe('My NFT')
  })

  it('handleChange updates royaltyPercent with a number', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => result.current.handleChange('royaltyPercent', 10))
    expect(result.current.formData.royaltyPercent).toBe(10)
  })

  it('handleChange updates imageFile with a File', () => {
    const { result } = renderHook(() => useMintForm())
    const file = makeFile('img.png', 'image/png', 1024)
    act(() => result.current.handleChange('imageFile', file))
    expect(result.current.formData.imageFile).toBe(file)
  })

  it('handleChange clears the error for the changed field', () => {
    const { result } = renderHook(() => useMintForm())
    // Trigger a validation error first
    act(() => result.current.validate())
    expect(result.current.errors.name).toBeDefined()
    // Now fix the field
    act(() => result.current.handleChange('name', 'Fixed'))
    expect(result.current.errors.name).toBeUndefined()
  })

  // ─── validate — required fields ───────────────────────────────────────────

  it('validate returns false and sets errors when all required fields are empty', () => {
    const { result } = renderHook(() => useMintForm())
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(false)
    expect(result.current.errors.name).toBeDefined()
    expect(result.current.errors.symbol).toBeDefined()
    expect(result.current.errors.description).toBeDefined()
    expect(result.current.errors.imageFile).toBeDefined()
  })

  it('validate returns false when name is missing', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.handleChange('symbol', 'SYM')
      result.current.handleChange('description', 'desc')
      result.current.handleChange('imageFile', makeFile('a.png', 'image/png', 100))
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(false)
    expect(result.current.errors.name).toBeDefined()
  })

  it('validate returns false when symbol is missing', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.handleChange('name', 'My NFT')
      result.current.handleChange('description', 'desc')
      result.current.handleChange('imageFile', makeFile('a.png', 'image/png', 100))
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(false)
    expect(result.current.errors.symbol).toBeDefined()
  })

  it('validate returns false when description is missing', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.handleChange('name', 'My NFT')
      result.current.handleChange('symbol', 'SYM')
      result.current.handleChange('imageFile', makeFile('a.png', 'image/png', 100))
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(false)
    expect(result.current.errors.description).toBeDefined()
  })

  it('validate returns false when imageFile is null', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.handleChange('name', 'My NFT')
      result.current.handleChange('symbol', 'SYM')
      result.current.handleChange('description', 'desc')
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(false)
    expect(result.current.errors.imageFile).toBeDefined()
  })

  // ─── validate — character limits ──────────────────────────────────────────

  it('validate returns false when name exceeds 32 characters', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.handleChange('name', 'A'.repeat(33))
      result.current.handleChange('symbol', 'SYM')
      result.current.handleChange('description', 'desc')
      result.current.handleChange('imageFile', makeFile('a.png', 'image/png', 100))
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(false)
    expect(result.current.errors.name).toMatch(/32/)
  })

  it('validate accepts name of exactly 32 characters', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.handleChange('name', 'A'.repeat(32))
      result.current.handleChange('symbol', 'SYM')
      result.current.handleChange('description', 'desc')
      result.current.handleChange('imageFile', makeFile('a.png', 'image/png', 100))
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(true)
    expect(result.current.errors.name).toBeUndefined()
  })

  it('validate returns false when symbol exceeds 10 characters', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.handleChange('name', 'My NFT')
      result.current.handleChange('symbol', 'S'.repeat(11))
      result.current.handleChange('description', 'desc')
      result.current.handleChange('imageFile', makeFile('a.png', 'image/png', 100))
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(false)
    expect(result.current.errors.symbol).toMatch(/10/)
  })

  it('validate accepts symbol of exactly 10 characters', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.handleChange('name', 'My NFT')
      result.current.handleChange('symbol', 'S'.repeat(10))
      result.current.handleChange('description', 'desc')
      result.current.handleChange('imageFile', makeFile('a.png', 'image/png', 100))
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(true)
    expect(result.current.errors.symbol).toBeUndefined()
  })

  // ─── validate — image file ─────────────────────────────────────────────────

  it('validate rejects image file exceeding 10 MB', () => {
    const { result } = renderHook(() => useMintForm())
    const bigFile = makeFile('big.png', 'image/png', 10 * 1024 * 1024 + 1)
    act(() => {
      result.current.handleChange('name', 'My NFT')
      result.current.handleChange('symbol', 'SYM')
      result.current.handleChange('description', 'desc')
      result.current.handleChange('imageFile', bigFile)
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(false)
    expect(result.current.errors.imageFile).toMatch(/10 MB/)
  })

  it('validate accepts image file of exactly 10 MB', () => {
    const { result } = renderHook(() => useMintForm())
    const exactFile = makeFile('exact.png', 'image/png', 10 * 1024 * 1024)
    act(() => {
      result.current.handleChange('name', 'My NFT')
      result.current.handleChange('symbol', 'SYM')
      result.current.handleChange('description', 'desc')
      result.current.handleChange('imageFile', exactFile)
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(true)
    expect(result.current.errors.imageFile).toBeUndefined()
  })

  it('validate rejects image with invalid MIME type', () => {
    const { result } = renderHook(() => useMintForm())
    const badFile = makeFile('doc.pdf', 'application/pdf', 1024)
    act(() => {
      result.current.handleChange('name', 'My NFT')
      result.current.handleChange('symbol', 'SYM')
      result.current.handleChange('description', 'desc')
      result.current.handleChange('imageFile', badFile)
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(false)
    expect(result.current.errors.imageFile).toBeDefined()
  })

  it.each(['image/png', 'image/webp'])(
    'validate accepts MIME type %s',
    (mimeType) => {
      const { result } = renderHook(() => useMintForm())
      act(() => {
        result.current.handleChange('name', 'My NFT')
        result.current.handleChange('symbol', 'SYM')
        result.current.handleChange('description', 'desc')
        result.current.handleChange('imageFile', makeFile('img', mimeType, 1024))
      })
      let valid: boolean
      act(() => { valid = result.current.validate() })
      expect(valid!).toBe(true)
      expect(result.current.errors.imageFile).toBeUndefined()
    }
  )

  // ─── validate — royaltyPercent boundaries ─────────────────────────────────

  it('validate accepts royaltyPercent of 0', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.handleChange('name', 'My NFT')
      result.current.handleChange('symbol', 'SYM')
      result.current.handleChange('description', 'desc')
      result.current.handleChange('imageFile', makeFile('a.png', 'image/png', 100))
      result.current.handleChange('royaltyPercent', 0)
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(true)
    expect(result.current.errors.royaltyPercent).toBeUndefined()
  })

  it('validate accepts royaltyPercent of 100', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.handleChange('name', 'My NFT')
      result.current.handleChange('symbol', 'SYM')
      result.current.handleChange('description', 'desc')
      result.current.handleChange('imageFile', makeFile('a.png', 'image/png', 100))
      result.current.handleChange('royaltyPercent', 100)
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(true)
    expect(result.current.errors.royaltyPercent).toBeUndefined()
  })

  it('validate rejects royaltyPercent of -1', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.handleChange('name', 'My NFT')
      result.current.handleChange('symbol', 'SYM')
      result.current.handleChange('description', 'desc')
      result.current.handleChange('imageFile', makeFile('a.png', 'image/png', 100))
      result.current.handleChange('royaltyPercent', -1)
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(false)
    expect(result.current.errors.royaltyPercent).toBeDefined()
  })

  it('validate rejects royaltyPercent of 101', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.handleChange('name', 'My NFT')
      result.current.handleChange('symbol', 'SYM')
      result.current.handleChange('description', 'desc')
      result.current.handleChange('imageFile', makeFile('a.png', 'image/png', 100))
      result.current.handleChange('royaltyPercent', 101)
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(false)
    expect(result.current.errors.royaltyPercent).toBeDefined()
  })

  // ─── validate — happy path ─────────────────────────────────────────────────

  it('validate returns true when all fields are valid', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.handleChange('name', 'My NFT')
      result.current.handleChange('symbol', 'MNFT')
      result.current.handleChange('description', 'A great NFT')
      result.current.handleChange('imageFile', makeFile('art.png', 'image/png', 1024))
      result.current.handleChange('royaltyPercent', 5)
    })
    let valid: boolean
    act(() => { valid = result.current.validate() })
    expect(valid!).toBe(true)
    expect(result.current.errors).toEqual({})
  })

  // ─── addAttribute / removeAttribute / updateAttribute ─────────────────────

  it('addAttribute appends an empty attribute pair', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => result.current.addAttribute())
    expect(result.current.formData.attributes).toHaveLength(1)
    expect(result.current.formData.attributes[0]).toEqual({ trait_type: '', value: '' })
  })

  it('addAttribute can be called multiple times', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.addAttribute()
      result.current.addAttribute()
      result.current.addAttribute()
    })
    expect(result.current.formData.attributes).toHaveLength(3)
  })

  it('removeAttribute removes the attribute at the given index', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.addAttribute()
      result.current.addAttribute()
      result.current.addAttribute()
    })
    act(() => result.current.removeAttribute(1))
    expect(result.current.formData.attributes).toHaveLength(2)
  })

  it('removeAttribute preserves other attributes', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.addAttribute()
      result.current.addAttribute()
    })
    act(() => {
      result.current.updateAttribute(0, 'trait_type', 'Background')
      result.current.updateAttribute(1, 'trait_type', 'Eyes')
    })
    act(() => result.current.removeAttribute(0))
    expect(result.current.formData.attributes[0].trait_type).toBe('Eyes')
  })

  it('updateAttribute updates trait_type at the given index', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => result.current.addAttribute())
    act(() => result.current.updateAttribute(0, 'trait_type', 'Background'))
    expect(result.current.formData.attributes[0].trait_type).toBe('Background')
  })

  it('updateAttribute updates value at the given index', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => result.current.addAttribute())
    act(() => result.current.updateAttribute(0, 'value', 'Blue'))
    expect(result.current.formData.attributes[0].value).toBe('Blue')
  })

  it('updateAttribute does not affect other attributes', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.addAttribute()
      result.current.addAttribute()
    })
    act(() => result.current.updateAttribute(0, 'trait_type', 'Background'))
    expect(result.current.formData.attributes[1].trait_type).toBe('')
  })

  // ─── reset ────────────────────────────────────────────────────────────────

  it('reset clears all fields to initial values', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => {
      result.current.handleChange('name', 'My NFT')
      result.current.handleChange('symbol', 'MNFT')
      result.current.handleChange('description', 'desc')
      result.current.handleChange('imageFile', makeFile('a.png', 'image/png', 100))
      result.current.handleChange('royaltyPercent', 10)
      result.current.addAttribute()
    })
    act(() => result.current.reset())
    expect(result.current.formData.name).toBe('')
    expect(result.current.formData.symbol).toBe('')
    expect(result.current.formData.description).toBe('')
    expect(result.current.formData.imageFile).toBeNull()
    expect(result.current.formData.royaltyPercent).toBe(0)
    expect(result.current.formData.attributes).toEqual([])
  })

  it('reset clears all errors', () => {
    const { result } = renderHook(() => useMintForm())
    act(() => result.current.validate())
    expect(Object.keys(result.current.errors).length).toBeGreaterThan(0)
    act(() => result.current.reset())
    expect(result.current.errors).toEqual({})
  })
})
