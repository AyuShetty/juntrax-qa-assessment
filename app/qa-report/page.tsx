'use client'

import Image from 'next/image'
import { useState } from 'react'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Bug,
  Check,
  Clipboard,
  Code2,
  ExternalLink,
  FileCheck2,
  Gauge,
  Layers3,
  ShieldAlert,
  X,
  type LucideIcon,
} from 'lucide-react'

type Defect = {
  id: string
  title: string
  module: string
  severity: string
  priority: string
  severityClass: string
  screenshot: string
  width: number
  height: number
  rootCause: string
  steps: string[]
  command?: string
  impact: string
  remediation: string
}

const githubDocs = 'https://github.com/AyuShetty/juntrax-qa-assessment/blob/main/docs'

const deliveryItems: { icon: LucideIcon; title: string; value: string; detail: string; href: string; external?: boolean }[] = [
  { icon: Layers3, title: 'Live Task Workspace', value: 'tasks.ayushetty.me', detail: 'Juntrax PSA delivery workspace', href: 'https://tasks.ayushetty.me', external: true },
  { icon: FileCheck2, title: 'Manual Test Cases', value: '26 cases', detail: 'Positive, negative, boundary, UI/UX and permissions coverage', href: `${githubDocs}/2_Manual_Test_Cases.csv`, external: true },
  { icon: Code2, title: 'Automated Checks', value: '32 executions', detail: '16 Playwright E2E and API scenarios across Chromium and Firefox', href: 'https://github.com/AyuShetty/juntrax-qa-assessment/tree/main/tests', external: true },
  { icon: Gauge, title: 'Concurrency Load Script', value: 'k6 · 20 VUs', detail: 'Latency and HTTP error-rate smoke thresholds', href: 'https://github.com/AyuShetty/juntrax-qa-assessment/blob/main/performance/load-test.js', external: true },
  { icon: Clipboard, title: 'Postman Collection', value: 'v2.1', detail: 'Login, anonymous GET, authenticated CRUD and reset requests', href: `${githubDocs}/Juntrax_Tasks_API.postman_collection.json`, external: true },
  { icon: Activity, title: 'CI/CD Pipeline', value: 'GitHub Actions', detail: 'Build, install browsers, run Playwright, archive reports', href: 'https://github.com/AyuShetty/juntrax-qa-assessment/blob/main/.github/workflows/qa-pipeline.yml', external: true },
]

