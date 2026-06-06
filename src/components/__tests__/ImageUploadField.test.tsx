import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import ImageUploadField from '@/components/ImageUploadField'

// Stub URL.createObjectURL / revokeObjectURL (not available in jsdom)
const FAKE_OBJECT_URL = 'blob:http://localhost/fake-preview'
beforeEach(() => {
  vi.stubGlobal('URL', {
    createObjectURL: vi.fn(() => FAKE_OBJECT_URL),
    revokeObjectURL: vi.fn(),
  })
})

function makeFile(name: string, type: string, sizeBytes: number): File {
  const content = new Uint8Array(sizeBytes)
  return new File([content], name, { type })
}

describe('ImageUploadField', () => {
  describe('initial render', () => {
    it('renders the upload prompt when no file is selected', () => {
      render(<ImageUploadField value={null} onChange={vi.fn()} />)
      expect(screen.getByText('Click to upload image')).toBeInTheDocument()
    })

    it('renders the file input with correct accept attribute', () => {
      render(<ImageUploadField value={null} onChange={vi.fn()} />)
      const input = document.getElementById('image-upload-input') as HTMLInputElement
      expect(input).toBeInTheDocument()
      expect(input.accept).toBe('image/jpeg,image/png,image/gif,image/webp')
    })

    it('shows external error prop when no file is selected', () => {
      render(<ImageUploadField value={null} onChange={vi.fn()} error="Image is required" />)
      expect(screen.getByRole('alert')).toHaveTextContent('Image is required')
    })
  })

  describe('image preview', () => {
    it('shows a preview image when a valid file is provided as value', () => {
      const file = makeFile('photo.png', 'image/png', 1024)
      render(<ImageUploadField value={file} onChange={vi.fn()} />)
      const img = screen.getByAltText('Selected image preview') as HTMLImageElement
      expect(img).toBeInTheDocument()
      expect(img.src).toBe(FAKE_OBJECT_URL)
    })

    it('hides the upload prompt when a file is already selected', () => {
      const file = makeFile('photo.png', 'image/png', 1024)
      render(<ImageUploadField value={file} onChange={vi.fn()} />)
      expect(screen.queryByText('Click to upload image')).not.toBeInTheDocument()
    })

    it('renders a remove button when a file is selected', () => {
      const file = makeFile('photo.png', 'image/png', 1024)
      render(<ImageUploadField value={file} onChange={vi.fn()} />)
      expect(screen.getByRole('button', { name: /remove image/i })).toBeInTheDocument()
    })

    it('calls onChange(null) when the remove button is clicked', () => {
      const file = makeFile('photo.png', 'image/png', 1024)
      const onChange = vi.fn()
      render(<ImageUploadField value={file} onChange={onChange} />)
      fireEvent.click(screen.getByRole('button', { name: /remove image/i }))
      expect(onChange).toHaveBeenCalledWith(null)
    })
  })

  describe('valid file selection', () => {
    it.each([
      ['image/jpeg', 'photo.jpg'],
      ['image/png', 'photo.png'],
      ['image/gif', 'photo.gif'],
      ['image/webp', 'photo.webp'],
    ])('accepts %s files and calls onChange with the file', (mimeType, filename) => {
      const onChange = vi.fn()
      render(<ImageUploadField value={null} onChange={onChange} />)
      const input = document.getElementById('image-upload-input') as HTMLInputElement
      const file = makeFile(filename, mimeType, 1024)
      fireEvent.change(input, { target: { files: [file] } })
      expect(onChange).toHaveBeenCalledWith(file)
    })

    it('does not show an inline error for a valid file', () => {
      const onChange = vi.fn()
      render(<ImageUploadField value={null} onChange={onChange} />)
      const input = document.getElementById('image-upload-input') as HTMLInputElement
      const file = makeFile('photo.png', 'image/png', 1024)
      fireEvent.change(input, { target: { files: [file] } })
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('invalid MIME type', () => {
    it('shows an inline error for an unsupported MIME type', () => {
      render(<ImageUploadField value={null} onChange={vi.fn()} />)
      const input = document.getElementById('image-upload-input') as HTMLInputElement
      const file = makeFile('document.pdf', 'application/pdf', 1024)
      fireEvent.change(input, { target: { files: [file] } })
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Image must be a JPEG, PNG, GIF, or WebP file'
      )
    })

    it('calls onChange(null) for an unsupported MIME type', () => {
      const onChange = vi.fn()
      render(<ImageUploadField value={null} onChange={onChange} />)
      const input = document.getElementById('image-upload-input') as HTMLInputElement
      const file = makeFile('document.pdf', 'application/pdf', 1024)
      fireEvent.change(input, { target: { files: [file] } })
      expect(onChange).toHaveBeenCalledWith(null)
    })
  })

  describe('file size validation', () => {
    const TEN_MB = 10 * 1024 * 1024

    it('shows an inline error when file exceeds 10 MB', () => {
      render(<ImageUploadField value={null} onChange={vi.fn()} />)
      const input = document.getElementById('image-upload-input') as HTMLInputElement
      const file = makeFile('big.png', 'image/png', TEN_MB + 1)
      fireEvent.change(input, { target: { files: [file] } })
      expect(screen.getByRole('alert')).toHaveTextContent('Image must be under 10 MB')
    })

    it('calls onChange(null) when file exceeds 10 MB', () => {
      const onChange = vi.fn()
      render(<ImageUploadField value={null} onChange={onChange} />)
      const input = document.getElementById('image-upload-input') as HTMLInputElement
      const file = makeFile('big.png', 'image/png', TEN_MB + 1)
      fireEvent.change(input, { target: { files: [file] } })
      expect(onChange).toHaveBeenCalledWith(null)
    })

    it('accepts a file exactly at the 10 MB limit', () => {
      const onChange = vi.fn()
      render(<ImageUploadField value={null} onChange={onChange} />)
      const input = document.getElementById('image-upload-input') as HTMLInputElement
      const file = makeFile('exact.png', 'image/png', TEN_MB)
      fireEvent.change(input, { target: { files: [file] } })
      expect(onChange).toHaveBeenCalledWith(file)
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('error priority', () => {
    it('shows inline validation error over external error prop after invalid selection', () => {
      render(
        <ImageUploadField value={null} onChange={vi.fn()} error="Image is required" />
      )
      const input = document.getElementById('image-upload-input') as HTMLInputElement
      const file = makeFile('document.pdf', 'application/pdf', 1024)
      fireEvent.change(input, { target: { files: [file] } })
      // Inline error should replace the external error
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Image must be a JPEG, PNG, GIF, or WebP file'
      )
    })
  })
})
