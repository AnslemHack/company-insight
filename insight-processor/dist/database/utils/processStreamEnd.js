import { upsertBatch } from './upsertBatch.js';
export async function processStreamEnd(params) {
    const { batch, pendingBatch, collection, getUpsertFilter, collectionName, onBatchProcessed, } = params;
    try {
        if (pendingBatch) {
            await pendingBatch;
        }
        if (batch.length > 0) {
            console.log(`Processing final batch of ${batch.length} documents in ${collectionName}`);
            const result = await upsertBatch(collection, batch, getUpsertFilter, collectionName);
            onBatchProcessed(result.processed);
        }
        return 0;
    }
    catch (error) {
        throw error;
    }
}
//# sourceMappingURL=processStreamEnd.js.map