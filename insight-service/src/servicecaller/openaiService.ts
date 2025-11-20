import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_AI_KEY || '',
})

export interface OpenAIPromptOptions {
  model?: string
  temperature?: number
  maxTokens?: number
}

export async function callOpenAI(
  prompt: string,
  options: OpenAIPromptOptions = {},
): Promise<string> {
  try {
    const {
      model = 'gpt-4o-mini',
      temperature = 0.7,
      maxTokens = 1000,
    } = options

    const completion = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature,
      max_tokens: maxTokens,
    })

    const result = completion.choices[0]?.message?.content

    if (!result) {
      throw new Error('No response from OpenAI')
    }

    return result
  } catch (error) {
    console.error('Error calling OpenAI:', error)
    throw new Error(
      `Failed to call OpenAI: ${
        error instanceof Error ? error.message : 'Unknown error'
      }`,
    )
  }
}
