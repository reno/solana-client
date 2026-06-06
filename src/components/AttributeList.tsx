import type { NftAttribute } from '@/types/NftMetadata'

interface AttributeListProps {
  attributes: NftAttribute[]
  onAdd: () => void
  onRemove: (index: number) => void
  onUpdate: (index: number, key: 'trait_type' | 'value', value: string) => void
}

export default function AttributeList({
  attributes,
  onAdd,
  onRemove,
  onUpdate,
}: AttributeListProps): JSX.Element {
  return (
    <div className="w-full space-y-3">
      {/* Column headers — only shown when there is at least one row */}
      {attributes.length > 0 && (
        <div className="hidden grid-cols-[1fr_1fr_auto] gap-2 sm:grid">
          <span className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Trait type
          </span>
          <span className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Value
          </span>
          {/* spacer for the remove button column */}
          <span aria-hidden="true" />
        </div>
      )}

      {/* Attribute rows */}
      <ul className="space-y-2" aria-label="NFT attributes">
        {attributes.map((attr, index) => (
          <li
            key={index}
            className="flex flex-col gap-2 sm:grid sm:grid-cols-[1fr_1fr_auto] sm:items-center"
          >
            {/* trait_type input */}
            <div className="flex flex-col gap-1 sm:contents">
              <label
                htmlFor={`attr-trait-${index}`}
                className="text-xs font-medium text-gray-600 dark:text-gray-400 sm:sr-only"
              >
                Trait type
              </label>
              <input
                id={`attr-trait-${index}`}
                type="text"
                value={attr.trait_type}
                onChange={(e) => onUpdate(index, 'trait_type', e.target.value)}
                placeholder="e.g. Background"
                aria-label={`Attribute ${index + 1} trait type`}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-400"
              />
            </div>

            {/* value input */}
            <div className="flex flex-col gap-1 sm:contents">
              <label
                htmlFor={`attr-value-${index}`}
                className="text-xs font-medium text-gray-600 dark:text-gray-400 sm:sr-only"
              >
                Value
              </label>
              <input
                id={`attr-value-${index}`}
                type="text"
                value={String(attr.value)}
                onChange={(e) => onUpdate(index, 'value', e.target.value)}
                placeholder="e.g. Blue"
                aria-label={`Attribute ${index + 1} value`}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-400"
              />
            </div>

            {/* Remove button */}
            <button
              type="button"
              onClick={() => onRemove(index)}
              aria-label={`Remove attribute ${index + 1}`}
              className="self-end rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:border-red-300 hover:bg-red-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 sm:self-auto"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      {/* Empty state */}
      {attributes.length === 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          No attributes added yet. Attributes appear as traits on your NFT.
        </p>
      )}

      {/* Add Attribute button */}
      <button
        type="button"
        onClick={onAdd}
        className="flex items-center gap-1.5 rounded-md border border-indigo-300 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 transition-colors hover:border-indigo-400 hover:bg-indigo-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300 dark:hover:bg-indigo-900/40"
      >
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Add Attribute
      </button>
    </div>
  )
}
