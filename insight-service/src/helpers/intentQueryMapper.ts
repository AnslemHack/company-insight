import type { Database } from '../database/db.js'
import type { Document } from 'mongodb'
import type { QueryResult } from './getQueryResult.js'

export type QueryExecutor = (
  db: Database,
  collectionName: string,
  query: unknown,
  queryResult: QueryResult,
) => Promise<unknown>

const intentQueryMap: Record<string, QueryExecutor> = {
  count: async (db, collectionName, query) => {
    const findQuery = query as Record<string, unknown>
    const count = await db.count(collectionName, findQuery)
    return { count }
  },
  single: async (db, collectionName, query) => {
    const findQuery = query as Record<string, unknown>
    const result = await db.findOne(collectionName, findQuery)
    return result || null
  },
  list: async (db, collectionName, query, queryResult) => {
    if (queryResult.queryType === 'aggregation') {
      const pipeline = query as Document[]
      return db.aggregate(collectionName, pipeline)
    } else {
      const findQuery = query as Record<string, unknown>
      return db.find(collectionName, findQuery)
    }
  },
  aggregate: async (db, collectionName, query) => {
    const pipeline = query as Document[]
    return db.aggregate(collectionName, pipeline)
  },
  extract: async (db, collectionName, query, queryResult) => {
    if (queryResult.queryType === 'aggregation') {
      const pipeline = query as Document[]
      return db.aggregate(collectionName, pipeline)
    } else {
      const findQuery = query as Record<string, unknown>
      return db.find(collectionName, findQuery)
    }
  },
  join: async (db, collectionName, query) => {
    const pipeline = query as Document[]
    return db.aggregate(collectionName, pipeline)
  },
}

export function getQueryExecutorBasedOnIntent(intent: string): QueryExecutor {
  const executor = intentQueryMap[intent]
  if (executor) {
    return executor
  }
  return intentQueryMap.list as QueryExecutor
}
