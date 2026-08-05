import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { DEAL_PROBABILITY } from '@/lib/constants'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const deals = await prisma.deal.findMany({
      include: {
        company: { select: { name: true } },
        contact: { select: { firstName: true, lastName: true } },
      },
    })

    let totalPipelineValue = 0
    let totalWeightedForecast = 0
    let bestCaseValue = 0
    let commitValue = 0
    let closedWonValue = 0

    const stageBreakdown: Record<string, { count: number; value: number; weighted: number }> = {
      LEAD: { count: 0, value: 0, weighted: 0 },
      DISCOVERY: { count: 0, value: 0, weighted: 0 },
      PROPOSAL: { count: 0, value: 0, weighted: 0 },
      NEGOTIATION: { count: 0, value: 0, weighted: 0 },
      CLOSED_WON: { count: 0, value: 0, weighted: 0 },
      CLOSED_LOST: { count: 0, value: 0, weighted: 0 },
    }

    for (const d of deals) {
      const val = d.value || 0
      const prob = d.probability || DEAL_PROBABILITY[d.stage] || 0
      const weighted = (val * prob) / 100

      if (stageBreakdown[d.stage]) {
        stageBreakdown[d.stage].count++
        stageBreakdown[d.stage].value += val
        stageBreakdown[d.stage].weighted += weighted
      }

      if (d.stage !== 'CLOSED_LOST') {
        totalPipelineValue += val
        totalWeightedForecast += weighted
      }

      if (d.stage === 'CLOSED_WON') {
        closedWonValue += val
        commitValue += val
      } else if (d.stage === 'NEGOTIATION') {
        bestCaseValue += val
        if (prob >= 75) commitValue += weighted
      } else if (d.stage === 'PROPOSAL') {
        bestCaseValue += val
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        totalDeals: deals.length,
        totalPipelineValue,
        totalWeightedForecast,
        closedWonValue,
        commitValue,
        bestCaseValue,
        stageBreakdown,
      },
    })
  } catch (err) {
    console.error('[reports/forecast GET]', err)
    return NextResponse.json({ success: false, error: 'Failed to generate forecast' }, { status: 500 })
  }
}
