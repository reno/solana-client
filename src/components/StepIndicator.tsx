import React from 'react'
import { MintStatus } from '@/types/NftMetadata'

interface StepIndicatorProps {
  status: MintStatus
}

const STEPS = [
  { id: 'uploading-image', label: 'Upload Image' },
  { id: 'uploading-metadata', label: 'Upload Metadata' },
  { id: 'minting', label: 'Minting' },
  { id: 'confirming', label: 'Confirming' },
] as const

type StepId = (typeof STEPS)[number]['id']

function getStepIndex(status: MintStatus): number {
  const stepId = status as StepId
  const index = STEPS.findIndex((step) => step.id === stepId)
  return index >= 0 ? index : -1
}

function isStepCompleted(stepIndex: number, currentStepIndex: number): boolean {
  return stepIndex < currentStepIndex
}

function isStepActive(stepIndex: number, currentStepIndex: number): boolean {
  return stepIndex === currentStepIndex
}

export default function StepIndicator({ status }: StepIndicatorProps): JSX.Element {
  const currentStepIndex = getStepIndex(status)

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between">
        {STEPS.map((step, index) => (
          <React.Fragment key={step.id}>
            {/* Step circle */}
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                isStepCompleted(index, currentStepIndex)
                  ? 'bg-green-500 border-green-500'
                  : isStepActive(index, currentStepIndex)
                    ? 'bg-blue-500 border-blue-500'
                    : 'bg-gray-200 border-gray-300 dark:bg-gray-700 dark:border-gray-600'
              }`}
            >
              {isStepCompleted(index, currentStepIndex) ? (
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                <span
                  className={`text-sm font-semibold ${
                    isStepActive(index, currentStepIndex)
                      ? 'text-white'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {index + 1}
                </span>
              )}
            </div>

            {/* Connector line */}
            {index < STEPS.length - 1 && (
              <div
                className={`flex-1 h-1 mx-2 transition-colors ${
                  isStepCompleted(index + 1, currentStepIndex)
                    ? 'bg-green-500'
                    : isStepActive(index + 1, currentStepIndex)
                      ? 'bg-blue-500'
                      : 'bg-gray-300 dark:bg-gray-600'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step labels */}
      <div className="flex justify-between mt-4 px-1">
        {STEPS.map((step, index) => (
          <div
            key={step.id}
            className={`text-center text-sm font-medium transition-colors ${
              isStepActive(index, currentStepIndex)
                ? 'text-blue-600 dark:text-blue-400'
                : isStepCompleted(index, currentStepIndex)
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-gray-600 dark:text-gray-400'
            }`}
          >
            <div className="whitespace-nowrap">{step.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
