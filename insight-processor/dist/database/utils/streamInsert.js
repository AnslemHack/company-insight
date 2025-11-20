import { createReadStream } from 'fs';
import { parse } from 'csv-parse';
import { processStreamData } from './processStreamData.js';
import { processStreamEnd } from './processStreamEnd.js';
export async function streamInsert(db, collectionName, filePath, getMappedData, getUpsertFilter, batchSize = 100, parseOptions) {
    const collection = db.collection(collectionName);
    let batch = [];
    let processedCount = 0;
    let skippedCount = 0;
    let pendingBatch = null;
    const defaultParseOptions = {
        columns: true,
        skip_empty_lines: true,
        relax_column_count: true,
    };
    return new Promise((resolve, reject) => {
        createReadStream(filePath)
            .pipe(parse({ ...defaultParseOptions, ...parseOptions }))
            .on('data', (row) => {
            const result = processStreamData({
                row,
                batch,
                batchSize,
                getMappedData,
                getUpsertFilter,
                collection,
                collectionName,
                pendingBatch,
                onBatchProcessed: (processed) => {
                    processedCount += processed;
                },
                onError: (error) => {
                    skippedCount++;
                    console.error(`Error processing row in ${collectionName}:`, error);
                },
            });
            batch = result.updatedBatch;
            pendingBatch = result.updatedPendingBatch;
        })
            .on('end', async () => {
            try {
                await processStreamEnd({
                    batch,
                    pendingBatch,
                    collection,
                    getUpsertFilter,
                    collectionName,
                    onBatchProcessed: (processed) => {
                        processedCount += processed;
                    },
                });
                console.log(`Processed ${processedCount} documents in ${collectionName} (${skippedCount} rows skipped)`);
                resolve(processedCount);
            }
            catch (error) {
                reject(error);
            }
        })
            .on('error', (error) => {
            reject(error);
        });
    });
}
//# sourceMappingURL=streamInsert.js.map