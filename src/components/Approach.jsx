import { useRef, useState } from "react"
import { FaLightbulb, FaPencilRuler, FaCubes, FaVial, FaShieldAlt } from "react-icons/fa"
import "./Approach.css"

// Visuals: each one is a real example from a project's README, rules file or decision log.
const Flow = ({ items }) => (
  <ol className="ap-flow">
    {items.map(i => <li key={i}>{i}</li>)}
  </ol>
)

const Numbers = ({ items }) => (
  <dl className="ap-numbers">
    {items.map(([value, label]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
)

const Bar = ({ label, value, pct, mine }) => (
  <div className="ap-bar">
    <span className="ap-bar-label">{label}</span>
    <span className="ap-bar-track">
      <span className={`ap-bar-fill ${mine ? "mine" : ""}`} style={{ width: `${pct}%` }} />
    </span>
    <span className="ap-bar-value">{value}</span>
  </div>
)

const STEPS = [
  {
    id: "explore", label: "Explore", icon: FaLightbulb,
    title: "Brainstorm before code",
    text: "I look at the real data and weigh the options first. Here, that removed the need for a geocoding API.",
    visual: <Numbers items={[["8,151", "price rows"], ["4,275", "cities"], ["0", "geocoding calls"]]} />,
    from: "Fuel Route Optimizer",
  },
  {
    id: "plan", label: "Plan", icon: FaPencilRuler,
    title: "Give the AI agent clear rules",
    text: "I work with Claude Code and agentic IDEs. The design decisions stay mine, written down before it builds.",
    visual: (
      <ul className="ap-rules">
        <li>Simplest thing that works</li>
        <li>No new dependencies without asking</li>
        <li>Shown working, not just claimed</li>
      </ul>
    ),
    from: "Rules file, Proposal Assistant",
  },
  {
    id: "build", label: "Build", icon: FaCubes,
    title: "One module at a time",
    text: "Each module has one job, and it's tested before I start the next.",
    visual: <Flow items={["Slack + database", "Search", "Intake", "Writer", "Revisions", "Hardening"]} />,
    from: "Proposal Assistant",
  },
  {
    id: "test", label: "Test", icon: FaVial,
    title: "Question a good score",
    text: "90% looked great until I saw that random picks got 52%. So I rewrote the test.",
    visual: (
      <div className="ap-bars">
        <p>First test</p>
        <Bar label="My search" value="90%" pct={90} mine />
        <Bar label="Random" value="52%" pct={52} />
        <p>Rewritten test</p>
        <Bar label="My search" value="7 of 8" pct={87.5} mine />
        <Bar label="Random" value="31%" pct={31} />
      </div>
    ),
    from: "Proposal Assistant",
  },
  {
    id: "safeguard", label: "Safeguard", icon: FaShieldAlt,
    title: "Decide what happens when it fails",
    text: "AI gets things wrong, so there is always a next step, and the last one is a person.",
    visual: <Flow items={["AI answer is invalid", "One repair attempt", "Still invalid", "A person reviews it"]} />,
    from: "AI Lead Triage",
  },
]

export default function Approach() {
  const [active, setActive] = useState(0)
  const tabs = useRef([])

  const onKeyDown = e => {
    const last = STEPS.length - 1
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    setActive(next)
    tabs.current[next].focus()
  }

  return (
    <div className="ap">
      <div className="ap-tabs" role="tablist" aria-label="Steps from idea to working software" onKeyDown={onKeyDown}>
        {STEPS.map(({ id, label, icon: Icon }, i) => (
          <button
            key={id}
            ref={el => { tabs.current[i] = el }}
            type="button"
            role="tab"
            id={`ap-tab-${id}`}
            aria-selected={i === active}
            aria-controls={`ap-panel-${id}`}
            tabIndex={i === active ? 0 : -1}
            className="ap-tab"
            onClick={() => setActive(i)}
          >
            <span className="ap-icon"><Icon aria-hidden="true" /></span>
            {label}
          </button>
        ))}
      </div>

      {/* All panels share one grid cell, so the height never jumps between steps */}
      <div className="ap-panels">
        {STEPS.map((s, i) => (
          <div
            key={s.id}
            role="tabpanel"
            id={`ap-panel-${s.id}`}
            aria-labelledby={`ap-tab-${s.id}`}
            className={`ap-panel ${i === active ? "active" : ""}`}
          >
            <div>
              <h3>{s.title}</h3>
              <p className="ap-text">{s.text}</p>
              <p className="ap-from">{s.from}</p>
            </div>
            <div className="ap-visual">{s.visual}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
