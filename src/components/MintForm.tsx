// src/components/MintForm.tsx
import type { MintFormData } from '@/types/MintFormData'
import { useMintForm } from '@/hooks/useMintForm'
import ImageUploadField from '@/components/ImageUploadField'
import AttributeList from '@/components/AttributeList'

interface MintFormProps {
  onSubmit: (data: MintFormData) => void
  disabled: boolean
}

const NAME_MAX = 32
const SYMBOL_MAX = 10

export default function MintForm({ onSubmit, disabled }: MintFormProps): JSX.Element {
  const {
    formData,
    errors,
    handleChange,
    addAttribute,
    removeAttribute,
    updateAttribute,
    validate,
  } = useMintForm()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault()
    if (validate()) {
      onSubmit(formData)
    }
  }

  const fieldsetDisabled = disabled

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="NFT mint form"
      className="w-full space-y-6"
    >
      {/* Wallet-disconnected banner */}
      {disabled && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-300"
        >
          <svg
            className="h-5 w-5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <span>Connect your wallet to mint</span>
        </div>
      )}

      <fieldset disabled={fieldsetDisabled} className="space-y-6 disabled:opacity-60">
        {/* Name */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="mint-name"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Name <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            <span
              aria-live="polite"
              className={`text-xs tabular-nums ${
                formData.name.length > NAME_MAX
                  ? 'text-red-500 dark:text-red-400'
                  : 'text-gray-400 dark:text-gray-500'
              }`}
            >
              {formData.name.length} / {NAME_MAX}
            </span>
          </div>
          <input
            id="mint-name"
            type="text"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            maxLength={NAME_MAX + 10} // allow typing past limit so error shows
            placeholder="e.g. My Awesome NFT"
            aria-required="true"
            aria-describedby={errors.name ? 'mint-name-error' : undefined}
            aria-invalid={!!errors.name}
            className="w-full min-w-0 rounded-md border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 shadow-sm transition-colors focus:outline-none focus:ring-1 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500 sm:text-ellipsis ${
              errors.name
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500 dark:border-red-500'
                : 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:focus:border-indigo-400 dark:focus:ring-indigo-400'
            }"
          />
          {errors.name && (
            <p id="mint-name-error" role="alert" className="text-sm text-red-600 dark:text-red-400">
              {errors.name}
            </p>
          )}
        </div>

        {/* Symbol */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="mint-symbol"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Symbol <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            <span
              aria-live="polite"
              className={`text-xs tabular-nums ${
                formData.symbol.length > SYMBOL_MAX
                  ? 'text-red-500 dark:text-red-400'
                  : 'text-gray-400 dark:text-gray-500'
              }`}
            >
              {formData.symbol.length} / {SYMBOL_MAX}
            </span>
          </div>
          <input
            id="mint-symbol"
            type="text"
            value={formData.symbol}
            onChange={(e) => handleChange('symbol', e.target.value)}
            maxLength={SYMBOL_MAX + 5}
            placeholder="e.g. MNFT"
            aria-required="true"
            aria-describedby={errors.symbol ? 'mint-symbol-error' : undefined}
            aria-invalid={!!errors.symbol}
            className="w-full min-w-0 rounded-md border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 shadow-sm transition-colors focus:outline-none focus:ring-1 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500 sm:text-ellipsis ${
              errors.symbol
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500 dark:border-red-500'
                : 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:focus:border-indigo-400 dark:focus:ring-indigo-400'
            }"
          />
          {errors.symbol && (
            <p id="mint-symbol-error" role="alert" className="text-sm text-red-600 dark:text-red-400">
              {errors.symbol}
            </p>
          )}
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="mint-description"
            className="text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Description <span aria-hidden="true" className="text-red-500">*</span>
          </label>
          <textarea
            id="mint-description"
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            rows={4}
            placeholder="Describe your NFT…"
            aria-required="true"
            aria-describedby={errors.description ? 'mint-description-error' : undefined}
            aria-invalid={!!errors.description}
            className="w-full resize-y rounded-md border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 shadow-sm transition-colors focus:outline-none focus:ring-1 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500 min-h-[4rem] ${
              errors.description
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500 dark:border-red-500'
                : 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:focus:border-indigo-400 dark:focus:ring-indigo-400'
            }"
          />
          {errors.description && (
            <p id="mint-description-error" role="alert" className="text-sm text-red-600 dark:text-red-400">
              {errors.description}
            </p>
          )}
        </div>

        {/* Image Upload */}
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Image <span aria-hidden="true" className="text-red-500">*</span>
          </span>
          <ImageUploadField
            value={formData.imageFile}
            onChange={(file) => handleChange('imageFile', file)}
            error={errors.imageFile}
          />
        </div>

        {/* Attributes */}
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Attributes
          </span>
          <AttributeList
            attributes={formData.attributes}
            onAdd={addAttribute}
            onRemove={removeAttribute}
            onUpdate={updateAttribute}
          />
        </div>

        {/* Royalty */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="mint-royalty"
            className="text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Royalty (%)
          </label>
          <div className="flex items-center gap-3">
            <input
              id="mint-royalty"
              type="number"
              min={0}
              max={100}
              step={1}
              value={formData.royaltyPercent}
              onChange={(e) => handleChange('royaltyPercent', Number(e.target.value))}
              aria-describedby={errors.royaltyPercent ? 'mint-royalty-error' : 'mint-royalty-hint'}
              aria-invalid={!!errors.royaltyPercent}
              className={`w-28 rounded-md border px-3 py-2 text-sm text-gray-900 shadow-sm transition-colors focus:outline-none focus:ring-1 dark:bg-gray-800 dark:text-gray-100 ${
                errors.royaltyPercent
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500 dark:border-red-500'
                  : 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:focus:border-indigo-400 dark:focus:ring-indigo-400'
              }`}
            />
            <span
              id="mint-royalty-hint"
              className="text-xs text-gray-500 dark:text-gray-400"
            >
              0 – 100
            </span>
          </div>
          {errors.royaltyPercent && (
            <p id="mint-royalty-error" role="alert" className="text-sm text-red-600 dark:text-red-400">
              {errors.royaltyPercent}
            </p>
          )}
        </div>

        {/* External URL (optional) */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="mint-external-url"
            className="text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            External URL{' '}
            <span className="text-xs font-normal text-gray-400 dark:text-gray-500">
              (optional)
            </span>
          </label>
          <input
            id="mint-external-url"
            type="url"
            value={formData.externalUrl ?? ''}
            onChange={(e) => handleChange('externalUrl', e.target.value)}
            placeholder="https://example.com/my-nft"
            aria-describedby={errors.externalUrl ? 'mint-external-url-error' : undefined}
            aria-invalid={!!errors.externalUrl}
            className={`w-full rounded-md border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 shadow-sm transition-colors focus:outline-none focus:ring-1 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500 ${
              errors.externalUrl
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500 dark:border-red-500'
                : 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:focus:border-indigo-400 dark:focus:ring-indigo-400'
            }`}
          />
          {errors.externalUrl && (
            <p id="mint-external-url-error" role="alert" className="text-sm text-red-600 dark:text-red-400">
              {errors.externalUrl}
            </p>
          )}
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={fieldsetDisabled}
            className="w-full rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600 sm:w-auto"
          >
            Mint NFT
          </button>
        </div>
      </fieldset>
    </form>
  )
}
