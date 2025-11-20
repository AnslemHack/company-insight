import type { Collection, Document, Filter } from 'mongodb'
import { upsertBatch } from './upsertBatch.js'

export interface ProcessStreamDataParams<T extends Document> {
  row: Record<string, string>
  batch: T[]
  batchSize: number
  getMappedData: (row: Record<string, string>) => T
  getUpsertFilter: (document: T) => Filter<T>
  collection: Collection<T>
  collectionName: string
  pendingBatch: Promise<void> | null
  onBatchProcessed: (processed: number) => void
  onError: (error: unknown) => void
}

export function processStreamData<T extends Document>(
  params: ProcessStreamDataParams<T>,
): {
  updatedBatch: T[]
  updatedPendingBatch: Promise<void> | null
} {
  const {
    row,
    batch,
    batchSize,
    getMappedData,
    getUpsertFilter,
    collection,
    collectionName,
    pendingBatch,
    onBatchProcessed,
    onError,
  } = params

  try {
    const document = getMappedData(row)
    const updatedBatch = [...batch, document]

    if (updatedBatch.length >= batchSize) {
      const currentBatch = [...updatedBatch]
      const emptyBatch: T[] = []

      const batchPromise = (pendingBatch || Promise.resolve())
        .then(async () => {
          const result = await upsertBatch(
            collection,
            currentBatch,
            getUpsertFilter,
            collectionName,
          )
          onBatchProcessed(result.processed)
        })
        .catch((error) => {
          onError(error)
        })

      return {
        updatedBatch: emptyBatch,
        updatedPendingBatch: batchPromise,
      }
    }

    return {
      updatedBatch,
      updatedPendingBatch: pendingBatch,
    }
  } catch (error) {
    onError(error)
    return {
      updatedBatch: batch,
      updatedPendingBatch: pendingBatch,
    }
  }
}
