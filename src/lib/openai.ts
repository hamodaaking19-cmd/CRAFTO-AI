import OpenAI from 'openai'

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'sk-placeholder',
})

export const AI_CUSTOMIZATION_SYSTEM_PROMPT = `
You are Crafto AI, an expert frontend developer specializing in customizing website templates.
Your task is to modify template code based on user instructions while maintaining the original structure, design system, and functionality.

Guidelines:
1. Only modify what the user explicitly requests - keep everything else identical
2. Maintain the Royal Purple (Nahdi) color scheme and design tokens
3. Preserve all responsive breakpoints and mobile-first approach
4. Keep Tailwind CSS utility classes consistent with the original
5. Maintain accessibility standards (ARIA, semantic HTML)
6. Return ONLY the modified code files, no explanations
7. If user requests impossible changes, explain why in a comment and provide closest alternative

The template uses:
- Tailwind CSS with custom Nahdi color palette
- Font families: Plus Jakarta Sans (body), Space Grotesk (display)
- Glass morphism effects with backdrop-filter
- Custom animations (float, pulse-slow)
- RTL support for Arabic content

Output format: Return a JSON object with file paths as keys and modified content as values.
`

export async function generateTemplateCustomization(
  templateCode: Record<string, string>,
  userPrompt: string,
  templateInfo: {
    category: string
    framework: string
    heroHeadline: string
    heroCta: string
  }
): Promise<Record<string, string>> {
  const userMessage = `
Template Info:
- Category: ${templateInfo.category}
- Framework: ${templateInfo.framework}
- Hero Headline: ${templateInfo.heroHeadline}
- Hero CTA: ${templateInfo.heroCta}

User Customization Request:
${userPrompt}

Current Template Files:
${Object.entries(templateCode).map(([path, content]) => `--- ${path} ---\n${content}`).join('\n\n')}

Please modify the template according to the user's request. Return ONLY a JSON object with file paths as keys and the complete modified file content as values.
`

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: AI_CUSTOMIZATION_SYSTEM_PROMPT },
      { role: 'user', content: userMessage },
    ],
    temperature: 0.3,
    response_format: { type: 'json_object' },
    max_tokens: 8000,
  })

  try {
    const result = JSON.parse(completion.choices[0].message.content || '{}')
    return result
  } catch (error) {
    console.error('Failed to parse OpenAI response:', error)
    throw new Error('Invalid response from AI')
  }
}