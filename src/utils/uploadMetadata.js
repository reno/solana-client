import { createGenericFile } from '@metaplex-foundation/umi';
export async function uploadImage(umi, file) {
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    const genericFile = createGenericFile(uint8Array, file.name, {
        contentType: file.type,
    });
    const [uri] = await umi.uploader.upload([genericFile]);
    if (!uri) {
        throw new Error('Irys upload returned no URI for image');
    }
    return uri;
}
export async function uploadMetadataJson(umi, metadata) {
    const uri = await umi.uploader.uploadJson(metadata);
    if (!uri) {
        throw new Error('Irys upload returned no URI for metadata JSON');
    }
    return uri;
}
