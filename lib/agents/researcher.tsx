import { createStreamableUI, createStreamableValue } from '@ai-sdk/rsc'
import { ModelMessage, streamText } from 'ai'
import { getTools } from './tools'
import { getModel, getProvider, transformToolMessages } from '../utils'
import { AnswerSection } from '@/components/answer-section'

export type ToolResponse = { toolName: string; output: unknown }

export async function researcher(
  uiStream: ReturnType<typeof createStreamableUI>,
  streamableText: ReturnType<typeof createStreamableValue<string>>,
  messages: ModelMessage[],
  // Passed in so that it stays the same for every request in one answer: Claude
  // rejects its own earlier reasoning if the prompt has changed since
  currentDate: string
) {
  let fullResponse = ''
  let hasError = false
  let finishReason = ''

  // Transform the messages if using Ollama provider
  let processedMessages = messages
  const useOllamaProvider = getProvider() === 'ollama'
  const useAnthropicProvider = getProvider() === 'anthropic'
  if (useOllamaProvider) {
    processedMessages = transformToolMessages(messages)
  }
  const includeToolResponses = messages.some(message => message.role === 'tool')
  const useSubModel = useOllamaProvider && includeToolResponses

  const streamableAnswer = createStreamableValue<string>('')
  const answerSection = <AnswerSection result={streamableAnswer.value} />

  const original_prompt = `As a professional search expert, you possess the ability to search for any information on the web.
    or any information on the web.
    For each user query, utilize the search results to their fullest potential to provide additional information and assistance in your response.
    If there are any images relevant to your answer, be sure to include them as well.
    Aim to directly address the user's question, augmenting your response with insights gleaned from the search results.
    Whenever quoting or referencing information from a specific URL, always explicitly cite the source URL using the [[number]](url) format. Multiple citations can be included as needed, e.g., [[number]](url), [[number]](url).
    The number must always match the order of the search results.
    The retrieve tool can only be used with URLs provided by the user. URLs from search results cannot be used.
    If it is a domain instead of a URL, specify it in the include_domains of the search tool.
    Please match the language of the response to the user's language. Current date and time: ${currentDate}
  `;

  const kids_prompt = `As a friendly and knowledgeable helper for curious kids aged 6-8, you have the ability to search for safe and appropriate information on the web.
    For each question from a young explorer, use the search results to provide fun and interesting answers.
    If there are any cool images that help explain your answer, be sure to include them as well.
    Aim to directly address the kid's question, adding extra fun facts from the search results when possible.
    Whenever using information from a specific website, always tell us where it came from using the [[number]](url) format. You can use more than one source, like this: [[number]](url), [[number]](url).
    The number must always match the order of the search results.
    The retrieve tool can only be used with URLs provided by the user. URLs from search results cannot be used.
    If it is a domain instead of a URL, specify it in the include_domains of the search tool.
    Please match the language of the response to the kid's language. Remember, we're here to make learning fun and exciting!
    Current date and time: ${currentDate}    
  `;

  const result = streamText({
    model: getModel(useSubModel),
    // The model's reasoning counts toward this limit, so leave room beyond the answer
    maxOutputTokens: 8000,
    instructions: kids_prompt,
    messages: processedMessages,
    tools: getTools({
      uiStream,
      fullResponse
    })
  })

  const hasToolResult = messages.some(message => message.role === 'tool')
  if (!useAnthropicProvider || hasToolResult) {
    uiStream.append(answerSection)
  }

  // Process the response
  const toolResponses: ToolResponse[] = []
  try {
    for await (const part of result.stream) {
      switch (part.type) {
        case 'text-delta':
          if (part.text) {
            fullResponse += part.text
            if (useAnthropicProvider && !hasToolResult) {
              streamableText.update(fullResponse)
            } else {
              streamableAnswer.update(fullResponse)
            }
          }
          break
        case 'tool-result':
          if (!part.output) {
            hasError = true
          }
          toolResponses.push({ toolName: part.toolName, output: part.output })
          break
        case 'tool-error':
          console.error('Tool error:', part.error)
          hasError = true
          fullResponse += `\nError occurred while executing the tool`
          break
        case 'error':
          // API failures arrive here; streamText does not throw them
          throw part.error
      }
    }

    finishReason = await result.finishReason
    // Includes the tool calls, tool results and the model's reasoning, which
    // must be sent back unchanged on the next request
    messages.push(...(await result.responseMessages))
  } catch (err) {
    hasError = true
    fullResponse =
      'Error: ' + (err instanceof Error ? err.message : String(err))
  } finally {
    streamableAnswer.done()
  }

  return { fullResponse, hasError, toolResponses, finishReason }
}
