import { MintStatus } from '@/types/NftMetadata'
import StepIndicator from './StepIndicator'

interface MintProgressProps {
  status: MintStatus
}

export default function MintProgress({ status }: MintProgressProps): JSX.Element | null {
  // Only show during active minting phases
  const isActive = ['uploading-image', 'uploading-metadata', 'minting', 'confirming'].includes(status)

  if (!isActive) return null

  return (
    <div className="w-full bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
      <StepIndicator status={status} />
    </div>
  )
}
