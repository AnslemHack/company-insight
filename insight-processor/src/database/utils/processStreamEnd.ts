import type { Collection, Document, Filter } from 'mongodb'
import { upsertBatch } from './upsertBatch.js'

export interface ProcessStreamEndParams<T extends Document> {
  batch: T[]
  pendingBatch: Promise<void> | null
  collection: Collection<T>
  getUpsertFilter: (document: T) => Filter<T>
  collectionName: string
  onBatchProcessed: (processed: number) => void
}

export async function processStreamEnd<T extends Document>(
  params: ProcessStreamEndParams<T>,
): Promise<number> {
  const {
    batch,
    pendingBatch,
    collection,
    getUpsertFilter,
    collectionName,
    onBatchProcessed,
  } = params

  try {
    if (pendingBatch) {
      await pendingBatch
    }
    if (batch.length > 0) {
      console.log(
        `Processing final batch of ${batch.length} documents in ${collectionName}`,
      )
      const result = await upsertBatch(
        collection,
        batch,
        getUpsertFilter,
        collectionName,
      )
      onBatchProcessed(result.processed)
    }

    return 0
  } catch (error) {
    throw error
  }
}
