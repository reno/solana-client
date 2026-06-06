import { jsx as _jsx } from "react/jsx-runtime";
import StepIndicator from './StepIndicator';
export default function MintProgress({ status }) {
    // Only show during active minting phases
    const isActive = ['uploading-image', 'uploading-metadata', 'minting', 'confirming'].includes(status);
    if (!isActive)
        return null;
    return (_jsx("div", { className: "w-full bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6 shadow-sm", children: _jsx(StepIndicator, { status: status }) }));
}
