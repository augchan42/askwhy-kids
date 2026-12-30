import { createStreamableUI, createStreamableValue } from '@ai-sdk/rsc'
import { ModelMessage, streamText } from 'ai'
import { createOpenAI } from '@ai-sdk/openai'
import { AnswerSection } from '@/components/answer-section'
import { AnswerSectionGenerated } from '@/components/answer-section-generated'

export async function writer(
  uiStream: ReturnType<typeof createStreamableUI>,
  messages: ModelMessage[]
) {
  let fullResponse = ''
  let hasError = false
  const streamableAnswer = createStreamableValue<string>('')
  const answerSection = <AnswerSection result={streamableAnswer.value} />
  uiStream.append(answerSection)

  const openai = createOpenAI({
    baseURL: process.env.SPECIFIC_API_BASE,
    apiKey: process.env.SPECIFIC_API_KEY,
    organization: '' // optional organization
  })

  const result = streamText({
    model: openai!.chat(process.env.SPECIFIC_API_MODEL || 'llama3-70b-8192'),
    maxOutputTokens: 2500,
    instructions: `As a professional writer, your job is to generate a comprehensive and informative, yet concise answer of 400 words or less for the given question based solely on the provided search results (URL and content). You must only use information from the provided search results. Use an unbiased and journalistic tone. Combine search results together into a coherent answer. Do not repeat text. If there are any images relevant to your answer, be sure to include them as well. Aim to directly address the user's question, augmenting your response with insights gleaned from the search results. 
    Whenever quoting or referencing information from a specific URL, always cite the source URL explicitly. Please match the language of the response to the user's language.
    Always answer in Markdown format. Links and images must follow the correct format.
    Link format: [link text](url)
    Image format: ![alt text](url)
    `,
    messages
  })

  try {
    for await (const part of result.stream) {
      if (part.type === 'text-delta' && part.text) {
        fullResponse += part.text
        streamableAnswer.update(fullResponse)
      } else if (part.type === 'error') {
        // API failures arrive here; streamText does not throw them
        throw part.error
      }
    }
  } catch (err) {
    hasError = true
    fullResponse =
      'Error: ' + (err instanceof Error ? err.message : String(err))
    streamableAnswer.update(fullResponse)
  } finally {
    streamableAnswer.done()
  }

  return { response: fullResponse, hasError }
}
