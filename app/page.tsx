import { authConfig, verifiedOwner } from '@/lib/supabase';
import { login, logout } from './auth-actions';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
import { Activity, BookOpen, BriefcaseBusiness, CalendarDays, CheckCircle2, Compass, HeartHandshake, House, Wallet } from 'lucide-react';

const areas = [
  { name: 'Financial management', detail: 'Debt, emergency savings, budget and income', icon: Wallet, target: 'TT$10,000 emergency fund' },
  { name: 'Personal development', detail: 'Five-year vision, boundaries, discipline and faith', icon: Compass, target: 'Complete five-year vision' },
  { name: 'Career and business', detail: 'Remote employment and King & Queen Guest Suite', icon: BriefcaseBusiness, target: 'Secure stable remote employment' },
  { name: 'Home and projects', detail: 'Repairs, painting and property improvements', icon: House, target: 'Complete 5 home projects' },
  { name: 'Family and caregiving', detail: 'Daily routine, engagement and care organisation', icon: HeartHandshake, target: 'Establish a safe daily routine' },
  { name: 'Reading and learning', detail: 'Wealth building, faith and IT', icon: BookOpen, target: 'Complete 12 books' },
];
const priorities = [
  'Confirm January opening balances and monthly budget',
  'Prepare remote-work CV and target role list',
  'Plan the first home repairs',
  'Draft Mum’s daily routine with safe activity and supervision needs',
];
function Login({ error }: { error?: string }) {
  const configured = Boolean(authConfig());
  return <main className="login-screen">
    <section className="login-card" aria-labelledby="login-title">
      <div className="brand login-brand"><div className="brand-mark">27</div><div><strong>THE 2027 PROJECT</strong><span>PERSONAL COMMAND CENTRE</span></div></div>
      <div className="login-intro"><p className="eyebrow">PRIVATE WORKSPACE</p><h1 id="login-title">Welcome back.</h1><p>Sign in to your personal command centre.</p></div>
      {!configured ? <p className="auth-error" role="alert">Account security is not configured. The dashboard is unavailable until setup is complete.</p> :
      <form className="login-form" action={login}>
        <label htmlFor="email">Email address</label>
        <input name="email" id="email" type="email" autoComplete="username" placeholder="Your email address" required maxLength={320} />
        <label htmlFor="password">Password</label>
        <input name="password" id="password" type="password" autoComplete="current-password" placeholder="Your password" required maxLength={1000} />
        {error === 'login' && <p className="auth-error" role="alert">Unable to sign in. Check your email and password and try again.</p>}
        {error === 'setup' && <p className="auth-error" role="alert">Authentication setup is incomplete.</p>}
        <button type="submit" className="login-button">Sign in</button>
      </form>}
      <p className="login-footer">Access is restricted to the authorised account.</p>
    </section>
  </main>;
}

type HomeSearchParams = Promise<{ error?: string | string[] }>;

export default async function Home({ searchParams }: { searchParams: HomeSearchParams }) {
  const query = await searchParams;
  const user = await verifiedOwner();
  if (!user) return <Login error={typeof query.error === 'string' ? query.error : undefined}/>;
  const today = new Intl.DateTimeFormat('en-TT', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Port_of_Spain' }).format(new Date()).toUpperCase();

  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">27</div><div><strong>THE 2027 PROJECT</strong><span>PERSONAL COMMAND CENTRE</span></div></div>
      <div className="nav-label">WORKSPACE</div>
      <a className="nav active" href="#overview"><Activity size={17}/> Overview</a>
      <a className="nav" href="#areas"><Compass size={17}/> Life areas</a>
      <a className="nav" href="#priorities"><CheckCircle2 size={17}/> Daily priorities</a>
      <a className="nav" href="#reviews"><CalendarDays size={17}/> Reviews</a>
      <div className="sidebar-note"><span className="live-dot"/> 2027 workspace<br/><small>Signed in to private account</small></div>
    </aside>
    <section className="main" id="overview">
      <header className="topbar"><span>{today}</span><div className="account-actions"><div className="avatar">L</div><form action={logout}><button type="submit" className="logout-button">Sign out</button></form></div></header>
      {query.error === 'logout' && <p className="auth-error" role="alert">Sign-out could not be confirmed. Please try again.</p>}<section className="welcome"><div><p className="eyebrow">A NEW YEAR. A CLEAR DIRECTION.</p><h1>Build the life<br/><em>you envision.</em></h1><p className="sub">A place to plan deliberately, track honestly and keep moving forward.</p></div><div className="year-stamp"><strong>2027</strong><span>ONE YEAR · SIX AREAS</span></div></section>
      <section className="stats">
        <div className="stat"><span>ANNUAL LIFE AREAS</span><strong>06</strong><small>One balanced plan</small></div>
        <div className="stat"><span>EMERGENCY FUND GOAL</span><strong>TT$10,000</strong><small>By December 2027</small></div>
        <div className="stat"><span>DEBT REDUCTION GOAL</span><strong>60%</strong><small>Credit card balance</small></div>
        <div className="stat"><span>READING GOAL</span><strong>12</strong><small>Books this year</small></div>
      </section>
      <section className="section" id="areas"><div className="section-head"><div><p className="eyebrow">THE BIG PICTURE</p><h2>Your six life areas</h2></div><span className="muted">Equal importance · Different milestones</span></div>
        <div className="area-grid">{areas.map((area) => { const Icon = area.icon; return <article className="area-card" key={area.name}><div className="area-icon"><Icon size={20}/></div><div className="area-title">{area.name}</div><p>{area.detail}</p><div className="target"><span>YEAR-END OUTCOME</span><strong>{area.target}</strong></div><div className="progress-track"><div/></div><small className="progress-label">Not started</small></article>; })}</div>
      </section>
      <section className="lower-grid" id="priorities"><article className="panel"><div className="section-head"><div><p className="eyebrow">START WITH INTENTION</p><h2>Priority actions</h2></div><span className="muted">January setup</span></div><ul className="priority-list">{priorities.map((p) => <li key={p}><span className="check-circle"/>{p}</li>)}</ul><p className="panel-foot">Task completion and history will be saved after your private database is connected.</p></article>
        <article className="panel quote-panel" id="reviews"><p className="eyebrow">MONTHLY REMINDER</p><h2>Consistency<br/><em>over perfection.</em></h2><p>Progress is built through small actions repeated with intention. Review, learn, adjust and continue.</p><div className="review-tags"><span>DAILY</span><span>WEEKLY</span><span>MONTHLY</span></div></article></section>
      <footer>THE 2027 PROJECT <span>PRIVATE · PERSONAL · PURPOSEFUL</span></footer>
    </section>
  </main>;
}
