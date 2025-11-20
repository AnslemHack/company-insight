import { callOpenAI } from '../servicecaller/index.js'

export interface QueryResult {
  query: string
  queryType: 'find' | 'aggregation'
  collectionName: string
  mongodbQuery: Record<string, unknown> | unknown[]
  intent: 'count' | 'single' | 'list' | 'aggregate' | 'extract' | 'join'
  isError: boolean
  errorMessage?: string
}

export async function getAiGeneratedQuery(
  queryString: string,
  prompt: string,
): Promise<QueryResult> {
  const formattedPrompt = prompt.replace('{queryString}', queryString)

  try {
    const response = await callOpenAI(formattedPrompt, {
      model: 'gpt-4o-mini',
      temperature: 0.3,
      maxTokens: 2000,
    })
    const jsonMatch = response.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('Invalid response format from OpenAI')
    }

    const result: QueryResult = JSON.parse(jsonMatch[0])
    const acceptedQueryTypes = ['find', 'aggregation']
    const validCollections = ['companies', 'employees', 'jobpostings']

    if (!acceptedQueryTypes.includes(result.queryType)) {
      throw new Error('Invalid queryType')
    }

    if (!result.isError && !validCollections.includes(result.collectionName)) {
      throw new Error('Invalid collectionName')
    }

    const validIntents = [
      'count',
      'single',
      'list',
      'aggregate',
      'extract',
      'join',
    ]
    const intent = result.intent && validIntents.includes(result.intent) ? result.intent : 'list';

    const queryResult: QueryResult = {
      query: queryString,
      queryType: result.queryType,
      collectionName: result.collectionName || '',
      mongodbQuery: result.mongodbQuery,
      intent: intent,
      isError: result.isError || false,
    }

    if (result.errorMessage) {
      queryResult.errorMessage = result.errorMessage
    }

    return queryResult
  } catch (error) {
    console.error('Error processing query with OpenAI:', error)
    return {
      query: queryString,
      queryType: 'find',
      collectionName: '',
      mongodbQuery: {},
      intent: 'list',
      isError: true,
      errorMessage:
        error instanceof Error ? error.message : 'Failed to process query',
    }
  }
}
