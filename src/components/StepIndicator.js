import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
const STEPS = [
    { id: 'uploading-image', label: 'Upload Image' },
    { id: 'uploading-metadata', label: 'Upload Metadata' },
    { id: 'minting', label: 'Minting' },
    { id: 'confirming', label: 'Confirming' },
];
function getStepIndex(status) {
    const stepId = status;
    const index = STEPS.findIndex((step) => step.id === stepId);
    return index >= 0 ? index : -1;
}
function isStepCompleted(stepIndex, currentStepIndex) {
    return stepIndex < currentStepIndex;
}
function isStepActive(stepIndex, currentStepIndex) {
    return stepIndex === currentStepIndex;
}
export default function StepIndicator({ status }) {
    const currentStepIndex = getStepIndex(status);
    return (_jsxs("div", { className: "w-full max-w-2xl mx-auto px-4 py-6", children: [_jsx("div", { className: "flex items-center justify-between", children: STEPS.map((step, index) => (_jsxs(React.Fragment, { children: [_jsx("div", { className: `flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${isStepCompleted(index, currentStepIndex)
                                ? 'bg-green-500 border-green-500'
                                : isStepActive(index, currentStepIndex)
                                    ? 'bg-blue-500 border-blue-500'
                                    : 'bg-gray-200 border-gray-300 dark:bg-gray-700 dark:border-gray-600'}`, children: isStepCompleted(index, currentStepIndex) ? (_jsx("svg", { className: "w-6 h-6 text-white", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 13l4 4L19 7" }) })) : (_jsx("span", { className: `text-sm font-semibold ${isStepActive(index, currentStepIndex)
                                    ? 'text-white'
                                    : 'text-gray-600 dark:text-gray-400'}`, children: index + 1 })) }), index < STEPS.length - 1 && (_jsx("div", { className: `flex-1 h-1 mx-2 transition-colors ${isStepCompleted(index + 1, currentStepIndex)
                                ? 'bg-green-500'
                                : isStepActive(index + 1, currentStepIndex)
                                    ? 'bg-blue-500'
                                    : 'bg-gray-300 dark:bg-gray-600'}` }))] }, step.id))) }), _jsx("div", { className: "flex justify-between mt-4 px-1", children: STEPS.map((step, index) => (_jsx("div", { className: `text-center text-sm font-medium transition-colors ${isStepActive(index, currentStepIndex)
                        ? 'text-blue-600 dark:text-blue-400'
                        : isStepCompleted(index, currentStepIndex)
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-gray-600 dark:text-gray-400'}`, children: _jsx("div", { className: "whitespace-nowrap", children: step.label }) }, step.id))) })] }));
}