const defects: Defect[] = [
  {
    id: 'BUG-001',
    title: 'Anonymous task-list API exposes demo data',
    module: 'GET /api/tasks · Authorization',
    severity: 'High',
    priority: 'High',
    severityClass: 'border-rose-200 bg-rose-50 text-rose-800',
    screenshot: '/screenshots/bug-001-anon-api.png',
    width: 1280,
    height: 720,
    rootCause: 'The GET handler falls back to ensureDemoUser() when authentication fails, then returns that user’s task list. The fallback makes a missing or invalid credential indistinguishable from an authenticated demo request.',
    steps: [
      'Open a fresh terminal with no session cookie or Authorization header.',
      'Send the request shown below to the live task API.',
      'Observe the 200 response and demo task records in the JSON body.',
    ],
    command: 'curl -i "https://tasks.ayushetty.me/api/tasks"',
    impact: 'This is an authorization anti-pattern, not a feature. Users and integrators reasonably expect private workspace data to require authentication. Exposing task titles and descriptions can leak client work, delivery plans, or other sensitive operational details, undermining trust and tenant boundaries.',
    remediation: 'Return 401 for unauthenticated GET requests, and derive the task owner only from a verified session. Add tests for missing, malformed, and expired credentials; never use a public demo identity as an authorization fallback.',
  },
  {
    id: 'BUG-002',
    title: 'Whitespace-only and overlong task titles are accepted',
    module: 'POST /api/tasks · PUT /api/tasks/[id] · Task Form',
    severity: 'Medium',
    priority: 'High',
    severityClass: 'border-amber-200 bg-amber-50 text-amber-900',
    screenshot: '/screenshots/bug-002-whitespace-title.png',
    width: 1440,
    height: 1549,
    rootCause: 'The API checks that title is a string but does not trim it or enforce a maximum length on create or update. The browser required attribute rejects an empty value, but whitespace characters count as a non-empty value and there is no maxLength limit.',
    steps: [
      'Sign in with the demo account and open the task workspace.',
      'Enter several spaces as the title and submit; the task is created.',
      'Repeat with a title longer than 255 characters, or send an authenticated POST/PUT with the same values.',
    ],
    command: 'TOKEN="YOUR_BEARER_TOKEN"\ncurl -i -X POST "https://tasks.ayushetty.me/api/tasks" \\\n  -H "Authorization: Bearer $TOKEN" \\\n  -H "Content-Type: application/json" \\\n  -d \'{"title":"     ","module":"PSA Core","priority":"High"}\'',
    impact: 'This is not harmless flexibility. Blank deliverables pollute boards, distort counts, and make tasks impossible to identify; unbounded titles degrade scanning, layouts, exports, and downstream integrations. Users lose confidence when saved work is invisible or unreadable.',
    remediation: 'Normalize and trim titles on the server, reject empty results, and enforce the same documented limit (for example 255 characters) in both POST and PUT. Mirror those constraints in the form, but keep server validation authoritative.',
  },
  {
    id: 'BUG-003',
    title: 'Search is case-sensitive and does not trim the query',
    module: 'Dashboard · Search & Filtering',
    severity: 'Medium',
    priority: 'Medium',
    severityClass: 'border-amber-200 bg-amber-50 text-amber-900',
    screenshot: '/screenshots/bug-003-case-search.png',
    width: 1440,
    height: 1163,
    rootCause: 'The task-list filter calls .includes(search) directly on title and description using the raw query. It does not normalize case or strip surrounding whitespace, so equivalent human searches return different results.',
    steps: [
      'Sign in and reset the demo data so the baseline tasks are present.',
      'Search for "Finalize" and confirm the QA checklist appears.',
      'Change the query to "FINALIZE" or add a leading space; the task no longer matches.',
    ],
    command: 'curl -i "https://tasks.ayushetty.me/api/tasks?search=FINALIZE"',
    impact: 'Search that silently misses relevant work is a usability anti-pattern. People repeat queries, assume tasks were deleted, or create duplicates to compensate. This wastes time and weakens confidence in task tracking and reporting.',
    remediation: 'Trim the query and compare normalized, case-folded title and description values. Keep the same normalization rules for server filtering and any client-side search, and add mixed-case and whitespace boundary tests.',
  },
  {
    id: 'BUG-004',
    title: 'Long task titles overlap action buttons at 375px',
    module: 'Dashboard · Responsive Task Rows',
    severity: 'Low',
    priority: 'Low',
    severityClass: 'border-slate-200 bg-slate-100 text-slate-700',
    screenshot: '/screenshots/bug-004-mobile-overlap.png',
    width: 375,
    height: 2671,
    rootCause: 'Task titles use whitespace-nowrap without truncation or overflow handling. In a narrow row, the title cannot wrap or shrink enough to preserve the Edit and Delete controls, so text paints over adjacent actions.',
    steps: [
      'Sign in and create a task with a long, unbroken title.',
      'Set the browser viewport to 375px wide or open the workspace on a narrow phone.',
      'Inspect the task row; the title visually collides with Edit/Delete controls.',
    ],
    impact: 'This responsive anti-pattern makes actions difficult to see and tap, especially for users on phones or with zoom enabled. Mis-taps can lead to unwanted edits or deletions, while the crowded layout makes the workspace feel unreliable.',
    remediation: 'Allow the title to wrap or truncate within a min-w-0 container, reserve non-shrinking space for the action buttons, and verify the row at narrow widths and enlarged text settings.',
  },
]

const references: { icon: LucideIcon; title: string; points: string[]; href: string; link: string }[] = [
  {
    icon: BookOpenCheck,
    title: 'Test Plan',
    points: ['Functional scope and explicit exclusions', 'Equivalence Partitioning (EP) and Boundary Value Analysis (BVA)', 'Documented entry and exit criteria'],
    href: `${githubDocs}/1_Test_Plan.md`,
    link: 'Open test plan',
  },
  {
    icon: Code2,
    title: 'Automation Strategy',
    points: ['Page Object Model keeps test interactions centralized', 'Stable selectors follow the app data-testid contract', 'Reset endpoint isolates shared demo data'],
    href: `${githubDocs}/4_Automation_Strategy.md`,
    link: 'Open automation strategy',
  },
  {
    icon: ShieldAlert,
    title: 'Project Trade-Offs',
    points: ['Sequential workers prioritize deterministic QA runs over raw suite speed', 'Manual 375px viewport review was selected over cross-OS pixel-diff snapshots', 'The k6 profile targets a 20-VU smoke baseline rather than extended stress testing'],
    href: `${githubDocs}/1_Test_Plan.md`,
    link: 'Review risks and mitigations',
  },
]

