interface ComposerProject { project_path: string; display_name: string | null }
export function ThreadComposer({ projects, openFleet }: { projects: readonly ComposerProject[]; openFleet: () => void }) {
  return <div className="synapse-composer">
    <div className="synapse-composer__controls">
      <label className="cortex-field-label" htmlFor="thread-project">post to</label>
      <select id="thread-project" className="cortex-select" data-compact="true" defaultValue="">
        <option value="">Select project</option>
        {projects.map(project => <option key={project.project_path} value={project.project_path}>{project.display_name ?? project.project_path}</option>)}
      </select>
      <label className="cortex-field-label" htmlFor="thread-kind">thread as</label>
      <select id="thread-kind" className="cortex-select" data-compact="true" defaultValue="steering">
        <option value="steering">steering</option><option value="proposal">proposal</option><option value="decision">decision</option><option value="critique">critique</option><option value="question">question</option>
      </select>
      <label className="cortex-field-label" htmlFor="thread-topic">topic</label>
      <input id="thread-topic" className="cortex-input" data-compact="true" placeholder="name the new topic" />
      <span className="synapse-handoff__spacer" />
      <button type="button" className="cortex-button" data-variant="quiet" data-size="small" onClick={openFleet}><span className="cortex-button__face">Agent commands</span></button>
    </div>
    <div className="synapse-composer__entry">
      <span className="cortex-composer" data-compact="true"><textarea className="cortex-textarea" rows={2} aria-label="Message" placeholder="Post to the thread" /></span>
      <button type="button" className="cortex-button" data-variant="primary" disabled title="Posting is not connected"><span className="cortex-button__face">Post</span></button>
    </div>
  </div>
}
