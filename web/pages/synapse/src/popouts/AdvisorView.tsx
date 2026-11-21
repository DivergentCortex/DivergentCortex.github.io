import { useState } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import '../styles/popouts.css'
import { readAdvisor, readAuthorityDefaults } from './readers/advisorReader'

/** The Advisor pop-out body: the conversation, the advisor seat, the attention list and the authority switches. */
export function AdvisorView() {
  const advisor = readAdvisor()
  const [authority, setAuthority] = useState<Readonly<Record<string, boolean>>>(readAuthorityDefaults)
  return <div className="synapse-popouts__advisor">
    <div className="synapse-popouts__advisor-conversation">
      <span className="cortex-overview__subtitle">conversation · newest 100 of 1,321</span>
      {advisor.messages.map(message => <article className="cortex-message" data-tone={message.tone} key={`${message.sender}|${message.time}`}>
        <div className="cortex-message__select" />
        <div className="cortex-message__main">
          <div className="cortex-message__header">
            <span style={{ color: message.color }}>{message.sender}</span>
            <span className="cortex-badge cortex-tone--quiet">{message.kind}</span>
            {message.forYou && <span className="cortex-badge cortex-tone--sodium">for you</span>}
            {message.hasShot && <span className="cortex-badge cortex-tone--violet">1 screenshot</span>}
            <span className="cortex-message__header-end"><span>{message.time}</span></span>
          </div>
          <p className="cortex-message__body">{message.body}</p>
        </div>
      </article>)}
    </div>
    <div className="synapse-popouts__advisor-side">
      <div className="cortex-fact" data-tone="ok">
        <span className="cortex-fact__label">advisor seat</span>
        <span className="cortex-fact__value">online</span>
        <span className="cortex-fact__note"><span>anthropic/claude · active</span><span>reachable · post_to_thread</span><span>last seen 2026-11-16 17:54:09</span></span>
      </div>
      <section className="cortex-card">
        <div className="cortex-card__head"><h2 className="cortex-card__title">Attention</h2><div className="cortex-card__actions"><span className="cortex-badge cortex-tone--warning">example values</span></div></div>
        <div className="cortex-card__body synapse-popouts__card-body">
          <ol className="cortex-feed">
            {advisor.attention.map(item => <li className={`cortex-feed__item cortex-tone--${item.tone}`} key={`${item.meta}|${item.text}`}><div className="cortex-feed__meta">{item.meta}</div><div>{item.text}</div></li>)}
          </ol>
        </div>
      </section>
      <section className="cortex-card">
        <div className="cortex-card__head"><h2 className="cortex-card__title">Authority</h2><div className="cortex-card__actions"><span className="cortex-badge cortex-tone--warning">example values</span></div></div>
        <div className="cortex-card__body synapse-popouts__card-body">
          {advisor.authority.map(control => <label className="cortex-toggle-label" key={control.key}>
            <button type="button" role="switch" className="cortex-toggle" data-state={authority[control.key] ? 'checked' : 'unchecked'} aria-checked={authority[control.key] === true} aria-label={control.label} onClick={() => setAuthority(previous => ({ ...previous, [control.key]: !previous[control.key] }))}><span className="cortex-toggle__thumb" /></button>
            <span>{control.label}</span>
          </label>)}
        </div>
      </section>
      <div className="synapse-popouts__advisor-actions">
        <Button variant="quiet" size="small">Recent actions</Button>
        <Button variant="quiet" size="small">Handoffs</Button>
      </div>
    </div>
  </div>
}