export default function QAReportPage() {
  const [selectedDefect, setSelectedDefect] = useState<Defect | null>(null)
  const [copyStatus, setCopyStatus] = useState<{ id: string; message: string } | null>(null)

  async function copyCommand(defect: Defect) {
    if (!defect.command) return
    try {
      await navigator.clipboard.writeText(defect.command)
      setCopyStatus({ id: defect.id, message: 'Command copied to clipboard.' })
    } catch {
      setCopyStatus({ id: defect.id, message: 'Clipboard access failed. Select the command above to copy it.' })
    }
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <a href="/" className="inline-flex items-center gap-3 font-semibold tracking-tight text-[#0F172A]">
            <span className="grid size-10 place-items-center rounded-xl bg-[#1D4ED8] text-white"><Bug size={20} /></span>
            <span>Juntrax <span className="text-sm font-medium text-slate-500">QA Assessment</span></span>
          </a>
          <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-2 sm:gap-4">
            <a href="/" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">Home</a>
            <a href="/dashboard" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">Task Workspace</a>
            <a href="#defects" className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">Explore Defects <ArrowRight size={15} /></a>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 pb-10 pt-12 lg:px-8 lg:pb-14 lg:pt-16">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase tracking-[.12em] text-[#1D4ED8]"><span className="size-2 rounded-full bg-blue-600" /> Quality Engineering Assessment</p>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#0F172A] sm:text-5xl">QA Showcase &amp; Bug Reports</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">A practical view of the Juntrax PSA test strategy, automation assets, and four reproducible defects. The defects are intentionally preserved in this assessment environment; they are anti-patterns to remediate before production use.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="https://tasks.ayushetty.me" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">Open Live Workspace <ExternalLink size={15} /></a>
            <a href="https://github.com/AyuShetty/juntrax-qa-assessment" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">View QA Repository <ArrowUpRight size={15} /></a>
          </div>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {deliveryItems.map(({ icon: Icon, title, value, detail, href, external }) => (
            <a key={title} href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} className="group rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-[#1D4ED8]"><Icon size={19} /></span>
                <ArrowUpRight size={16} className="text-slate-300 transition group-hover:text-[#1D4ED8]" />
              </div>
              <p className="mt-4 text-sm font-medium text-slate-500">{title}</p>
              <p className="mt-1 text-xl font-semibold tracking-tight text-[#0F172A]">{value}</p>
              <p className="mt-2 text-sm leading-5 text-slate-600">{detail}</p>
            </a>
          ))}
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {references.map(({ icon: Icon, title, points, href, link }) => (
            <article key={title} className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
              <span className="grid size-10 place-items-center rounded-xl bg-slate-100 text-slate-700"><Icon size={19} /></span>
              <h2 className="mt-4 text-lg font-semibold text-[#0F172A]">{title}</h2>
              <ul className="mt-4 space-y-3">
                {points.map((point) => <li key={point} className="flex gap-2 text-sm leading-5 text-slate-600"><Check size={16} className="mt-0.5 shrink-0 text-emerald-600" />{point}</li>)}
              </ul>
              <a href={href} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#1D4ED8] hover:text-blue-800">{link} <ArrowUpRight size={14} /></a>
            </article>
          ))}
        </div>
      </section>

      <section id="defects" className="border-y border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[.14em] text-[#1D4ED8]">Interactive Bug Reproduction Lab</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">Known defects, reproducible by design</h2>
              <p className="mt-3 leading-7 text-slate-600">Each issue includes evidence, root cause, reproduction steps, and the remediation needed. Use the screenshot to enlarge the evidence, copy a curl command where available, or open the live workspace.</p>
            </div>
            <a href="/dashboard" className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Test Live in Workspace <ArrowUpRight size={15} /></a>
          </div>

          <div className="mt-8 space-y-6">
            {defects.map((defect) => (
              <article key={defect.id} className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] shadow-sm">
                <div className="grid lg:grid-cols-[.78fr_1.22fr]">
                  <div className="border-b border-[#E2E8F0] bg-white p-4 sm:p-6 lg:border-b-0 lg:border-r">
                    <button type="button" onClick={() => setSelectedDefect(defect)} aria-label={`Enlarge screenshot for ${defect.id}`} className="group relative block h-64 w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-slate-100 text-left">
                      <Image src={defect.screenshot} alt={`${defect.id} reproduction evidence`} width={defect.width} height={defect.height} sizes="(max-width: 1024px) 100vw, 40vw" className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-[1.02]" />
                      <span className="absolute bottom-3 right-3 rounded-lg bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-white">Click to enlarge</span>
                    </button>
                    <a href="/dashboard" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">Test Live in Workspace <ArrowUpRight size={15} /></a>
                  </div>

                  <div className="p-5 sm:p-7">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-bold tracking-wide text-white">{defect.id}</span>
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${defect.severityClass}`}>Severity: {defect.severity}</span>
                      <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">Priority: {defect.priority}</span>
                    </div>
                    <h3 className="mt-4 text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl">{defect.title}</h3>
                    <p className="mt-2 text-sm font-medium text-slate-500">{defect.module}</p>

                    <div className="mt-6 grid gap-5 xl:grid-cols-2">
                      <section>
                        <h4 className="text-sm font-semibold text-[#0F172A]">What the bug is</h4>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{defect.rootCause}</p>
                      </section>
                      <section>
                        <h4 className="text-sm font-semibold text-[#0F172A]">Step-by-step reproduction</h4>
                        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-6 text-slate-600">
                          {defect.steps.map((step) => <li key={step}>{step}</li>)}
                        </ol>
                      </section>
                    </div>

                    {defect.command && (
                      <div className="mt-5">
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <h4 className="text-sm font-semibold text-[#0F172A]">Reproduce with curl</h4>
                          <button type="button" onClick={() => void copyCommand(defect)} className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                            {copyStatus?.id === defect.id && copyStatus.message.startsWith('Command copied') ? <Check size={13} /> : <Clipboard size={13} />}
                            Copy command
                          </button>
                        </div>
                        <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs leading-5 text-slate-100"><code>{defect.command}</code></pre>
                        {copyStatus?.id === defect.id && <p role="status" className="mt-2 text-xs text-slate-500">{copyStatus.message}</p>}
                      </div>
                    )}

                    <div className="mt-5 grid gap-4 rounded-xl border border-rose-100 bg-rose-50/60 p-4 sm:grid-cols-2">
                      <section>
                        <h4 className="flex items-center gap-2 text-sm font-semibold text-rose-900"><ShieldAlert size={16} /> Why it is harmful</h4>
                        <p className="mt-2 text-sm leading-6 text-rose-950/80">{defect.impact}</p>
                      </section>
                      <section>
                        <h4 className="text-sm font-semibold text-rose-900">Required remediation</h4>
                        <p className="mt-2 text-sm leading-6 text-rose-950/80">{defect.remediation}</p>
                      </section>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-slate-500 lg:px-8">
        <p>Juntrax PSA · Quality Engineering Assessment</p>
        <a href="/" className="inline-flex items-center gap-2 font-semibold text-[#1D4ED8] hover:text-blue-800"><ArrowRight size={15} className="rotate-180" /> Back to Juntrax</a>
      </footer>

      {selectedDefect && (
        <div role="dialog" aria-modal="true" aria-label={`${selectedDefect.id} screenshot`} onClick={() => setSelectedDefect(null)} onKeyDown={(event) => { if (event.key === 'Escape') setSelectedDefect(null) }} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="relative flex max-h-[92vh] w-full max-w-6xl flex-col rounded-2xl bg-white p-3 shadow-2xl sm:p-5" onClick={(event) => event.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-4">
              <div><p className="text-xs font-bold uppercase tracking-wide text-[#1D4ED8]">{selectedDefect.id} · Evidence</p><p className="mt-1 text-sm font-semibold text-[#0F172A]">{selectedDefect.title}</p></div>
              <button type="button" autoFocus onClick={() => setSelectedDefect(null)} aria-label="Close enlarged screenshot" className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#E2E8F0] text-slate-600 hover:bg-slate-50"><X size={18} /></button>
            </div>
            <div className="relative min-h-0 flex-1 overflow-auto rounded-lg bg-slate-100 text-center">
              <Image src={selectedDefect.screenshot} alt={`${selectedDefect.id} enlarged reproduction evidence`} width={selectedDefect.width} height={selectedDefect.height} sizes="90vw" className="mx-auto h-auto max-h-[76vh] w-auto max-w-full object-contain" />
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
