import anthropic from '@/assets/agent-marks/orbit/anthropic.webp'
import claude from '@/assets/agent-marks/orbit/claude.webp'
import copilot from '@/assets/agent-marks/orbit/copilot.webp'
import cursor from '@/assets/agent-marks/orbit/cursor.webp'
import deepseek from '@/assets/agent-marks/orbit/deepseek.webp'
import gemini from '@/assets/agent-marks/orbit/gemini.webp'
import openai from '@/assets/agent-marks/orbit/openai.webp'
import openclaw from '@/assets/agent-marks/orbit/openclaw.webp'

// Normalize the longest visible side of each 144px source image.
export const agentMarks = [
  { src: openai, visibleSize: 120 },
  { src: claude, visibleSize: 120 },
  { src: cursor, visibleSize: 130 },
  { src: copilot, visibleSize: 130 },
  { src: anthropic, visibleSize: 128 },
  { src: gemini, visibleSize: 144 },
  { src: openclaw, visibleSize: 121 },
  { src: deepseek, visibleSize: 138 },
].map(({ src, visibleSize }) => ({
  image: `url("${src}")`,
  scale: 144 / visibleSize,
}))
