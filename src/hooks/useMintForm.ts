// src/hooks/useMintForm.ts
import { useState } from 'react'
import type { MintFormData } from '@/types/MintFormData'
import type { NftAttribute } from '@/types/NftMetadata'

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'] as const
const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

const INITIAL_FORM_DATA: MintFormData = {
  name: '',
  symbol: '',
  description: '',
  imageFile: null,
  attributes: [],
  royaltyPercent: 0,
  externalUrl: '',
}

export type MintFormErrors = Partial<Record<keyof MintFormData | 'attributes', string>>

export interface UseMintFormReturn {
  formData: MintFormData
  errors: MintFormErrors
  handleChange: (field: keyof MintFormData, value: unknown) => void
  addAttribute: () => void
  removeAttribute: (index: number) => void
  updateAttribute: (index: number, key: 'trait_type' | 'value', value: string) => void
  validate: () => boolean
  reset: () => void
}

function isFile(value: unknown): value is File {
  return value instanceof File
}

function isFileOrNull(value: unknown): value is File | null {
  return value === null || isFile(value)
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number'
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function isNftAttributeArray(value: unknown): value is NftAttribute[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        'trait_type' in item &&
        'value' in item &&
        typeof (item as NftAttribute).trait_type === 'string'
    )
  )
}

export function useMintForm(): UseMintFormReturn {
  const [formData, setFormData] = useState<MintFormData>({ ...INITIAL_FORM_DATA })
  const [errors, setErrors] = useState<MintFormErrors>({})

  function handleChange(field: keyof MintFormData, value: unknown): void {
    setFormData((prev) => {
      if (field === 'imageFile' && isFileOrNull(value)) {
        return { ...prev, imageFile: value }
      }
      if (field === 'royaltyPercent' && isNumber(value)) {
        return { ...prev, royaltyPercent: value }
      }
      if (field === 'attributes' && isNftAttributeArray(value)) {
        return { ...prev, attributes: value }
      }
      if (
        (field === 'name' ||
          field === 'symbol' ||
          field === 'description' ||
          field === 'externalUrl') &&
        isString(value)
      ) {
        return { ...prev, [field]: value }
      }
      return prev
    })

    // Clear the error for the field being changed
    setErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  function addAttribute(): void {
    setFormData((prev) => ({
      ...prev,
      attributes: [...prev.attributes, { trait_type: '', value: '' }],
    }))
  }

  function removeAttribute(index: number): void {
    setFormData((prev) => ({
      ...prev,
      attributes: prev.attributes.filter((_, i) => i !== index),
    }))
  }

  function updateAttribute(
    index: number,
    key: 'trait_type' | 'value',
    value: string
  ): void {
    setFormData((prev) => {
      const updated = prev.attributes.map((attr, i) =>
        i === index ? { ...attr, [key]: value } : attr
      )
      return { ...prev, attributes: updated }
    })
  }

  function validate(): boolean {
    const newErrors: MintFormErrors = {}

    // name: required, max 32
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required'
    } else if (formData.name.length > 32) {
      newErrors.name = 'Name must be 32 characters or fewer'
    }

    // symbol: required, max 10
    if (!formData.symbol.trim()) {
      newErrors.symbol = 'Symbol is required'
    } else if (formData.symbol.length > 10) {
      newErrors.symbol = 'Symbol must be 10 characters or fewer'
    }

    // description: required
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required'
    }

    // imageFile: required, valid MIME, size ≤ 10 MB
    if (!formData.imageFile) {
      newErrors.imageFile = 'Image is required'
    } else {
      const file = formData.imageFile
      if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(file.type)) {
        newErrors.imageFile = 'Image must be a JPEG, PNG, GIF, or WebP file'
      } else if (file.size > MAX_IMAGE_SIZE_BYTES) {
        newErrors.imageFile = 'Image must be under 10 MB'
      }
    }

    // royaltyPercent: 0–100 inclusive
    if (formData.royaltyPercent < 0 || formData.royaltyPercent > 100) {
      newErrors.royaltyPercent = 'Royalty must be between 0 and 100'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  function reset(): void {
    setFormData({ ...INITIAL_FORM_DATA })
    setErrors({})
  }

  return {
    formData,
    errors,
    handleChange,
    addAttribute,
    removeAttribute,
    updateAttribute,
    validate,
    reset,
  }
}
