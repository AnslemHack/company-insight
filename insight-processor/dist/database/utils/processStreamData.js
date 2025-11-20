import { upsertBatch } from './upsertBatch.js';
export function processStreamData(params) {
    const { row, batch, batchSize, getMappedData, getUpsertFilter, collection, collectionName, pendingBatch, onBatchProcessed, onError, } = params;
    try {
        const document = getMappedData(row);
        const updatedBatch = [...batch, document];
        if (updatedBatch.length >= batchSize) {
            const currentBatch = [...updatedBatch];
            const emptyBatch = [];
            const batchPromise = (pendingBatch || Promise.resolve())
                .then(async () => {
                const result = await upsertBatch(collection, currentBatch, getUpsertFilter, collectionName);
                onBatchProcessed(result.processed);
            })
                .catch((error) => {
                onError(error);
            });
            return {
                updatedBatch: emptyBatch,
                updatedPendingBatch: batchPromise,
            };
        }
        return {
            updatedBatch,
            updatedPendingBatch: pendingBatch,
        };
    }
    catch (error) {
        onError(error);
        return {
            updatedBatch: batch,
            updatedPendingBatch: pendingBatch,
        };
    }
}
//# sourceMappingURL=processStreamData.js.map