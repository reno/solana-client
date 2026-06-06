export function getExplorerUrl(mintAddress, network) {
    const cluster = network === 'devnet' ? '?cluster=devnet' : '';
    return `https://explorer.solana.com/address/${mintAddress}${cluster}`;
}
