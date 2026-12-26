import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon'
import { getProjectKpis } from '../lib/projectKpis'

export default function ProjectKpis({ project, variant = 'card' }) {
  const kpis = getProjectKpis(project)
  const [activeKey, setActiveKey] = useState(null)

  const activeKpi = kpis.find((k) => k.key === activeKey) || null

  useEffect(() => {
    if (!activeKey) return
    function onKeyDown(e) {
      if (e.key === 'Escape') setActiveKey(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeKey])

  if (!kpis.length) return null

  return (
    <>
      <div
        className={`pf-kpi-row pf-kpi-row--${variant}`}
        role="group"
        aria-label={`${project?.title || 'Project'} impact KPIs`}
      >
        {kpis.map((kpi) => (
          <button
            key={kpi.key}
            type="button"
            className={`pf-kpi-pill pf-kpi-pill--${kpi.key}`}
            title={`Click to view ${kpi.fullLabel} Before → Now rationalization`}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setActiveKey(kpi.key)
            }}
          >
            <span className="pf-kpi-pill__top">
              <span className="pf-kpi-pill__ic">
                <Icon name={kpi.icon} className="ic" />
              </span>
              <strong className="pf-kpi-pill__val">{kpi.cardValue}</strong>
            </span>
            <span className="pf-kpi-pill__lbl">{kpi.shortLabel}</span>
          </button>
        ))}
      </div>

      {activeKpi && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="pf-kpi-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="pf-kpi-modal-title"
              onClick={() => setActiveKey(null)}
            >
              <div className="lg lg--sheet pf-kpi-modal" onClick={(e) => e.stopPropagation()}>
                <div className="pf-kpi-modal__head">
                  <div className="pf-kpi-modal__title-wrap">
                    <span className={`pf-kpi-modal__badge pf-kpi-pill--${activeKpi.key}`}>
                      <Icon name={activeKpi.icon} className="ic" />
                    </span>
                    <div>
                      <p className="pf-kicker pf-kpi-modal__project">{project?.title || 'Project Impact'}</p>
                      <h3 id="pf-kpi-modal-title" className="pf-kpi-modal__title">
                        {activeKpi.fullLabel}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="pf-kpi-modal__close"
                    aria-label="Close rationalization popup"
                    onClick={() => setActiveKey(null)}
                  >
                    <Icon name="x" className="ic" />
                  </button>
                </div>

                <div className={`pf-kpi-modal__hero pf-kpi-pill--${activeKpi.key}`}>
                  <div>
                    <span className="pf-kpi-modal__hero-kicker">
                      {activeKpi.key === 'cost' ? 'Auto-Calculated Cost Saved' : 'Auto-Calculated Improvement'}
                    </span>
                    <div className="pf-kpi-modal__num">{activeKpi.heroValue}</div>
                  </div>
                  <span className="pf-kpi-modal__tag">{activeKpi.subBadge}</span>
                </div>

                {activeKpi.hasComparison || activeKpi.beforeNote || activeKpi.afterNote ? (
                  <div className="pf-kpi-compare">
                    <div className="pf-kpi-compare__box pf-kpi-compare__box--before">
                      <span className="pf-kpi-compare__badge">Before</span>
                      {activeKpi.beforeDisplay ? (
                        <strong className="pf-kpi-compare__val">{activeKpi.beforeDisplay}</strong>
                      ) : null}
                      {activeKpi.beforeNote ? <p className="pf-kpi-compare__note">{activeKpi.beforeNote}</p> : null}
                    </div>

                    <span className="pf-kpi-compare__arrow" aria-hidden="true">
                      <Icon name="chevron-right" className="ic" />
                    </span>

                    <div className={`pf-kpi-compare__box pf-kpi-compare__box--after pf-kpi-pill--${activeKpi.key}`}>
                      <span className="pf-kpi-compare__badge">Now</span>
                      {activeKpi.afterDisplay ? (
                        <strong className="pf-kpi-compare__val">{activeKpi.afterDisplay}</strong>
                      ) : null}
                      {activeKpi.afterNote ? <p className="pf-kpi-compare__note">{activeKpi.afterNote}</p> : null}
                    </div>
                  </div>
                ) : null}

                {activeKpi.rationale ? (
                  <div className="pf-kpi-modal__body">
                    <p className="pf-kpi-modal__sub">Engineering Rationalization</p>
                    <p className="pf-kpi-modal__text">{activeKpi.rationale}</p>
                  </div>
                ) : null}

                <div className="pf-kpi-modal__tabs" role="tablist" aria-label="Switch KPI pillar">
                  {kpis.map((kpi) => (
                    <button
                      key={kpi.key}
                      type="button"
                      role="tab"
                      aria-selected={kpi.key === activeKpi.key}
                      className={`pf-kpi-modal__tab ${kpi.key === activeKpi.key ? 'is-active' : ''}`}
                      onClick={() => setActiveKey(kpi.key)}
                    >
                      <Icon name={kpi.icon} className="ic" />
                      <span>{kpi.shortLabel}</span>
                      <strong>{kpi.cardValue}</strong>
                    </button>
                  ))}
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
