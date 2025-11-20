import { createReadStream } from 'fs'
import { parse, type Options } from 'csv-parse'
import type { Db, Document, Filter } from 'mongodb'
import { processStreamData } from './processStreamData.js'
import { processStreamEnd } from './processStreamEnd.js'

export async function streamInsert<T extends Document>(
  db: Db,
  collectionName: string,
  filePath: string,
  getMappedData: (row: Record<string, string>) => T,
  getUpsertFilter: (document: T) => Filter<T>,
  batchSize: number = 100,
  parseOptions?: Options,
): Promise<number> {
  const collection = db.collection<T>(collectionName)

  let batch: T[] = []
  let processedCount = 0
  let skippedCount = 0
  let pendingBatch: Promise<void> | null = null

  const defaultParseOptions: Options = {
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
  }

  return new Promise((resolve, reject) => {
    createReadStream(filePath)
      .pipe(parse({ ...defaultParseOptions, ...parseOptions }))
      .on('data', (row: Record<string, string>) => {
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
            processedCount += processed
          },
          onError: (error) => {
            skippedCount++
            console.error(`Error processing row in ${collectionName}:`, error)
          },
        })

        batch = result.updatedBatch
        pendingBatch = result.updatedPendingBatch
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
              processedCount += processed
            },
          })

          console.log(
            `Processed ${processedCount} documents in ${collectionName} (${skippedCount} rows skipped)`,
          )
          resolve(processedCount)
        } catch (error) {
          reject(error)
        }
      })
      .on('error', (error: unknown) => {
        reject(error)
      })
  })
}

