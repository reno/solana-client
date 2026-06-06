import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route } from 'react-router-dom';
import { Header } from '@/components/Header';
import { NotificationToast } from '@/components/NotificationToast';
import { MintPage } from '@/pages/MintPage';
import { CollectionPage } from '@/pages/CollectionPage';
function Layout({ children }) {
    return (_jsxs("div", { className: "min-h-screen bg-gray-50 dark:bg-gray-950", children: [_jsx(Header, {}), _jsx("main", { className: "container mx-auto px-4 py-8 sm:px-6 lg:px-8", children: children }), _jsx(NotificationToast, {})] }));
}
export function App() {
    return (_jsx(Layout, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(MintPage, {}) }), _jsx(Route, { path: "/collection", element: _jsx(CollectionPage, {}) })] }) }));
}
