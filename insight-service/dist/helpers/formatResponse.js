import { callOpenAI } from '../servicecaller/index.js';
import { RESPONSE_FORMAT_PROMPT } from './prompts/responseFormatPrompt.js';
export async function convertQueryResponseToNaturalLanguage(query, results) {
    try {
        const resultsString = JSON.stringify(results, null, 2);
        const formattedPrompt = RESPONSE_FORMAT_PROMPT.replace('{query}', query).replace('{response}', resultsString);
        const answer = await callOpenAI(formattedPrompt, {
            model: 'gpt-4o-mini',
            temperature: 0.3,
            maxTokens: 500,
        });
        return answer.trim().replace(/^["']|["']$/g, '');
    }
    catch (error) {
        console.error('Error formatting response:', error);
        if (results.length === 0) {
            return 'No data found for this query.';
        }
        return `Found ${results.length} result(s), but unable to format the response.`;
    }
}
//# sourceMappingURL=formatResponse.js.map