import { clusterApiUrl } from '@solana/web3.js';
export const NETWORKS = {
    devnet: {
        label: 'Devnet',
        endpoint: import.meta.env.VITE_RPC_ENDPOINT || clusterApiUrl('devnet'),
        irysNode: 'https://devnet.irys.xyz',
    },
    'mainnet-beta': {
        label: 'Mainnet',
        endpoint: import.meta.env.VITE_RPC_ENDPOINT || clusterApiUrl('mainnet-beta'),
        irysNode: 'https://node1.irys.xyz',
    },
};
export const currentNetwork = (import.meta.env.VITE_SOLANA_NETWORK ?? 'devnet');
export const currentConfig = NETWORKS[currentNetwork];
