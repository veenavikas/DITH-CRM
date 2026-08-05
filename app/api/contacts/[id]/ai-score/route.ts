import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    const contact = await prisma.contact.findUnique({
      where: { id },
      include: {
        company: true,
        deals: true,
        activities: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    })

    if (!contact) {
      return NextResponse.json({ success: false, error: 'Contact not found' }, { status: 404 })
    }

    // 1. Profile Completeness (max 25 pts)
    let profilePts = 0
    const profileFactors: { label: string; points: number; max: number }[] = []
    if (contact.email) { profilePts += 5; profileFactors.push({ label: 'Email provided', points: 5, max: 5 }) }
    if (contact.phone) { profilePts += 5; profileFactors.push({ label: 'Phone provided', points: 5, max: 5 }) }
    if (contact.title) { profilePts += 5; profileFactors.push({ label: 'Job Title added', points: 5, max: 5 }) }
    if (contact.companyId) { profilePts += 5; profileFactors.push({ label: 'Company associated', points: 5, max: 5 }) }
    if (contact.linkedIn) { profilePts += 5; profileFactors.push({ label: 'LinkedIn linked', points: 5, max: 5 }) }

    // 2. Deal Pipeline Activity (max 35 pts)
    let dealPts = 0
    const dealFactors: { label: string; points: number; max: number }[] = []
    if (contact.deals.length > 0) {
      dealPts += 10
      dealFactors.push({ label: 'Has active deals', points: 10, max: 10 })
      
      const wonDeals = contact.deals.filter(d => d.stage === 'CLOSED_WON')
      const activeHighStage = contact.deals.filter(d => ['PROPOSAL', 'NEGOTIATION'].includes(d.stage))

      if (wonDeals.length > 0) {
        dealPts += 25
        dealFactors.push({ label: 'Closed Won deal history', points: 25, max: 25 })
      } else if (activeHighStage.length > 0) {
        dealPts += 20
        dealFactors.push({ label: 'Deal in advanced stage (Proposal/Negotiation)', points: 20, max: 25 })
      } else {
        dealPts += 10
        dealFactors.push({ label: 'Deal in early stage (Lead/Discovery)', points: 10, max: 25 })
      }
    }

    // 3. Activity Engagement (max 25 pts)
    let activityPts = 0
    const activityCount = contact.activities.length
    if (activityCount > 5) {
      activityPts = 25
    } else if (activityCount >= 3) {
      activityPts = 18
    } else if (activityCount >= 1) {
      activityPts = 10
    }
    const activityFactors = [{
      label: `${activityCount} total interaction${activityCount === 1 ? '' : 's'} logged`,
      points: activityPts,
      max: 25
    }]

    // 4. Recency (max 15 pts)
    let recencyPts = 0
    if (contact.activities.length > 0) {
      const lastActivityDate = new Date(contact.activities[0].createdAt)
      const daysDiff = (Date.now() - lastActivityDate.getTime()) / (1000 * 60 * 60 * 24)
      if (daysDiff <= 7) {
        recencyPts = 15
      } else if (daysDiff <= 30) {
        recencyPts = 10
      } else if (daysDiff <= 60) {
        recencyPts = 5
      }
    }
    const recencyFactors = [{
      label: contact.activities.length > 0 ? 'Interaction in last 7 days' : 'No recent activity recorded',
      points: recencyPts,
      max: 15
    }]

    const totalScore = Math.min(100, profilePts + dealPts + activityPts + recencyPts)

    // Save updated lead score to contact if it changed
    if (contact.leadScore !== totalScore) {
      await prisma.contact.update({
        where: { id },
        data: { leadScore: totalScore },
      })
    }

    // Generate AI Action Recommendation using Groq API or fallback
    let recommendation = ''
    const apiKey = process.env.GROQ_API_KEY || ''

    if (apiKey) {
      try {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
              { role: 'system', content: 'You are a senior B2B sales strategist for an elite digital agency. Provide a 1-sentence actionable advice.' },
              { role: 'user', content: `Give 1 crisp, high-impact recommendation for prospect ${contact.firstName} ${contact.lastName} (${contact.title || 'Executive'} at ${contact.company?.name || 'Client'}). Lead Score is ${totalScore}/100. Status: ${contact.leadStatus}. Active Deals: ${contact.deals.length}.` },
            ],
            temperature: 0.5,
            max_tokens: 100,
          }),
        })

        if (groqRes.ok) {
          const json = await groqRes.json()
          recommendation = json.choices[0]?.message?.content?.trim() || ''
        }
      } catch (e) {
        console.warn('[Groq recommendation fallback]', e)
      }
    }

    if (!recommendation) {
      if (totalScore >= 75) {
        recommendation = `🔥 High-Intent Prospect: ${contact.firstName} has high engagement. Schedule a direct call or send a closing proposal immediately.`
      } else if (totalScore >= 40) {
        recommendation = `📈 Warm Lead: Regular touchpoints detected. Send a personalized case study or schedule a demo call to advance.`
      } else {
        recommendation = `🧊 Cold Lead: Needs nurturing. Consider enrolling in an email follow-up sequence or reaching out on LinkedIn.`
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        score: totalScore,
        breakdown: {
          profile: { score: profilePts, max: 25, factors: profileFactors },
          deals: { score: dealPts, max: 35, factors: dealFactors },
          activities: { score: activityPts, max: 25, factors: activityFactors },
          recency: { score: recencyPts, max: 15, factors: recencyFactors },
        },
        recommendation,
      },
    })
  } catch (err) {
    console.error('[ai-score GET]', err)
    return NextResponse.json({ success: false, error: 'Failed to calculate lead score' }, { status: 500 })
  }
}
