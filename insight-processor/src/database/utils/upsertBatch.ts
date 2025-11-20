import type { Collection, Document, Filter } from 'mongodb'

export async function upsertBatch<T extends Document>(
  collection: Collection<T>,
  batch: T[],
  getUpsertFilter: (document: T) => Filter<T>,
  collectionName: string,
): Promise<{ processed: number; inserted: number; updated: number }> {
  const now = new Date().toISOString()
  const operations = batch.map((doc) => {
    const filter = getUpsertFilter(doc)
    const {
      _id,
      created_at,
      ...docWithoutIdAndCreatedAt
    } = (doc as unknown) as Document
    const update = {
      $set: {
        ...docWithoutIdAndCreatedAt,
        updated_at: now,
      },
      $setOnInsert: {
        created_at: created_at || now,
      },
    } as Document

    return {
      updateOne: {
        filter,
        update,
        upsert: true,
      },
    }
  })

  try {
    const result = await (collection as any).bulkWrite(operations, {
      ordered: false,
    })
    const inserted = result.upsertedCount || 0
    const updated = result.modifiedCount || 0
    const processed = inserted + updated

    if (processed > 0) {
      console.log(
        `Upserted batch in ${collectionName}: ${inserted} inserted, ${updated} updated`,
      )
    }

    return { processed, inserted, updated }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    console.error(`Error upserting batch into ${collectionName}:`, errorMessage)
    if (error && typeof error === 'object' && 'errorLabelSet' in error) {
      const mongoError = error as { errorLabelSet?: Set<string> }
      if (mongoError.errorLabelSet) {
        console.error('Error labels:', Array.from(mongoError.errorLabelSet))
      }
    }
    if (error instanceof Error && error.cause) {
      const causeMessage =
        error.cause instanceof Error ? error.cause.message : String(error.cause)
      console.error('Root cause:', causeMessage)
    }
    throw error
  }
}
