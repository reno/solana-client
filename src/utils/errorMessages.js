export function mapMintError(error) {
    console.error(error);
    if (error instanceof Error) {
        const msg = error.message.toLowerCase();
        const name = error.name.toLowerCase();
        // User rejected transaction
        if (name.includes('walletsigntransactionerror') ||
            msg.includes('user rejected') ||
            msg.includes('rejected')) {
            return 'Transaction cancelled';
        }
        // Insufficient SOL
        if (msg.includes('0x1') ||
            msg.includes('insufficient lamports') ||
            msg.includes('insufficient funds')) {
            return 'Not enough SOL to cover minting fees';
        }
        // Network timeout
        if (name.includes('timeouterror') ||
            msg.includes('etimedout') ||
            msg.includes('timed out') ||
            msg.includes('timeout')) {
            return 'Network request timed out, please retry';
        }
        // Irys/Arweave upload failure
        if (msg.includes('irys') ||
            msg.includes('arweave') ||
            msg.includes('upload') ||
            msg.includes('bundlr')) {
            return 'Failed to upload to Arweave, please retry';
        }
    }
    return 'An unexpected error occurred. Please try again.';
}
