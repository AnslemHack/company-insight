import type { Request, ResponseToolkit } from '@hapi/hapi'
import type { Database } from '../database/db.js'
import { getAiGeneratedQuery } from '../helpers/getQueryResult.js'
import { QUERY_ANALYSIS_PROMPT } from '../helpers/prompts/queryAnalysisPrompt.js'
import { convertQueryResponseToNaturalLanguage } from '../helpers/formatResponse.js'
import { getQueryExecutorBasedOnIntent } from '../helpers/intentQueryMapper.js'

export const queryHandler = async (request: Request, h: ResponseToolkit) => {
  const {
    database: { db },
  } = request.server.plugins as { database: { db: Database } }

  try {
    const payload = request.payload as { query: string }
    const queryString = payload?.query || ''

    if (!queryString) {
      return h
        .response({
          error: 'Query string is required in request body',
        })
        .code(400)
    }
    const llmGeneratedQuery = await getAiGeneratedQuery( queryString,QUERY_ANALYSIS_PROMPT)
    if (llmGeneratedQuery.isError) {
      return h.response({
        success: false,
        error: llmGeneratedQuery.errorMessage || 'Invalid query',
        data: llmGeneratedQuery,
      })
    }

    const queryExecutor = getQueryExecutorBasedOnIntent(llmGeneratedQuery.intent)
    const dbResult = await queryExecutor(db, llmGeneratedQuery.collectionName, llmGeneratedQuery.mongodbQuery, llmGeneratedQuery)
    const formatedllmResponse = await convertQueryResponseToNaturalLanguage(
      queryString,
      Array.isArray(dbResult) ? dbResult : [dbResult],
    )
    return h.response({
      success: true,
      query: llmGeneratedQuery.query,
      response: formatedllmResponse,
    })
  } catch (error) {
    console.error('Error processing query:', error)
    return h
      .response({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      })
      .code(500)
  }
}
