import { jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter, SolflareWalletAdapter, } from '@solana/wallet-adapter-wallets';
import '@solana/wallet-adapter-react-ui/styles.css';
import { UmiProvider } from '@/context/UmiContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { NETWORKS } from '@/utils/network';
import { App } from '@/App';
import './index.css';
const network = (import.meta.env.VITE_SOLANA_NETWORK ?? 'devnet');
const rpcEndpoint = NETWORKS[network].endpoint;
function Root() {
    const wallets = [
        new PhantomWalletAdapter(),
        new SolflareWalletAdapter(),
    ];
    return (_jsx(BrowserRouter, { children: _jsx(ConnectionProvider, { endpoint: rpcEndpoint, children: _jsx(WalletProvider, { wallets: wallets, autoConnect: true, children: _jsx(WalletModalProvider, { children: _jsx(UmiProvider, { children: _jsx(NotificationProvider, { children: _jsx(App, {}) }) }) }) }) }) }));
}
ReactDOM.createRoot(document.getElementById('root')).render(_jsx(React.StrictMode, { children: _jsx(Root, {}) }));
