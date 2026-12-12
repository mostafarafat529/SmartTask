import { Link } from 'react-router-dom'
import {
  FiArrowRight,
  FiBarChart2,
  FiCheckCircle,
  FiCheckSquare,
  FiCpu,
  FiFlag,
  FiSearch,
  FiTarget,
  FiTrendingUp,
} from 'react-icons/fi'
import PriorityDistributionChart from '../components/charts/PriorityDistributionChart'
import WeeklyActivityChart from '../components/charts/WeeklyActivityChart'
import Logo from '../components/common/Logo'
import LandingNavbar from '../components/landing/LandingNavbar'
import ProductPreview from '../components/landing/ProductPreview'

const featureItems = [
  {
    icon: FiCheckSquare,
    title: 'Smart Task Management',
    description:
      'Create, update, complete, and remove tasks in a workspace designed around a clear daily flow.',
    tag: 'Available',
  },
  {
    icon: FiFlag,
    title: 'Task Priorities',
    description:
      'Plan with low, medium, and high priority levels so the most important action stays visible.',
    tag: 'Available',
  },
  {
    icon: FiSearch,
    title: 'Search and Filters',
    description:
      'Find work quickly with search plus status and priority filters that keep the right tasks in view.',
    tag: 'Available',
  },
  {
    icon: FiCpu,
    title: 'AI Task Suggestions',
    description:
      'A planned assistant workflow for turning goals into structured task suggestions. AI generation is not connected yet.',
    tag: 'Planned',
  },
  {
    icon: FiBarChart2,
    title: 'Productivity Analytics',
    description:
      'Review task totals, completion rate, weekly activity, and priority distribution from your real workspace data.',
    tag: 'Available',
  },
]

const workflowSteps = [
  {
    icon: FiTarget,
    title: 'Enter your goals',
    description: 'Start with what you need to accomplish and the context around it.',
  },
  {
    icon: FiCpu,
    title: 'Get organized suggestions',
    description:
      'The planned AI workflow will help shape goals into structured task suggestions. This step is not active yet.',
  },
  {
    icon: FiCheckSquare,
    title: 'Review and save tasks',
    description: 'Keep the tasks that fit, adjust priorities and estimates, then save them.',
  },
  {
    icon: FiTrendingUp,
    title: 'Track productivity',
    description:
      'Use task status and analytics views to understand progress as real data becomes available.',
  },
]

const tagClasses = {
  Available: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]',
  Planned: 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]',
  'Data-dependent': 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2563EB]">
        {eyebrow}
      </p>
      <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">{description}</p>
    </div>
  )
}

