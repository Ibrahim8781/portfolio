"use client"
import { useState, useEffect } from "react"
import { FaGithub, FaLinkedin, FaEnvelope, FaMapMarkerAlt } from "react-icons/fa"
import MorphStrip from "./MorphStrip"
import "./Portfolio.css"

// ─── Domain color system ────────────────────────────────────────────
const DOMAIN = {
  "AI & LLMs": { color: "#B45309", bg: "rgba(180,83,9,0.08)", border: "#D97706" },
  "Backend": { color: "#0F766E", bg: "rgba(15,118,110,0.08)", border: "#0D9488" },
  "ML Research": { color: "#7C3AED", bg: "rgba(124,58,237,0.08)", border: "#7C3AED" },
  "Full Stack": { color: "#0F766E", bg: "rgba(15,118,110,0.08)", border: "#0D9488" },
}

// ─── How I work ─────────────────────────────────────────────────────
// Every example here comes from a project's README, design doc or decision log.
const APPROACH = [
  {
    title: "Look at the data before designing",
    text: "The fuel price file had 8,151 rows, 597 station IDs listed more than once and no coordinates. It also covered only 4,275 cities. So I matched stations to cities offline and needed no geocoding API at all.",
    from: "Fuel Route Optimizer",
  },
  {
    title: "Let the model write, let code enforce",
    text: "An LLM can misquote a client. So code checks that every extracted quote really appears in the call, marks the fact \"unverified\" if it doesn't, and copies the sections nobody asked to change.",
    from: "Proposal Assistant",
  },
  {
    title: "Distrust a good score",
    text: "My first retrieval check said 90%. Then I worked out that picking at random would score 52% on the same test. I rewrote the check to report both: 7 of 8 correct, against about 31% at random.",
    from: "Proposal Assistant",
  },
  {
    title: "Plan for the step that fails",
    text: "Leads are saved before the Slack alert goes out, so a failed alert can't lose one. If the model's answer is still invalid after one repair, the lead goes to a person.",
    from: "AI Lead Triage",
  },
  {
    title: "Write down what isn't finished",
    text: "Each recent project lists its trade-offs and known gaps. You'll find the main one on each card below, so you don't have to discover it yourself.",
    from: "All three recent projects",
  },
]

// ─── Working with AI agents ─────────────────────────────────────────
const AGENT_STEPS = [
  { title: "Brainstorm first", text: "I talk through the problem, the options and the trade-offs before any code is written." },
  { title: "Write the rules down", text: "A short spec and a rules file: the architecture, which libraries are allowed, and what \"done\" means. The agent can't change the design without asking me." },
  { title: "Build one module at a time", text: "Each module has one job and gets finished and tested before the next. Proposal Assistant went Slack and database, retrieval, Intake, Research and Writer, revisions, then hardening." },
  { title: "Ask for proof", text: "Tests pass, lint is clean, and the change is shown working, not just claimed. Then I run code and security reviews and fix what they find." },
  { title: "Own every line", text: "The agent speeds up the typing. The decisions are mine, and I should be able to explain any part of the code." },
]

