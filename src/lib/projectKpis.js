export const KPI_META = [
  {
    key: 'productivity',
    shortLabel: 'Productivity',
    fullLabel: 'Productivity Improvement',
    icon: 'zap',
    defaultUnit: 'units/min',
  },
  {
    key: 'quality',
    shortLabel: 'Quality',
    fullLabel: 'Quality Improvement',
    icon: 'shield',
    defaultUnit: '% FPY',
  },
  {
    key: 'cost',
    shortLabel: 'Cost (LKR)',
    fullLabel: 'Cost Savings (LKR)',
    icon: 'calculator',
    defaultUnit: 'LKR / month',
  },
]

const PRESET_KPIS = {
  'vision-line': {
    productivity: {
      before: 120,
      after: 149,
      unit: 'units/min',
      lowerIsBetter: false,
      beforeNote: 'Manual visual sampling at end-of-line slowed belt speed during shift handovers and changeovers.',
      afterNote: 'Real-time camera inference triggers deterministic PLC reject handshakes at full rated conveyor speed.',
      rationale: 'Eliminating manual inspection bottlenecks increased sustained packaging line output per shift.',
    },
    quality: {
      before: 94.2,
      after: 99.4,
      unit: '% FPY',
      lowerIsBetter: false,
      beforeNote: 'Periodic human inspection missed micro-defects on labels and cap seals under high-speed runs.',
      afterNote: '100% inline optical verification catches and ejects non-conforming units before downstream packing.',
      rationale: 'Continuous automated verification lifted First Pass Yield and nearly eliminated customer rework claims.',
    },
    cost: {
      before: 485000,
      after: 378000,
      unit: 'LKR / month',
      lowerIsBetter: true,
      beforeNote: 'High monthly scrap loss, manual re-sorting overtime, and unplanned line stoppage costs.',
      afterNote: 'Early inline rejection and HMI fault diagnostics sharply reduced wasted packaging material and downtime.',
      rationale: 'Monthly operational savings from reduced scrap, rework labor, and stoppage minutes.',
    },
  },
  'iiot-portal': {
    productivity: {
      before: 64,
      after: 76,
      unit: '% OEE',
      lowerIsBetter: false,
      beforeNote: 'Operators discovered micro-stops late because PLC states were isolated on separate local panels.',
      afterNote: 'Unified MQTT/SCADA visibility alerts shift leads immediately with live downtime reason tracking.',
      rationale: 'Faster fault response and live asset visibility raised effective line OEE across shifts.',
    },
    quality: {
      before: 91.5,
      after: 98.2,
      unit: '% compliance',
      lowerIsBetter: false,
      beforeNote: 'End-of-shift paper logsheets delayed detection of process parameter drift.',
      afterNote: 'Automated telemetry thresholds flag temperature, pressure, and cycle drift in real time.',
      rationale: 'Proactive parameter monitoring cut out-of-spec batch deviations across connected lines.',
    },
    cost: {
      before: 360000,
      after: 285000,
      unit: 'LKR / month',
      lowerIsBetter: true,
      beforeNote: 'Reactive maintenance call-outs and expensive vendor-specific monitoring add-ons.',
      afterNote: 'Standardized open MQTT edge gateway architecture lowered troubleshooting and licensing costs.',
      rationale: 'Recurring monthly savings in maintenance hours and avoided proprietary SCADA seat fees.',
    },
  },
  'ot-it-bridge': {
    productivity: {
      before: 18,
      after: 4,
      unit: 'hrs / week',
      lowerIsBetter: true,
      beforeNote: 'Supervisors manually exported PLC CSV files and re-keyed shift counts into enterprise sheets.',
      afterNote: 'Structured OPC UA tags sync automatically to REST/MES endpoints with zero manual export effort.',
      rationale: 'Automated OT-to-IT reporting freed engineering and supervisor hours every week.',
    },
    quality: {
      before: 92.0,
      after: 99.9,
      unit: '% data accuracy',
      lowerIsBetter: false,
      beforeNote: 'Manual spreadsheet transcription and network drops caused missing or mismatched shift totals.',
      afterNote: 'Schema-validated OPC UA reads with edge store-and-forward guarantee end-to-end count integrity.',
      rationale: 'Eliminated reconciliation errors between shop-floor counters and enterprise ERP reports.',
    },
    cost: {
      before: 420000,
      after: 310000,
      unit: 'LKR / month',
      lowerIsBetter: true,
      beforeNote: 'High manual reporting labor and ongoing vendor middleware maintenance fees.',
      afterNote: 'Reusable in-house OPC UA → REST bridge standardized integration across multiple lines.',
      rationale: 'Monthly reduction in middleware licensing and administrative reconciliation overhead.',
    },
  },
  'modbus-sim': {
    productivity: {
      before: 60,
      after: 24,
      unit: 'min / setup',
      lowerIsBetter: true,
      beforeNote: 'Testing Modbus TCP register maps required live PLC bench access and manual hex checks.',
      afterNote: 'Instant coil/register simulation visualizes live tag changes and byte-order scaling offline.',
      rationale: 'Cut commissioning and register troubleshooting setup time by more than half.',
    },
    quality: {
      before: 86.0,
      after: 99.5,
      unit: '% first-time map',
      lowerIsBetter: false,
      beforeNote: 'Offset and endianness mismatches frequently surfaced only during live plant commissioning.',
      afterNote: 'Pre-deployment simulation verifies signed, unsigned, and float decoding before going live.',
      rationale: 'Prevented tag-mapping bugs from reaching production SCADA displays.',
    },
    cost: {
      before: 95000,
      after: 55000,
      unit: 'LKR / project',
      lowerIsBetter: true,
      beforeNote: 'Paid commercial Modbus simulator licenses and extra on-site commissioning hours.',
      afterNote: 'Open lightweight tool eliminates license fees and shortens field commissioning visits.',
      rationale: 'Direct savings per integration project in tooling and on-site engineering time.',
    },
  },
  'mqtt-pulse': {
    productivity: {
      before: 40,
      after: 18,
      unit: 'min / fault',
      lowerIsBetter: true,
      beforeNote: 'Diagnosing silent gateway disconnects required SSH checks across individual edge boxes.',
      afterNote: 'Heartbeat & Last-Will board pinpoints offline machines on one screen within seconds.',
      rationale: 'Accelerated network fault isolation across distributed IIoT edge nodes.',
    },
    quality: {
      before: 93.0,
      after: 99.8,
      unit: '% uptime visibility',
      lowerIsBetter: false,
      beforeNote: 'Stale sensors occasionally went unnoticed for hours until daily reports ran.',
      afterNote: 'Live online/offline heartbeat monitoring catches silent telemetry gaps immediately.',
      rationale: 'Ensured continuous monitoring reliability across shop-floor gateways.',
    },
    cost: {
      before: 110000,
      after: 72000,
      unit: 'LKR / month',
      lowerIsBetter: true,
      beforeNote: 'Unplanned telemetry blind spots and heavy enterprise monitoring infrastructure overhead.',
      afterNote: 'Lightweight web dashboard runs on existing edge hardware with minimal maintenance.',
      rationale: 'Reduced monitoring infrastructure footprint and faster recovery from edge drops.',
    },
  },
  'opcua-demo': {
    productivity: {
      before: 12,
      after: 6.5,
      unit: 'hrs / POC',
      lowerIsBetter: true,
      beforeNote: 'Building a fresh OPC UA-to-MQTT proof of concept required boilerplate setup each time.',
      afterNote: 'Reusable node browser and selective MQTT publisher accelerates rapid OT integration demos.',
      rationale: 'Nearly doubled engineering speed when validating new OPC UA machine connections.',
    },
    quality: {
      before: 91.0,
      after: 99.5,
      unit: '% payload validity',
      lowerIsBetter: false,
      beforeNote: 'Ad-hoc polling scripts often dropped OPC UA status codes and source timestamps.',
      afterNote: 'Structured JSON output preserves quality flags and timestamps for every published node.',
      rationale: 'Prevented bad-quality sensor readings from polluting downstream IIoT analytics.',
    },
    cost: {
      before: 140000,
      after: 88000,
      unit: 'LKR / POC',
      lowerIsBetter: true,
      beforeNote: 'Proprietary bridge trial licenses and longer prototype engineering hours.',
      afterNote: 'Open-stack reusable client cuts prototype delivery cost on new plant evaluations.',
      rationale: 'Lowered per-POC software and engineering cost during Industry 4.0 pilots.',
    },
  },
}

