import { useHelp } from '../help/HelpContext'

function HelpDrawer() {
  const {
    role,
    isOpen,
    setIsOpen,
    currentPageHelp,
    checklist,
    completedCount,
    toggleChecklistItem,
    startWalkthrough,
    resetChecklist,
  } = useHelp()

  return (
    <>
      <button className="help-fab" onClick={() => setIsOpen(true)} aria-label="Open help center">
        ?
      </button>
      {isOpen && <button className="help-overlay" onClick={() => setIsOpen(false)} aria-label="Close help center overlay" />}
      <aside className={`help-drawer ${isOpen ? 'open' : ''}`} aria-hidden={!isOpen}>
        <div className="help-drawer-header">
          <div>
            <span className="label">Help Center</span>
            <h2>{currentPageHelp.title}</h2>
            <p className="muted no-margin">Role: {role}</p>
          </div>
          <button className="ghost-btn compact" onClick={() => setIsOpen(false)}>Close</button>
        </div>

        <section className="help-panel-card">
          <h3>How this page works</h3>
          <p className="muted">{currentPageHelp.summary}</p>
        </section>

        <section className="help-panel-card">
          <div className="section-title-row">
            <h3>Quick actions</h3>
            <button className="ghost-btn compact" onClick={startWalkthrough}>Start walkthrough</button>
          </div>
          <ul className="bullet-list tight-list">
            {currentPageHelp.quickActions.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>

        <section className="help-panel-card">
          <h3>Best-practice tips</h3>
          <ul className="bullet-list tight-list">
            {currentPageHelp.tips.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>

        <section className="help-panel-card">
          <div className="section-title-row">
            <h3>Training checklist</h3>
            <span className="muted">{completedCount}/{checklist.length} done</span>
          </div>
          <div className="help-checklist">
            {checklist.map((item) => (
              <label key={item.id} className={`help-checklist-item ${item.done ? 'done' : ''}`}>
                <input type="checkbox" checked={item.done} onChange={() => toggleChecklistItem(item.id)} />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
          <button className="ghost-btn compact top-space-sm" onClick={resetChecklist}>Reset checklist</button>
        </section>
      </aside>
    </>
  )
}

function WalkthroughOverlay() {
  const {
    walkthroughStep,
    walkthroughIndex,
    walkthroughCount,
    nextStep,
    previousStep,
    stopWalkthrough,
    highlightRect,
  } = useHelp()

  if (!walkthroughStep) return null

  const stepNumber = walkthroughIndex + 1

  return (
    <div className="tour-layer" role="dialog" aria-modal="true" aria-label="Guided walkthrough">
      <div className="tour-scrim" onClick={stopWalkthrough} />
      {highlightRect && (
        <div
          className="tour-highlight"
          style={{
            top: `${highlightRect.top - 10}px`,
            left: `${highlightRect.left - 10}px`,
            width: `${highlightRect.width + 20}px`,
            height: `${highlightRect.height + 20}px`,
          }}
        />
      )}
      <div className="tour-card">
        <span className="label">Guided walkthrough</span>
        <h3>{walkthroughStep.title}</h3>
        <p className="muted">{walkthroughStep.description}</p>
        <div className="tour-progress">Step {stepNumber} of {walkthroughCount}</div>
        <div className="tour-actions">
          <button className="ghost-btn compact" onClick={previousStep} disabled={walkthroughIndex <= 0}>Back</button>
          <button className="ghost-btn compact" onClick={stopWalkthrough}>Exit</button>
          <button className="primary-btn compact-primary" onClick={nextStep}>{stepNumber === walkthroughCount ? 'Finish' : 'Next step'}</button>
        </div>
      </div>
    </div>
  )
}

export default function HelpSystem() {
  return (
    <>
      <HelpDrawer />
      <WalkthroughOverlay />
    </>
  )
}