// ─── Projects ───────────────────────────────────────────────────────
const PROJECTS = [
  {
    id: 12, domain: "AI & LLMs", year: "Dec 2026",
    title: "Proposal Assistant: Multi-Agent Slack Bot",
    tagline: "Upload a client call transcript in Slack and get back a tailored DOCX proposal, based on past proposals. Built as a take-home assessment.",
    bullets: [
      "Four agents with one job each (Router, Intake, Research, Writer), coordinated with LangGraph; Research picks its own searches through tool calling, capped at 5",
      "Handles duplicate Slack events, queues requests per channel, undoes partial data when a request fails, and falls back from Groq to Gemini",
      "Transcript search is tied to one session, so one client's call can't reach another client's proposal",
    ],
    notes: [
      { label: "Key decision", text: "The proposal is stored as data, not as a file. That is what lets a user change one section while code copies the rest untouched." },
      { label: "Known gap", text: "No agent fact-checks the final draft yet, so a person has to review and approve every proposal." },
    ],
    metric: "229 automated tests",
    tags: ["LangGraph", "PostgreSQL", "pgvector", "Groq", "Gemini", "Slack API", "Python"],
    github: "#", privateCode: true,
  },
  {
    id: 13, domain: "Backend", year: "Nov 2026",
    title: "Fuel Route Optimizer",
    tagline: "Django REST API that plans a US truck trip and finds the cheapest places to refuel on a 500-mile tank. Built as a take-home assessment.",
    image: { src: "fuel-route-optimizer.jpg", alt: "Map of a New York to Los Angeles route with 7 numbered fuel stops and a total fuel cost of $862.15", w: 1280, h: 662 },
    bullets: [
      "Dynamic programming over fuel levels; the results match exact LP and MILP solvers on 60 random routes",
      "One routing API call per new trip and none for repeats; about 25 ms of its own compute coast to coast",
      "KD-tree search finds stations within 5 miles of the road, from 6,626 US stations held in memory",
    ],
    notes: [
      { label: "Key decision", text: "The cheapest plan from New York to LA makes 16 stops, some to save under a cent a gallon. I gave each stop a $10 cost, and the plan drops to 7 stops for 1% more fuel cost." },
      { label: "Known gap", text: "Stations are placed at their city's centre, not the exact highway exit. A 15-mile fuel reserve covers the difference." },
    ],
    metric: "131 automated tests",
    tags: ["Django", "Django REST Framework", "NumPy", "SciPy", "Redis", "Leaflet", "Python"],
    github: "https://github.com/Ibrahim8781/fuel-route-optimizer",
  },
  {
    id: 14, domain: "AI & LLMs", year: "Dec 2026",
    title: "AI Lead Triage (n8n)",
    tagline: "Webhook workflow that scores a sales lead with an LLM and routes it as hot, nurture, spam or needs review. A demo project that runs on fake data.",
    image: { src: "n8n-slack-alert.png", alt: "Slack alert for a hot lead showing a score of 10 out of 10, high urgency and a one-line summary", w: 1100, h: 146 },
    bullets: [
      "Checks the model's JSON against a schema and the business rules, and sends it back once for repair if it fails",
      "Treats the lead's message as untrusted text; suspected prompt injection goes to a person",
      "Secret-header authentication, plus a separate error workflow that logs failures and alerts Slack",
    ],
    notes: [
      { label: "Key decision", text: "Replies are drafted, never auto-sent. A person decides what a customer receives." },
      { label: "What testing changed", text: "The first scoring rubric rated an obviously hot lead 5 out of 10. A test caught it, and I replaced the rubric with explicit points per signal." },
      { label: "Known gap", text: "If the LLM call itself fails, the error is logged but the lead isn't saved." },
    ],
    metric: "7/7 scripted checks",
    tags: ["n8n", "Groq", "JSON Schema", "Slack", "Docker"],
    github: "https://github.com/Ibrahim8781/n8n-ai-lead-triage",
  },
  {
    id: 2, domain: "Backend", year: "2025-26",
    title: "SEOmation: AI SEO Content Platform",
    tagline: "Final-year project, team of 3. I built the backend and the AI service.",
    bullets: [
      "Express/Prisma REST API with JWT access and refresh tokens, rate limiting, and OAuth publishing to WordPress, LinkedIn and Instagram; platform tokens are encrypted with AES-256-GCM",
      "Scheduler keeps jobs in PostgreSQL, retries with exponential backoff and replays recently missed jobs after a restart",
      "FastAPI AI service: web search and scraping plus per-user RAG over Qdrant, Gemini with Groq fallback, and a repair pass for responses that fail validation",
    ],
    metric: "Publishes to 3 platforms",
    tags: ["Express.js", "FastAPI", "PostgreSQL", "Prisma", "Gemini", "Groq", "Qdrant", "React"],
    github: "https://github.com/Ibrahim8781/SEOmation",
  },
  {
    id: 1, domain: "AI & LLMs", year: "2025",
    title: "Multi-Agent AI Orchestration System",
    tagline: "The supervisor in front of 13 agent services built by other teams. Built in a team of 3.",
    bullets: [
      "One Gemini call handles intent, parameters and clarifying questions, instead of several routing steps",
      "Agents are listed in a JSON registry and health-checked before any request is routed to them",
      "Short-term session memory in the supervisor",
    ],
    metric: "13 agents orchestrated",
    tags: ["Gemini API", "FastAPI", "Python"],
    github: "https://github.com/Ibrahim8781/Multi-Agent-System-BSE-7A",
  },
  {
    id: 3, domain: "ML Research", year: "2025",
    title: "Detecting AI-Generated vs. Human-Written Text",
    tagline: "Logistic regression baseline, BERT (110M) and RoBERTa (125M) classifiers on the HC3 + Kaggle AI vs. Human corpus.",
    bullets: [
      "99.34% (BERT) and 99.91% (RoBERTa) validation accuracy, yet close to random chance on text from outside the dataset",
      "Traced the gap to overfitting on dataset artifacts, and made that failure the main finding of the paper",
    ],
    metric: "Near-perfect score, failed in the wild",
    tags: ["BERT", "RoBERTa", "Hugging Face", "NLP", "Python"],
    github: "#",
  },
  {
    id: 4, domain: "AI & LLMs", year: "2025",
    title: "RAG-based FYP Handbook Assistant",
    tagline: "Natural-language Q&A over the FAST-NUCES FYP Handbook with page citations. Built in a team of 2.",
    bullets: [
      "Sentence-BERT embeddings with FAISS top-K retrieval ground the answers, generated through Groq and cited by page number",
      "Embedding cache, global and per-user rate limits, and retries with exponential backoff",
    ],
    metric: "Answers cite the page",
    tags: ["Python", "Sentence-BERT", "FAISS", "Groq", "Streamlit"],
    github: "https://github.com/Ibrahim8781/RAG-FYP-Handbook-Assistant",
  },
  {
    id: 5, domain: "Full Stack", year: "2025",
    title: "Collaborative Recipe & Meal Planner",
    tagline: "Express.js/MongoDB meal platform with JWT auth, real-time commenting, and ratings.",
    bullets: [
      "Recipe browsing and automated meal-plan generation in a React single-page app",
      "Containerised with Docker and shipped through a CI/CD pipeline",
    ],
    metric: "Docker + CI/CD",
    tags: ["React", "Node.js", "Express.js", "MongoDB", "Docker"],
    github: "https://github.com/im-sami/SCD-Project-Recipe",
  },
  {
    id: 6, domain: "ML Research", year: "2025",
    title: "Sign Language Digit Recognition (CNN)",
    tagline: "Deep CNN classifying 10 ASL digit gesture classes on 64x64 images.",
    bullets: [
      "Extensive hyperparameter tuning: batch size, learning rate, dropout, L1/L2 regularisation, early stopping",
      "Evaluated with confusion matrix, precision-recall curves, and AUC-ROC visualisations of training dynamics",
    ],
    metric: "10-class gesture recognition",
    tags: ["CNN", "Python", "Deep Learning"],
    github: "#",
  },
  {
    id: 7, domain: "Backend", year: "2025",
    title: "Image Moderation App",
    tagline: "Role-based FastAPI/MongoDB service that flags unsafe images with AWS Rekognition and confidence scores.",
    bullets: [
      "Admin and user JWT roles: admins issue and revoke tokens, users moderate images; tokens stored in MongoDB so expired ones are rejected",
      "Per-token usage logging, admin and user web consoles, and one-command Docker Compose deployment",
    ],
    metric: "Role-based JWT access",
    tags: ["FastAPI", "MongoDB", "AWS Rekognition", "Docker", "Python"],
    github: "https://github.com/Ibrahim8781/Image-Moderation-App",
  },
  {
    id: 8, domain: "AI & LLMs", year: "2025",
    title: "University Timetable Scheduler",
    tagline: "CSP + Genetic Algorithm system scheduling 1,500+ students across 120+ courses.",
    bullets: [
      "Constraint solver using MRV heuristics and backtracking",
      "Genetic algorithm with crossover and mutation, compared against the constraint-only baseline",
    ],
    metric: "1,500+ students, 120+ courses",
    tags: ["Python", "CSP", "Genetic Algorithms", "NumPy"],
    github: "https://github.com/Ibrahim8781/University-TimeTable-Scheduler",
  },
  {
    id: 9, domain: "Backend", year: "2024",
    title: "Movie Recommending System",
    tagline: "Collaborative filtering engine with Express.js/MongoDB backend and JWT auth.",
    bullets: [
      "REST API for movies, reviews, ratings and personal watchlists",
    ],
    metric: "REST API",
    tags: ["Express.js", "MongoDB", "Node.js", "JWT"],
    github: "https://github.com/Ibrahim8781/Movie-Recommendation-Backend",
  },
  {
    id: 10, domain: "ML Research", year: "2025",
    title: "Next-Word Prediction (LSTM)",
    tagline: "Word-level LSTM trained on Shakespeare's plays for next-word prediction.",
    bullets: [
      "Hyperparameter impact analysis on fluency and model convergence using training/validation curves",
      "Real-time interactive interface for dynamic word suggestions with coherent linguistic flow",
    ],
    metric: "Shakespearean corpus",
    tags: ["LSTM", "NLP", "Python"],
    github: "#",
  },
  {
    id: 11, domain: "AI & LLMs", year: "2024",
    title: "Rate-My-Professor RAG",
    tagline: "Custom RAG pipeline without external LLM, local vector similarity engine only.",
    bullets: [
      "Semantic search over professor reviews with subject-aware filtering",
      "Ranking combines semantic similarity, professor rating and review count, served through a Flask API",
    ],
    metric: "Runs without an LLM",
    tags: ["Python", "Next.js", "RAG", "Sentence Transformers", "Flask"],
    github: "https://github.com/Ibrahim8781/Rate-My-Professor-RAG",
  },
]

