import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { contactId, intent, customPrompt } = body

    if (!contactId) {
      return NextResponse.json({ success: false, error: 'contactId is required' }, { status: 400 })
    }

    const contact = await prisma.contact.findUnique({
      where: { id: contactId },
      include: {
        company: true,
        deals: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    })

    if (!contact) {
      return NextResponse.json({ success: false, error: 'Contact not found' }, { status: 404 })
    }

    const recipientName = `${contact.firstName} ${contact.lastName}`
    const companyName = contact.company?.name || 'your company'
    const title = contact.title || 'Team Leader'
    const dealTitle = contact.deals[0]?.title || 'our discussion'
    const senderName = session.user.name || 'Sales Team'

    const apiKey = process.env.GROQ_API_KEY || ''

    if (apiKey) {
      try {
        const prompt = `Write a high-converting, professional B2B email to ${recipientName} (${title} at ${companyName}).
Intent: ${intent || 'follow up'}
Associated Deal: ${dealTitle}
Sender Name: ${senderName}
${customPrompt ? `Additional Instructions: ${customPrompt}` : ''}

Respond STRICTLY in valid JSON format with keys "subject" and "body".
Example:
{"subject": "...", "body": "..."}`

        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
              { role: 'system', content: 'You are an expert sales copywriter for a top-tier digital agency. Respond only in JSON.' },
              { role: 'user', content: prompt },
            ],
            temperature: 0.7,
            response_format: { type: 'json_object' },
          }),
        })

        if (groqRes.ok) {
          const json = await groqRes.json()
          const content = JSON.parse(json.choices[0]?.message?.content || '{}')
          if (content.subject && content.body) {
            return NextResponse.json({
              success: true,
              data: { subject: content.subject, body: content.body },
              provider: 'Groq LLM (Llama 3.3 70B)',
            })
          }
        }
      } catch (groqErr) {
        console.warn('[Groq LLM fallback]', groqErr)
      }
    }

    // Fallback template generation
    let subject = ''
    let bodyText = ''

    if (intent === 'followup') {
      subject = `Following up: ${dealTitle} for ${companyName}`
      bodyText = `Hi ${contact.firstName},\n\nI hope you're having a great week!\n\nI'm following up on our recent conversation regarding ${dealTitle}. We'd love to learn more about how we can support ${companyName} with your goals this quarter.\n\nDo you have 10 minutes for a brief call later this week?\n\nBest regards,\n${senderName}`
    } else if (intent === 'proposal') {
      subject = `Proposal Overview for ${companyName}`
      bodyText = `Hi ${contact.firstName},\n\nThank you for taking the time to share your requirements for ${companyName}.\n\nI've prepared a customized proposal outlining our scope of work, deliverables, and timeline. Please take a look and let me know if you have any questions.\n\nLooking forward to hearing your thoughts!\n\nWarm regards,\n${senderName}`
    } else if (intent === 'meeting_recap') {
      subject = `Recap: Next steps for ${companyName}`
      bodyText = `Hi ${contact.firstName},\n\nThanks for speaking with us today! Here's a quick summary of what we discussed:\n\n- Key objectives for ${companyName}\n- Agreed deliverables and timeline\n- Next steps on our side\n\nPlease let me know if I missed anything.\n\nBest regards,\n${senderName}`
    } else {
      subject = `Quick intro: How we can help ${companyName}`
      bodyText = `Hi ${contact.firstName},\n\nI noticed your work as ${title} at ${companyName} and wanted to reach out.\n\n${customPrompt ? `Regarding ${customPrompt}:\n\n` : ''}We help companies like yours streamline operations and accelerate growth. I'd love to share a quick 2-minute overview.\n\nWould you be open to a quick chat this week?\n\nBest,\n${senderName}`
    }

    return NextResponse.json({
      success: true,
      data: { subject, body: bodyText },
      provider: 'Template Engine',
    })
  } catch (err) {
    console.error('[email/generate POST]', err)
    return NextResponse.json({ success: false, error: 'Failed to generate email' }, { status: 500 })
  }
}
