import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import AttributeList from '@/components/AttributeList'
import type { NftAttribute } from '@/types/NftMetadata'

const EMPTY: NftAttribute[] = []

const TWO_ATTRS: NftAttribute[] = [
  { trait_type: 'Background', value: 'Blue' },
  { trait_type: 'Eyes', value: 'Green' },
]

describe('AttributeList', () => {
  describe('empty state', () => {
    it('renders the empty-state message when there are no attributes', () => {
      render(
        <AttributeList
          attributes={EMPTY}
          onAdd={vi.fn()}
          onRemove={vi.fn()}
          onUpdate={vi.fn()}
        />
      )
      expect(screen.getByText(/no attributes added yet/i)).toBeInTheDocument()
    })

    it('does not render any attribute rows when the list is empty', () => {
      render(
        <AttributeList
          attributes={EMPTY}
          onAdd={vi.fn()}
          onRemove={vi.fn()}
          onUpdate={vi.fn()}
        />
      )
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    })
  })

  describe('Add Attribute button', () => {
    it('renders the "Add Attribute" button', () => {
      render(
        <AttributeList
          attributes={EMPTY}
          onAdd={vi.fn()}
          onRemove={vi.fn()}
          onUpdate={vi.fn()}
        />
      )
      expect(screen.getByRole('button', { name: /add attribute/i })).toBeInTheDocument()
    })

    it('calls onAdd when the "Add Attribute" button is clicked', () => {
      const onAdd = vi.fn()
      render(
        <AttributeList
          attributes={EMPTY}
          onAdd={onAdd}
          onRemove={vi.fn()}
          onUpdate={vi.fn()}
        />
      )
      fireEvent.click(screen.getByRole('button', { name: /add attribute/i }))
      expect(onAdd).toHaveBeenCalledTimes(1)
    })
  })

  describe('rendering attribute rows', () => {
    it('renders one row per attribute', () => {
      render(
        <AttributeList
          attributes={TWO_ATTRS}
          onAdd={vi.fn()}
          onRemove={vi.fn()}
          onUpdate={vi.fn()}
        />
      )
      const items = screen.getAllByRole('listitem')
      expect(items).toHaveLength(2)
    })

    it('populates trait_type inputs with the correct values', () => {
      render(
        <AttributeList
          attributes={TWO_ATTRS}
          onAdd={vi.fn()}
          onRemove={vi.fn()}
          onUpdate={vi.fn()}
        />
      )
      const traitInputs = screen.getAllByLabelText(/trait type/i)
      expect(traitInputs[0]).toHaveValue('Background')
      expect(traitInputs[1]).toHaveValue('Eyes')
    })

    it('populates value inputs with the correct values', () => {
      render(
        <AttributeList
          attributes={TWO_ATTRS}
          onAdd={vi.fn()}
          onRemove={vi.fn()}
          onUpdate={vi.fn()}
        />
      )
      const valueInputs = screen.getAllByLabelText(/\bvalue\b/i)
      expect(valueInputs[0]).toHaveValue('Blue')
      expect(valueInputs[1]).toHaveValue('Green')
    })

    it('renders a Remove button for each attribute row', () => {
      render(
        <AttributeList
          attributes={TWO_ATTRS}
          onAdd={vi.fn()}
          onRemove={vi.fn()}
          onUpdate={vi.fn()}
        />
      )
      const removeButtons = screen.getAllByRole('button', { name: /remove attribute/i })
      expect(removeButtons).toHaveLength(2)
    })

    it('does not show the empty-state message when attributes are present', () => {
      render(
        <AttributeList
          attributes={TWO_ATTRS}
          onAdd={vi.fn()}
          onRemove={vi.fn()}
          onUpdate={vi.fn()}
        />
      )
      expect(screen.queryByText(/no attributes added yet/i)).not.toBeInTheDocument()
    })
  })

  describe('Remove button', () => {
    it('calls onRemove with the correct index when the first Remove button is clicked', () => {
      const onRemove = vi.fn()
      render(
        <AttributeList
          attributes={TWO_ATTRS}
          onAdd={vi.fn()}
          onRemove={onRemove}
          onUpdate={vi.fn()}
        />
      )
      const removeButtons = screen.getAllByRole('button', { name: /remove attribute/i })
      fireEvent.click(removeButtons[0])
      expect(onRemove).toHaveBeenCalledWith(0)
    })

    it('calls onRemove with the correct index when the second Remove button is clicked', () => {
      const onRemove = vi.fn()
      render(
        <AttributeList
          attributes={TWO_ATTRS}
          onAdd={vi.fn()}
          onRemove={onRemove}
          onUpdate={vi.fn()}
        />
      )
      const removeButtons = screen.getAllByRole('button', { name: /remove attribute/i })
      fireEvent.click(removeButtons[1])
      expect(onRemove).toHaveBeenCalledWith(1)
    })
  })

  describe('onUpdate callbacks', () => {
    it('calls onUpdate with the correct index and key when a trait_type input changes', () => {
      const onUpdate = vi.fn()
      render(
        <AttributeList
          attributes={TWO_ATTRS}
          onAdd={vi.fn()}
          onRemove={vi.fn()}
          onUpdate={onUpdate}
        />
      )
      const traitInputs = screen.getAllByLabelText(/trait type/i)
      fireEvent.change(traitInputs[0], { target: { value: 'Rarity' } })
      expect(onUpdate).toHaveBeenCalledWith(0, 'trait_type', 'Rarity')
    })

    it('calls onUpdate with the correct index and key when a value input changes', () => {
      const onUpdate = vi.fn()
      render(
        <AttributeList
          attributes={TWO_ATTRS}
          onAdd={vi.fn()}
          onRemove={vi.fn()}
          onUpdate={onUpdate}
        />
      )
      const valueInputs = screen.getAllByLabelText(/\bvalue\b/i)
      fireEvent.change(valueInputs[1], { target: { value: 'Legendary' } })
      expect(onUpdate).toHaveBeenCalledWith(1, 'value', 'Legendary')
    })
  })

  describe('numeric attribute values', () => {
    it('renders a numeric value as a string in the value input', () => {
      const attrs: NftAttribute[] = [{ trait_type: 'Level', value: 42 }]
      render(
        <AttributeList
          attributes={attrs}
          onAdd={vi.fn()}
          onRemove={vi.fn()}
          onUpdate={vi.fn()}
        />
      )
      const valueInput = screen.getByLabelText(/attribute 1 value/i)
      expect(valueInput).toHaveValue('42')
    })
  })
})