const FALLBACK_KPIS = {
  productivity: {
    before: 100,
    after: 122,
    unit: 'units/hr',
    lowerIsBetter: false,
    beforeNote: 'Manual operator steps and isolated machine checks slowed production cadence.',
    afterNote: 'Automated telemetry and deterministic control handshakes streamlined line operation.',
    rationale: 'Measured throughput and workflow improvement after deployment.',
  },
  quality: {
    before: 93.0,
    after: 99.2,
    unit: '% FPY',
    lowerIsBetter: false,
    beforeNote: 'Manual spot checks allowed occasional process drift to pass downstream.',
    afterNote: 'Automated inline validation flags defects and variance immediately.',
    rationale: 'Improved consistency and first-pass yield across production runs.',
  },
  cost: {
    before: 300000,
    after: 240000,
    unit: 'LKR / month',
    lowerIsBetter: true,
    beforeNote: 'Higher recurring scrap, rework, and manual troubleshooting expenses.',
    afterNote: 'Lower waste and faster fault diagnostics reduced monthly operating cost.',
    rationale: 'Estimated recurring operational savings in Sri Lankan Rupees (LKR).',
  },
}

function toNum(v) {
  if (v === '' || v === null || v === undefined) return null
  const cleaned = String(v).replace(/,/g, '').trim()
  if (!cleaned) return null
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : null
}

