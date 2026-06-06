import { useRef, useEffect, useState } from 'react'

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'] as const
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB
const ACCEPTED_ATTR = 'image/jpeg,image/png,image/gif,image/webp'

interface ImageUploadFieldProps {
  value: File | null
  onChange: (file: File | null) => void
  error?: string
}

function validateFile(file: File): string | null {
  if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(file.type)) {
    return 'Image must be a JPEG, PNG, GIF, or WebP file'
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'Image must be under 10 MB'
  }
  return null
}

export default function ImageUploadField({
  value,
  onChange,
  error,
}: ImageUploadFieldProps): JSX.Element {
  const inputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [inlineError, setInlineError] = useState<string | null>(null)

  // Sync preview URL with the current value
  useEffect(() => {
    if (!value) {
      setPreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(value)
    setPreviewUrl(url)
    return () => {
      URL.revokeObjectURL(url)
    }
  }, [value])

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0] ?? null

    if (!file) {
      setInlineError(null)
      onChange(null)
      return
    }

    const validationError = validateFile(file)
    if (validationError) {
      setInlineError(validationError)
      // Reset the input so the same invalid file can be re-selected after correction
      if (inputRef.current) {
        inputRef.current.value = ''
      }
      onChange(null)
      return
    }

    setInlineError(null)
    onChange(file)
  }

  function handleRemove(): void {
    setInlineError(null)
    if (inputRef.current) {
      inputRef.current.value = ''
    }
    onChange(null)
  }

  const displayError = inlineError ?? error

  return (
    <div className="w-full">
      {/* Preview area */}
      {previewUrl ? (
        <div className="relative mb-3 flex justify-center">
          <div className="relative inline-block">
            <img
              src={previewUrl}
              alt="Selected image preview"
              className="h-40 w-40 rounded-lg object-cover border border-gray-200 dark:border-gray-700 sm:h-48 sm:w-48"
            />
            <button
              type="button"
              onClick={handleRemove}
              aria-label="Remove image"
              className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow hover:bg-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 transition-colors"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={3}
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      ) : (
        /* Drop zone / upload prompt */
        <label
          htmlFor="image-upload-input"
          className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-8 transition-colors ${
            displayError
              ? 'border-red-400 bg-red-50 dark:border-red-500 dark:bg-red-900/10'
              : 'border-gray-300 bg-gray-50 hover:border-indigo-400 hover:bg-indigo-50 dark:border-gray-600 dark:bg-gray-800/50 dark:hover:border-indigo-500 dark:hover:bg-indigo-900/10'
          }`}
        >
          <svg
            className={`mb-2 h-8 w-8 ${displayError ? 'text-red-400' : 'text-gray-400 dark:text-gray-500'}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
            />
          </svg>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Click to upload image
          </span>
          <span className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            JPEG, PNG, GIF, WebP — max 10 MB
          </span>
        </label>
      )}

      {/* Hidden file input */}
      <input
        ref={inputRef}
        id="image-upload-input"
        type="file"
        accept={ACCEPTED_ATTR}
        onChange={handleFileChange}
        className="sr-only"
        aria-describedby={displayError ? 'image-upload-error' : undefined}
      />

      {/* Inline error message */}
      {displayError && (
        <p
          id="image-upload-error"
          role="alert"
          className="mt-1.5 text-sm text-red-600 dark:text-red-400"
        >
          {displayError}
        </p>
      )}
    </div>
  )
}
