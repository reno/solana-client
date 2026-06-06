import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import MintForm from '@/components/MintForm'

// ImageUploadField uses URL.createObjectURL which is not available in jsdom
if (typeof URL.createObjectURL === 'undefined') {
  Object.defineProperty(URL, 'createObjectURL', { value: vi.fn(() => 'blob:mock') })
}
if (typeof URL.revokeObjectURL === 'undefined') {
  Object.defineProperty(URL, 'revokeObjectURL', { value: vi.fn() })
}

function makeImageFile(name = 'photo.png', type = 'image/png', sizeBytes = 1024): File {
  const blob = new Blob([new Uint8Array(sizeBytes)], { type })
  return new File([blob], name, { type })
}

describe('MintForm', () => {
  describe('disabled state', () => {
    it('shows the "Connect your wallet to mint" banner when disabled', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={true} />)
      expect(screen.getByText(/connect your wallet to mint/i)).toBeInTheDocument()
    })

    it('does not show the wallet banner when enabled', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      expect(screen.queryByText(/connect your wallet to mint/i)).not.toBeInTheDocument()
    })

    it('disables the submit button when disabled=true', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={true} />)
      expect(screen.getByRole('button', { name: /mint nft/i })).toBeDisabled()
    })

    it('enables the submit button when disabled=false', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      expect(screen.getByRole('button', { name: /mint nft/i })).not.toBeDisabled()
    })

    it('does not call onSubmit when the form is submitted while disabled', () => {
      const onSubmit = vi.fn()
      render(<MintForm onSubmit={onSubmit} disabled={true} />)
      // The fieldset is disabled so the button won't fire, but also test form submit directly
      fireEvent.submit(screen.getByRole('form', { name: /nft mint form/i }))
      expect(onSubmit).not.toHaveBeenCalled()
    })
  })

  describe('form structure', () => {
    it('renders the Name field', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      expect(screen.getByLabelText(/^name/i)).toBeInTheDocument()
    })

    it('renders the Symbol field', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      expect(screen.getByLabelText(/^symbol/i)).toBeInTheDocument()
    })

    it('renders the Description field', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      expect(screen.getByLabelText(/^description/i)).toBeInTheDocument()
    })

    it('renders the Royalty field', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      expect(screen.getByLabelText(/royalty/i)).toBeInTheDocument()
    })

    it('renders the External URL field', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      expect(screen.getByLabelText(/external url/i)).toBeInTheDocument()
    })

    it('renders the "Mint NFT" submit button', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      expect(screen.getByRole('button', { name: /mint nft/i })).toBeInTheDocument()
    })

    it('renders the "Add Attribute" button from AttributeList', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      expect(screen.getByRole('button', { name: /add attribute/i })).toBeInTheDocument()
    })
  })

  describe('character count display', () => {
    it('shows "0 / 32" for the name field initially', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      expect(screen.getByText('0 / 32')).toBeInTheDocument()
    })

    it('shows "0 / 10" for the symbol field initially', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      expect(screen.getByText('0 / 10')).toBeInTheDocument()
    })

    it('updates the name character count as the user types', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      const nameInput = screen.getByLabelText(/^name/i)
      fireEvent.change(nameInput, { target: { value: 'Hello' } })
      expect(screen.getByText('5 / 32')).toBeInTheDocument()
    })

    it('updates the symbol character count as the user types', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      const symbolInput = screen.getByLabelText(/^symbol/i)
      fireEvent.change(symbolInput, { target: { value: 'MNFT' } })
      expect(screen.getByText('4 / 10')).toBeInTheDocument()
    })
  })

  describe('validation on submit', () => {
    it('shows a name required error when name is empty on submit', async () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      fireEvent.submit(screen.getByRole('form', { name: /nft mint form/i }))
      await waitFor(() => {
        expect(screen.getByText(/name is required/i)).toBeInTheDocument()
      })
    })

    it('shows a symbol required error when symbol is empty on submit', async () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      fireEvent.submit(screen.getByRole('form', { name: /nft mint form/i }))
      await waitFor(() => {
        expect(screen.getByText(/symbol is required/i)).toBeInTheDocument()
      })
    })

    it('shows a description required error when description is empty on submit', async () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      fireEvent.submit(screen.getByRole('form', { name: /nft mint form/i }))
      await waitFor(() => {
        expect(screen.getByText(/description is required/i)).toBeInTheDocument()
      })
    })

    it('shows an image required error when no image is selected on submit', async () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      fireEvent.submit(screen.getByRole('form', { name: /nft mint form/i }))
      await waitFor(() => {
        expect(screen.getByText(/image is required/i)).toBeInTheDocument()
      })
    })

    it('shows a name length error when name exceeds 32 characters', async () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      const nameInput = screen.getByLabelText(/^name/i)
      fireEvent.change(nameInput, { target: { value: 'A'.repeat(33) } })
      fireEvent.submit(screen.getByRole('form', { name: /nft mint form/i }))
      await waitFor(() => {
        expect(screen.getByText(/32 characters or fewer/i)).toBeInTheDocument()
      })
    })

    it('shows a symbol length error when symbol exceeds 10 characters', async () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      const symbolInput = screen.getByLabelText(/^symbol/i)
      fireEvent.change(symbolInput, { target: { value: 'A'.repeat(11) } })
      fireEvent.submit(screen.getByRole('form', { name: /nft mint form/i }))
      await waitFor(() => {
        expect(screen.getByText(/10 characters or fewer/i)).toBeInTheDocument()
      })
    })

    it('does not call onSubmit when validation fails', async () => {
      const onSubmit = vi.fn()
      render(<MintForm onSubmit={onSubmit} disabled={false} />)
      fireEvent.submit(screen.getByRole('form', { name: /nft mint form/i }))
      await waitFor(() => {
        expect(screen.getByText(/name is required/i)).toBeInTheDocument()
      })
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it('calls onSubmit with form data when all required fields are valid', async () => {
      const onSubmit = vi.fn()
      render(<MintForm onSubmit={onSubmit} disabled={false} />)

      fireEvent.change(screen.getByLabelText(/^name/i), { target: { value: 'My NFT' } })
      fireEvent.change(screen.getByLabelText(/^symbol/i), { target: { value: 'MNFT' } })
      fireEvent.change(screen.getByLabelText(/^description/i), {
        target: { value: 'A great NFT' },
      })

      // Simulate image upload via the hidden file input
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement
      const file = makeImageFile()
      Object.defineProperty(fileInput, 'files', { value: [file], configurable: true })
      fireEvent.change(fileInput)

      await waitFor(() => {
        // Preview should appear (image was accepted)
        expect(screen.queryByText(/image is required/i)).not.toBeInTheDocument()
      })

      fireEvent.submit(screen.getByRole('form', { name: /nft mint form/i }))

      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalledTimes(1)
      })

      const submitted = onSubmit.mock.calls[0][0]
      expect(submitted.name).toBe('My NFT')
      expect(submitted.symbol).toBe('MNFT')
      expect(submitted.description).toBe('A great NFT')
      expect(submitted.imageFile).toBe(file)
    })
  })

  describe('royalty field', () => {
    it('renders with a default value of 0', () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      expect(screen.getByLabelText(/royalty/i)).toHaveValue(0)
    })

    it('shows a royalty error when value is out of range on submit', async () => {
      render(<MintForm onSubmit={vi.fn()} disabled={false} />)
      const royaltyInput = screen.getByLabelText(/royalty/i)
      fireEvent.change(royaltyInput, { target: { value: '150' } })
      fireEvent.submit(screen.getByRole('form', { name: /nft mint form/i }))
      await waitFor(() => {
        expect(screen.getByText(/royalty must be between 0 and 100/i)).toBeInTheDocument()
      })
    })
  })

  describe('external URL field', () => {
    it('accepts an optional URL without error', async () => {
      const onSubmit = vi.fn()
      render(<MintForm onSubmit={onSubmit} disabled={false} />)

      fireEvent.change(screen.getByLabelText(/^name/i), { target: { value: 'My NFT' } })
      fireEvent.change(screen.getByLabelText(/^symbol/i), { target: { value: 'MNFT' } })
      fireEvent.change(screen.getByLabelText(/^description/i), {
        target: { value: 'A great NFT' },
      })
      fireEvent.change(screen.getByLabelText(/external url/i), {
        target: { value: 'https://example.com' },
      })

      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement
      const file = makeImageFile()
      Object.defineProperty(fileInput, 'files', { value: [file], configurable: true })
      fireEvent.change(fileInput)

      fireEvent.submit(screen.getByRole('form', { name: /nft mint form/i }))

      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalledTimes(1)
      })

      const submitted = onSubmit.mock.calls[0][0]
      expect(submitted.externalUrl).toBe('https://example.com')
    })
  })
})