// ─── Experiences ────────────────────────────────────────────────────
const EXPERIENCES = [
  {
    id: 1,
    company: "Research Lab",
    role: "Full-Stack Python Intern",
    period: "Jun - Aug 2026",
    location: "Remote",
    domain: "Backend",
    summary: "Built EcoTrack: a desktop app that samples per-process CPU, RAM and GPU usage every 5 seconds and estimates its CO₂ emissions using IEA grid factors for 11 regions.",
    bullets: [
      "Built the telemetry pipeline: psutil and NVIDIA NVML sampling, system-level network tracking, and SQLite time-series storage with 30-day retention",
      "Built a PyQt6 dashboard with live charts, hourly to monthly analytics, RAM alerts with one-click process kill, and PDF/CSV export; shipped a packaged Windows build via PyInstaller",
    ],
    tech: ["Python", "PyQt6", "SQLite", "psutil", "NVML", "PyInstaller"],
  },
  {
    id: 2,
    company: "Systems Limited",
    role: "Software Engineering Intern",
    period: "Jun - Aug 2025",
    location: "Islamabad, Pakistan",
    domain: "Backend",
    summary: "Built SPECmate on my own, reviewed by the software engineering team: an LLM tool that turns requirements documents into test cases, use cases and functional modules.",
    bullets: [
      "Generates the artifacts with Llama 3 70B through Groq",
      "Added a multi-layer validation engine (AI semantic checks, schema integrity, data normalisation) on Express.js, SQLite and React",
    ],
    tech: ["Express.js", "Node.js", "React", "SQLite", "Llama 3 70B", "Groq"],
  },
]