function formatNumber(n) {
  if (!Number.isFinite(n)) return ''
  return new Intl.NumberFormat('en-LK', {
    maximumFractionDigits: Math.abs(n) >= 100 ? 0 : 1,
  }).format(n)
}

export function formatLkrCompact(amount) {
  const abs = Math.abs(amount)
  const sign = amount < 0 ? '-' : ''
  if (abs >= 1_000_000) {
    const m = abs / 1_000_000
    return `${sign}LKR ${m >= 10 ? m.toFixed(1) : m.toFixed(2).replace(/\.?0+$/, '')}M`
  }
  if (abs >= 1_000) {
    const k = abs / 1_000
    return `${sign}LKR ${k >= 100 ? Math.round(k) : Number(k.toFixed(1))}K`
  }
  return `${sign}LKR ${Math.round(abs)}`
}

export function formatLkrFull(amount) {
  const abs = Math.abs(amount)
  const sign = amount < 0 ? '-' : ''
  return `${sign}LKR ${new Intl.NumberFormat('en-LK', { maximumFractionDigits: 0 }).format(Math.round(abs))}`
}

function formatPercent(pct) {
  const rounded = Math.abs(pct) >= 10 ? Number(pct.toFixed(1)) : Number(pct.toFixed(1))
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
  return `${pct >= 0 ? '+' : ''}${text}%`
}