function Landing() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#2563EB] focus:shadow-lg"
      >
        Skip to content
      </a>

      <LandingNavbar />

      <main id="main-content">
        <section
          id="home"
          className="relative isolate scroll-mt-24 overflow-hidden border-b border-[#E2E8F0]"
        >
          <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #E2E8F0 1px, transparent 1px), linear-gradient(to bottom, #E2E8F0 1px, transparent 1px)',
                backgroundSize: '56px 56px',
                maskImage: 'linear-gradient(to bottom, black, transparent 78%)',
              }}
            />
            <div className="absolute -right-24 top-0 h-96 w-96 rounded-full bg-[#DBEAFE]/70 blur-3xl" />
            <div className="absolute -left-28 top-40 h-80 w-80 rounded-full bg-[#EFF6FF] blur-3xl" />
          </div>

          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:py-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                <FiCheckCircle className="h-3.5 w-3.5" aria-hidden="true" />
                A clearer way to plan your day
              </span>

              <h1 className="mt-5 max-w-xl font-display text-4xl font-bold leading-[1.07] tracking-tight text-[#0F172A] sm:text-5xl lg:text-[3.5rem]">
                Turn scattered goals into{' '}
                <span className="text-[#2563EB]">clear next steps.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#64748B]">
                SmartTask AI brings tasks, priorities, search, and productivity views into one
                focused workspace so you can decide what matters and move on it.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/register"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  <span>Get Started</span>
                  <FiArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#features"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-5 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  Learn More
                </a>
              </div>

              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#475569]">
                <li className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                  Priority-first planning
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                  Searchable task workspace
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                  Responsive on every screen
                </li>
              </ul>
            </div>

            <div className="lg:pl-4">
              <ProductPreview />
            </div>
          </div>
        </section>

        <section
          id="features"
          className="scroll-mt-24 border-b border-[#E2E8F0] bg-white py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Features"
              title="Everything you need to keep work moving."
              description="A focused set of task tools, with planned AI support and analytics kept honest about the data available."
            />

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featureItems.map((feature) => {
                const Icon = feature.icon

                return (
                  <article
                    key={feature.title}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-6 transition-colors hover:border-[#BFDBFE] hover:bg-[#F8FAFC]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span
                        className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-medium ${tagClasses[feature.tag]}`}
                      >
                        {feature.tag}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-base font-semibold text-[#0F172A]">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                      {feature.description}
                    </p>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-24 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="How It Works"
              title="A simple path from goal to progress."
              description="Organize the work you already have, then add AI-assisted suggestions as the workflow becomes available."
            />

            <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {workflowSteps.map((step, index) => {
                const Icon = step.icon

                return (
                  <article
                    key={step.title}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs font-semibold tracking-wider text-[#94A3B8]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-base font-semibold text-[#0F172A]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                      {step.description}
                    </p>
                  </article>
                )
              })}
            </div>

            <div className="mx-auto mt-8 flex max-w-3xl items-start gap-2.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 text-xs leading-relaxed text-[#1D4ED8]">
              <FiCpu className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                AI task suggestions are available: write your goal, review the generated tasks,
                then save only the ones you want to your workspace.
              </p>
            </div>
          </div>
        </section>

        <section
          id="dashboard-preview"
          className="scroll-mt-24 border-y border-[#E2E8F0] bg-white py-20 sm:py-24"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2563EB]">
                Dashboard Preview
              </p>
              <h2 className="mt-3 max-w-xl font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
                A clear view of your actual work.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#64748B] sm:text-base">
                The workspace shows real task states and keeps analytics views empty until real
                data is available. No sample metrics are presented as your productivity.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-[#475569]">
                <li className="flex items-start gap-2.5">
                  <FiCheckCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                    aria-hidden="true"
                  />
                  <span>Task-first overview with recent activity and clear status labels.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <FiCheckCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                    aria-hidden="true"
                  />
                  <span>Priority and completion views ready to receive real task data.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <FiCheckCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                    aria-hidden="true"
                  />
                  <span>Loading, empty, and error states instead of invented statistics.</span>
                </li>
              </ul>

              <Link
                to="/register"
                className="mt-7 inline-flex h-10 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <span>Create your workspace</span>
                <FiArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#0F172A]">
                      Weekly activity
                    </h3>
                    <p className="mt-0.5 text-xs text-[#64748B]">Task volume by day</p>
                  </div>
                  <span className="shrink-0 rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-1 text-[10px] font-medium text-[#1D4ED8]">
                    Sample preview
                  </span>
                </div>
                <div className="mt-4 rounded-lg border border-[#E2E8F0] bg-white p-4">
                  <WeeklyActivityChart
                    data={[
                      { day: 'Sat', planned: 4, completed: 3 },
                      { day: 'Sun', planned: 6, completed: 4 },
                      { day: 'Mon', planned: 5, completed: 5 },
                      { day: 'Tue', planned: 7, completed: 6 },
                      { day: 'Wed', planned: 4, completed: 2 },
                      { day: 'Thu', planned: 6, completed: 5 },
                      { day: 'Fri', planned: 3, completed: 3 },
                    ]}
                    height={144}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#0F172A]">
                      Priority distribution
                    </h3>
                    <p className="mt-0.5 text-xs text-[#64748B]">Workload by urgency level</p>
                  </div>
                  <span className="shrink-0 rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-1 text-[10px] font-medium text-[#1D4ED8]">
                    Sample preview
                  </span>
                </div>
                <div className="mt-4 rounded-lg border border-[#E2E8F0] bg-white p-4">
                  <PriorityDistributionChart
                    data={[
                      { label: 'High', count: 5 },
                      { label: 'Medium', count: 9 },
                      { label: 'Low', count: 4 },
                    ]}
                    height={112}
                  />
                </div>
              </div>

              <p className="text-center text-xs leading-relaxed text-[#64748B]">
                Preview of the dashboard analytics. Inside your workspace, charts are populated
                from your real task data.
              </p>
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-2xl bg-[#2563EB] px-6 py-12 text-center shadow-xl shadow-[#2563EB]/20 sm:px-12 sm:py-16">
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
                <div className="absolute -bottom-20 -left-12 h-64 w-64 rounded-full bg-white/10" />
              </div>

              <div className="relative">
                <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Ready to bring your next goal into focus?
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#DBEAFE] sm:text-base">
                  Create your workspace, add your first tasks, and plan with priorities from day
                  one.
                </p>

                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link
                    to="/register"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <span>Get Started</span>
                    <FiArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex h-11 items-center justify-center rounded-lg border border-white/40 bg-white/5 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Login
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
            <div className="max-w-sm">
              <Logo to="/" />
              <p className="mt-4 text-sm leading-relaxed text-[#64748B]">
                A focused task workspace for planning priorities, searching your work, and
                reviewing progress with real data.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
                Product
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a
                    href="#home"
                    className="text-[#475569] transition-colors hover:text-[#2563EB]"
                  >
                    Home
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    className="text-[#475569] transition-colors hover:text-[#2563EB]"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    className="text-[#475569] transition-colors hover:text-[#2563EB]"
                  >
                    How It Works
                  </a>
                </li>
                <li>
                  <a
                    href="#dashboard-preview"
                    className="text-[#475569] transition-colors hover:text-[#2563EB]"
                  >
                    Dashboard Preview
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
                Account
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/login" className="text-[#475569] transition-colors hover:text-[#2563EB]">
                    Login
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="text-[#475569] transition-colors hover:text-[#2563EB]"
                  >
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-[#E2E8F0] pt-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/mostafa-rahmy-logo.png"
                alt="Mostafa Rahmy logo"
                className="h-10 w-10 rounded-full border border-[#E2E8F0] object-cover"
                loading="lazy"
              />
              <div>
                <p className="font-display text-sm font-semibold text-[#0F172A]">Mostafa Rahmy</p>
                <p className="text-xs text-[#64748B]">Built with care for clean product UX.</p>
              </div>
            </div>
            <p className="text-xs text-[#64748B]">
              © {new Date().getFullYear()} SmartTask AI. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Landing
