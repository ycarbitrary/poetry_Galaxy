import type { Poem } from '../data/poems'

export interface AiInterpretationRequest {
  poemId: string
  prompt?: string
}

export async function getPoemAiAnalysis(
  poem: Poem,
  _request?: AiInterpretationRequest,
): Promise<string> {
  await new Promise((resolve) => window.setTimeout(resolve, 180))
  return poem.aiAnalysis
}