// ─── Skills ─────────────────────────────────────────────────────────
const SKILLS = [
  { group: "AI & LLMs", domain: "AI & LLMs", items: ["LangGraph", "RAG Pipelines", "Tool Calling", "Structured Output", "Multi-Agent Systems", "Gemini API", "Groq", "pgvector", "Qdrant", "FAISS", "n8n", "Claude Code", "Hugging Face"] },
  { group: "ML & DL", domain: "ML Research", items: ["PyTorch", "BERT", "RoBERTa", "CNN", "LSTM", "Scikit-learn", "Sentence Transformers", "NumPy"] },
  { group: "Backend", domain: "Backend", items: ["FastAPI", "Django", "Flask", "Node.js", "Express.js", "Prisma", "PostgreSQL", "MongoDB", "SQLite", "REST APIs", "JWT", "OAuth 2.0", "Slack API", "Docker"] },
  { group: "Frontend", domain: "Full Stack", items: ["React", "Next.js", "JavaScript", "TypeScript", "CSS3", "PyQt6", "Streamlit"] },
]

// ─── Certifications ─────────────────────────────────────────────────
const CERTS = [
  { title: "McKinsey Forward Program", issuer: "McKinsey & Company", date: "Jun 2026", link: "https://www.credly.com/badges/208bf6b8-d538-4fe9-9b5d-69cddfdcba01" },
  { title: "AWS Academy: Cloud Foundations", issuer: "Amazon Web Services", date: "Jun 2026", link: "https://www.credly.com/badges/cfd7d8cc-e06d-470c-933e-0236b5fe66a1/public_url" },
  { title: "AWS Academy: Cloud Web App Builder", issuer: "Amazon Web Services", date: "May 2026", link: "https://www.credly.com/badges/8b610ee6-d870-4a38-9b63-7a654d16996c/public_url" },
  { title: "AWS Cloud Quest: Cloud Practitioner", issuer: "Amazon Web Services", date: "Apr 2026", link: "https://www.credly.com/badges/63403b54-c5ed-42e9-8b85-fb9607c48ec2/public_url" },
  { title: "Intro to Generative AI for Software Dev", issuer: "DeepLearning.AI", date: "Mar 2025", link: "https://coursera.org/share/3b744adc5fe0d6b8c7a502783de0884a" },
]

