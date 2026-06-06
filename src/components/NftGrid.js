import { jsx as _jsx } from "react/jsx-runtime";
import { NftCard } from '@/components/NftCard';
import { currentNetwork } from '@/utils/network';
export function NftGrid({ nfts }) {
    const network = currentNetwork;
    return (_jsx("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4", children: nfts.map((nft) => (_jsx(NftCard, { name: nft.name, imageUri: nft.imageUri, mintAddress: nft.mintAddress, network: network }, nft.mintAddress))) }));
}