export function computeKpiResult(key, raw = {}) {
  const before = toNum(raw.before)
  const after = toNum(raw.after)
  const unit = String(raw.unit || '').trim()
  const hasRange = before !== null && after !== null && before !== 0

  if (key === 'cost') {
    if (before !== null && after !== null) {
      const saved = before - after
      const pct = before > 0 ? (saved / before) * 100 : 0
      const periodSuffix = unit && !/^lkr$/i.test(unit) ? unit.replace(/^lkr\s*/i, '').trim() : ''
      return {
        hasComparison: true,
        beforeDisplay: `${formatLkrFull(before)}${periodSuffix ? ` ${periodSuffix}` : ''}`,
        afterDisplay: `${formatLkrFull(after)}${periodSuffix ? ` ${periodSuffix}` : ''}`,
        cardValue: formatLkrCompact(saved),
        heroValue: formatLkrFull(saved),
        subBadge: `${pct >= 0 ? `${Math.abs(pct).toFixed(1)}% cost saved` : `${Math.abs(pct).toFixed(1)}% increase`}${
          periodSuffix ? ` · ${periodSuffix.replace(/^\/\s*/, 'per ')}` : ''
        }`,
        deltaSummary:
          saved >= 0
            ? `Saved ${formatLkrFull(saved)} (${Math.abs(pct).toFixed(1)}% lower than before)`
            : `Changed by ${formatLkrFull(saved)}`,
      }
    }
    const fallbackVal = String(raw.value || '').trim()
    return {
      hasComparison: false,
      beforeDisplay: '',
      afterDisplay: '',
      cardValue: fallbackVal || 'LKR 0',
      heroValue: fallbackVal || 'LKR 0',
      subBadge: 'Cost Optimization',
      deltaSummary: '',
    }
  }

  // Productivity & Quality -> auto-calculate % improvement
  if (hasRange) {
    const inferLower =
      typeof raw.lowerIsBetter === 'boolean'
        ? raw.lowerIsBetter
        : /min|sec|hr|hour|day|defect|reject|scrap|error|downtime|stoppage/i.test(unit)
    const rawPct = inferLower ? ((before - after) / before) * 100 : ((after - before) / before) * 100
    const diff = after - before
    const pctText = formatPercent(rawPct)
    const suffix = unit ? ` ${unit}` : ''
    const deltaLabel = inferLower
      ? `${formatNumber(Math.abs(before - after))}${suffix} reduced`
      : `${diff >= 0 ? '+' : ''}${formatNumber(diff)}${suffix}`

    return {
      hasComparison: true,
      beforeDisplay: `${formatNumber(before)}${suffix}`,
      afterDisplay: `${formatNumber(after)}${suffix}`,
      cardValue: pctText,
      heroValue: pctText,
      subBadge: `${inferLower ? 'Faster / Reduced' : 'Improved'} · ${deltaLabel}`,
      deltaSummary: `Improved by ${pctText} (${formatNumber(before)} → ${formatNumber(after)}${suffix})`,
    }
  }

  const fallbackVal = String(raw.value || '').trim()
  return {
    hasComparison: false,
    beforeDisplay: '',
    afterDisplay: '',
    cardValue: fallbackVal,
    heroValue: fallbackVal,
    subBadge: 'Measured Impact',
    deltaSummary: '',
  }
}

export function getProjectKpis(project = {}) {
  const preset = PRESET_KPIS[project.id] || FALLBACK_KPIS
  const saved = project.kpis && typeof project.kpis === 'object' ? project.kpis : {}

  return KPI_META.map((meta) => {
    const custom = saved[meta.key] || {}
    const base = preset[meta.key] || FALLBACK_KPIS[meta.key]

    const hasCustomNumbers = toNum(custom.before) !== null && toNum(custom.after) !== null
    const merged = {
      before: hasCustomNumbers ? toNum(custom.before) : base.before,
      after: hasCustomNumbers ? toNum(custom.after) : base.after,
      unit: String(custom.unit || base.unit || meta.defaultUnit).trim(),
      lowerIsBetter:
        typeof custom.lowerIsBetter === 'boolean' ? custom.lowerIsBetter : base.lowerIsBetter,
      beforeNote: String(custom.beforeNote || base.beforeNote || '').trim(),
      afterNote: String(custom.afterNote || base.afterNote || '').trim(),
      rationale: String(custom.rationale || base.rationale || '').trim(),
      value: custom.value || '',
    }

    const computed = computeKpiResult(meta.key, merged)

    return {
      ...meta,
      ...merged,
      ...computed,
      value: computed.cardValue,
    }
  }).filter((k) => Boolean(k.value))
}