// ─── Section nav config ─────────────────────────────────────────────
const SECTIONS = [
  { id: "approach", label: "How I work" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "certifications", label: "Certs" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
]

const INITIAL_PROJECTS = 5

// ─── Component ──────────────────────────────────────────────────────
export default function Portfolio() {
  const [domainFilter, setFilter] = useState("All")
  const [showAll, setShowAll] = useState(false)
  const [activeSection, setActive] = useState("approach")

  // Scroll spy
  useEffect(() => {
    const observers = SECTIONS.map(({ id }) => {
      const el = document.getElementById(id)
      if (!el) return null
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActive(id) },
        { rootMargin: "-56px 0px -50% 0px", threshold: 0 }
      )
      obs.observe(el)
      return obs
    })
    return () => observers.forEach(o => o?.disconnect())
  }, [])

  const FILTERS = ["All", "AI & LLMs", "Backend", "ML Research", "Full Stack"]
  const filtered = domainFilter === "All" ? PROJECTS : PROJECTS.filter(p => p.domain === domainFilter)
  const visible = showAll ? filtered : filtered.slice(0, INITIAL_PROJECTS)

  return (
    <div className="pf-wrap">

      {/* ── LEFT SIDEBAR ── */}
      <aside className="pf-sidebar">
        <div className="pf-sidebar-inner">

          <div className="pf-photo-wrap">
            <img
              src={`${process.env.PUBLIC_URL}/images/ibrahim-pfp.jpeg`}
              alt="Ibrahim Ahmad Siddiqi"
              className="pf-photo"
            />
          </div>

          <h1 className="pf-name">Ibrahim<br />Ahmad<br />Siddiqi</h1>

          <p className="pf-tagline">
            AI systems · LLM orchestration · Backend engineering
          </p>

          <div className="pf-domain-pills">
            <span className="pf-pill pf-pill-ai">AI Engineer</span>
            <span className="pf-pill pf-pill-be">Backend Engineer</span>
          </div>

          <p className="pf-bio">
            Software Engineering graduate from FAST-NUCES with two
            internships. I build backends and the LLM features inside
            them, and I plan for the parts that fail. Open to backend
            and AI roles.
          </p>

          <div className="pf-sidebar-links">
            <a href="mailto:ibrahimsiddiqi12@gmail.com" className="pf-link">
              <FaEnvelope /> ibrahimsiddiqi12@gmail.com
            </a>
            <a href="https://github.com/Ibrahim8781" target="_blank" rel="noopener noreferrer" className="pf-link">
              <FaGithub /> github.com/Ibrahim8781
            </a>
            <a href="https://www.linkedin.com/in/ibrahim8781/" target="_blank" rel="noopener noreferrer" className="pf-link">
              <FaLinkedin /> LinkedIn
            </a>
            <span className="pf-link pf-link-loc">
              <FaMapMarkerAlt /> Islamabad, Pakistan
            </span>
          </div>

          <a
            href={`${process.env.PUBLIC_URL}/resume/Ibrahim_Ahmad_Siddiqi_Resume.pdf`}
            className="pf-resume-btn"
            download
          >
            Download Resume
          </a>

          <div className="pf-legend">
            {[
              { key: "AI & LLMs", label: "AI & LLMs" },
              { key: "Backend", label: "Backend / Full Stack" },
              { key: "ML Research", label: "ML Research" },
            ].map(({ key, label }) => (
              <div key={key} className="pf-legend-row">
                <span className="pf-legend-dot" style={{ background: DOMAIN[key].color }} />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* ── RIGHT CONTENT ── */}
      <main className="pf-main">

        {/* ── HOW I WORK (first) ── */}
        <section className="pf-section" id="approach">
          <div className="pf-section-head">
            <h2 className="pf-section-title">How I work</h2>
          </div>
          <p className="pf-approach-intro">
            I'd rather show you how I think than list tools. These are habits
            from my recent projects, each with a real example.
          </p>
          <ul className="pf-approach-list">
            {APPROACH.map(a => (
              <li key={a.title} className="pf-approach-item">
                <h3 className="pf-approach-title">{a.title}</h3>
                <div>
                  <p className="pf-approach-text">{a.text}</p>
                  <p className="pf-approach-from">{a.from}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="pf-agent">
            <h3 className="pf-agent-title">How I build with Claude Code and agentic IDEs</h3>
            <ol className="pf-agent-steps">
              {AGENT_STEPS.map(s => (
                <li key={s.title}>
                  <strong>{s.title}.</strong> {s.text}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className="pf-divider" />

        {/* ── EXPERIENCE ── */}
        <section className="pf-section" id="experience">
          <div className="pf-section-head">
            <h2 className="pf-section-title">Experience</h2>
          </div>

          <div className="pf-exp-list">
            {EXPERIENCES.map(exp => {
              const d = DOMAIN[exp.domain] || DOMAIN["Backend"]
              return (
                <article key={exp.id} className="pf-exp-entry">
                  <div className="pf-exp-left">
                    <div className="pf-exp-indicator" style={{ background: d.color }} />
                  </div>
                  <div className="pf-exp-right">
                    <div className="pf-exp-meta">
                      <span className="pf-exp-period">{exp.period}</span>
                      <span className="pf-exp-location">{exp.location}</span>
                    </div>
                    <h3 className="pf-exp-company">{exp.company}</h3>
                    <h4 className="pf-exp-role">{exp.role}</h4>
                    <p className="pf-exp-summary">{exp.summary}</p>
                    <ul className="pf-exp-bullets">
                      {exp.bullets.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>
                    <div className="pf-exp-tech">
                      {exp.tech.map(t => <span key={t} className="pf-tag">{t}</span>)}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <div className="pf-divider" />

        {/* ── PROJECTS ── */}
        <section className="pf-section" id="projects">
          <div className="pf-section-head">
            <h2 className="pf-section-title">Projects</h2>
            <span className="pf-section-count">{filtered.length} projects</span>
          </div>

          <div className="pf-filters">
            {FILTERS.map(f => (
              <button
                key={f}
                className={`pf-filter-btn ${domainFilter === f ? "active" : ""}`}
                style={domainFilter === f && f !== "All" ? {
                  background: DOMAIN[f]?.bg,
                  color: DOMAIN[f]?.color,
                  borderColor: DOMAIN[f]?.border,
                } : {}}
                onClick={() => { setFilter(f); setShowAll(false) }}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="pf-projects-list">
            {visible.map(p => {
              const d = DOMAIN[p.domain] || DOMAIN["Backend"]
              return (
                <article
                  key={p.id}
                  className="pf-project-card"
                  style={{ "--domain-color": d.color, "--domain-border": d.border }}
                >
                  <div className="pf-project-domain-bar" style={{ background: d.color }} />
                  <div className="pf-project-body">
                    <div className="pf-project-header">
                      <div className="pf-project-meta">
                        <span className="pf-domain-badge" style={{ color: d.color, background: d.bg, borderColor: d.border }}>
                          {p.domain}
                        </span>
                        <span className="pf-project-year">{p.year}</span>
                      </div>
                      <span className="pf-project-metric">{p.metric}</span>
                    </div>

                    <h3 className="pf-project-title">{p.title}</h3>
                    <p className="pf-project-tagline">{p.tagline}</p>

                    {p.image && (
                      <img
                        src={`${process.env.PUBLIC_URL}/images/${p.image.src}`}
                        alt={p.image.alt}
                        width={p.image.w}
                        height={p.image.h}
                        loading="lazy"
                        className="pf-project-img"
                      />
                    )}

                    <ul className="pf-proj-bullets">
                      {p.bullets.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>

                    {p.notes && (
                      <dl className="pf-project-notes">
                        {p.notes.map(n => (
                          <div key={n.label} className="pf-project-note">
                            <dt>{n.label}</dt>
                            <dd>{n.text}</dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    <div className="pf-project-tags">
                      {p.tags.map(t => <span key={t} className="pf-tag">{t}</span>)}
                    </div>

                    {p.privateCode && (
                      <p className="pf-project-private">Private code. Happy to walk you through it on a call.</p>
                    )}

                    {((p.github && p.github !== "#") || p.demo) && (
                      <div className="pf-project-actions">
                        {p.github && p.github !== "#" && (
                          <a href={p.github} target="_blank" rel="noopener noreferrer" className="pf-gh-link">
                            GitHub →
                          </a>
                        )}
                        {p.demo && (
                          <a href={p.demo} target="_blank" rel="noopener noreferrer" className="pf-gh-link">
                            Live demo →
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>

          {filtered.length > INITIAL_PROJECTS && (
            <button className="pf-load-more" onClick={() => setShowAll(s => !s)}>
              {showAll ? "Show fewer" : `Show all ${filtered.length} projects`}
            </button>
          )}
        </section>

        <div className="pf-divider" />

        {/* ── SKILLS ── */}
        <section className="pf-section" id="skills">
          <div className="pf-section-head">
            <h2 className="pf-section-title">Skills</h2>
          </div>
          <div className="pf-skills-grid">
            {SKILLS.map(g => {
              const d = DOMAIN[g.domain] || DOMAIN["Backend"]
              return (
                <div key={g.group} className="pf-skill-group">
                  <h4 className="pf-skill-group-name" style={{ color: d.color }}>{g.group}</h4>
                  <div className="pf-skill-badges">
                    {g.items.map(s => <span key={s} className="pf-tag">{s}</span>)}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <div className="pf-divider" />

        {/* ── CERTIFICATIONS ── */}
        <section className="pf-section" id="certifications">
          <div className="pf-section-head">
            <h2 className="pf-section-title">Certifications</h2>
          </div>
          <div className="pf-cert-list">
            {CERTS.map((c, i) => (
              <a key={i} href={c.link} target="_blank" rel="noopener noreferrer" className="pf-cert-row">
                <div className="pf-cert-info">
                  <span className="pf-cert-title">{c.title}</span>
                  <span className="pf-cert-meta">{c.issuer} · {c.date}</span>
                </div>
                <span className="pf-cert-arrow">↗</span>
              </a>
            ))}
          </div>
        </section>

        <div className="pf-divider" />

        {/* ── EDUCATION ── */}
        <section className="pf-section" id="education">
          <div className="pf-section-head">
            <h2 className="pf-section-title">Education</h2>
          </div>
          <div className="pf-edu-entry">
            <div className="pf-edu-head">
              <div>
                <h3 className="pf-edu-uni">FAST-NUCES, Islamabad</h3>
                <h4 className="pf-edu-degree">BS Software Engineering</h4>
              </div>
              <span className="pf-edu-meta">2022 - Jun 2026</span>
            </div>
            <div className="pf-exp-tech" style={{ marginTop: "14px" }}>
              {["Generative AI", "Applied AI", "Databases", "Object-Oriented Programming", "Software Design & Architecture", "Data Structures & Algorithms", "Cloud Computing", "Web Engineering", "DevOps"].map(c => (
                <span key={c} className="pf-tag">{c}</span>
              ))}
            </div>
          </div>
          <div className="pf-involvement">
            <h4 className="pf-involvement-title">Campus Involvement</h4>
            <div className="pf-involvement-list">
              {[
                { role: "Technical Workshop Team", org: "Google Developer Student Club", date: "Sep 2024 - Apr 2025" },
                { role: "Graphics Team Head", org: "FAST Software Engineering Society", date: "Aug 2023 - Mar 2024" },
                { role: "Management Officer", org: "NASCON 2024", date: "Mar 2024" },
              ].map(i => (
                <div key={i.role} className="pf-involvement-item">
                  <strong>{i.role}</strong>
                  <span className="pf-involvement-org">{i.org}</span>
                  <span className="pf-involvement-date">{i.date}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="pf-divider" />

        {/* ── CONTACT ── */}
        <section className="pf-section" id="contact">
          <div className="pf-section-head">
            <h2 className="pf-section-title">Contact</h2>
          </div>
          <p className="pf-contact-sub">
            Open to backend and AI engineering roles. Remote or on-site, day or night
            shift: I'm flexible. Freelance projects and research collaborations are welcome too.
          </p>
          <div className="pf-contact-links">
            <a href="mailto:ibrahimsiddiqi12@gmail.com" className="pf-contact-link">
              <FaEnvelope /> ibrahimsiddiqi12@gmail.com
            </a>
            <a href="https://www.linkedin.com/in/ibrahim8781/" target="_blank" rel="noopener noreferrer" className="pf-contact-link">
              <FaLinkedin /> LinkedIn Profile
            </a>
            <a href="https://github.com/Ibrahim8781" target="_blank" rel="noopener noreferrer" className="pf-contact-link">
              <FaGithub /> github.com/Ibrahim8781
            </a>
          </div>
        </section>

        <div className="pf-footer-note">
          Built with React · Deployed on GitHub Pages
        </div>

      </main>

      {/* ── RIGHT SECTION NAV DOTS ── */}
      <nav className="pf-snav" aria-label="Page sections">
        {SECTIONS.map(s => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className={`pf-snav-item ${activeSection === s.id ? "active" : ""}`}
            title={s.label}
          >
            <span className="pf-snav-label">{s.label}</span>
            <span className="pf-snav-dot" />
          </a>
        ))}
      </nav>

      {/* ── DOMAIN MORPH STRIP ── */}
      <MorphStrip activeSection={activeSection} />

    </div>
  )
}
