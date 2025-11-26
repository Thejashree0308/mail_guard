import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

function RiskGauge({ score, level }) {
  const arc = 126;
  const ratio = Math.min(100, Math.max(0, score)) / 100;
  const offset = arc - arc * ratio;

  const colorMap = {
    green: '#42FF9E',
    yellow: '#FFB648',
    orange: '#FF8C42',
    red: '#FF3366'
  };

  const textMap = {
    green: 'Low risk',
    yellow: 'Elevated risk',
    orange: 'Likely phishing',
    red: 'High phishing risk'
  };

  const color = colorMap[level] || colorMap.green;
  const text = textMap[level] || textMap.green;

  return (
    <div className="relative flex flex-col items-center">
      <svg viewBox="0 0 100 50" className="w-56">
        <path
          d="M10 50 A40 40 0 0 1 90 50"
          strokeWidth="6"
          className="fill-none stroke-slate-800"
        />
        <path
          d="M10 50 A40 40 0 0 1 90 50"
          strokeWidth="6"
          className="fill-none stroke-[url(#grad)] stroke-linecap-round"
          style={{ strokeDasharray: arc, strokeDashoffset: offset, stroke: color }}
        />
      </svg>
      <div className="absolute top-6 flex flex-col items-center">
        <motion.div
          key={score}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-semibold text-white"
        >
          {score}
        </motion.div>
        <span className="text-xs text-slate-400">RISK SCORE</span>
        <span className="mt-1 text-sm text-slate-300">{text}</span>
      </div>
    </div>
  );
}

function TagCloud({ items }) {
  if (!items?.length) return <p className="text-xs text-slate-500">No suspicious keywords.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((kw, idx) => (
        <span
          key={idx}
          className={
            'px-3 py-1 rounded-full text-xs border backdrop-blur ' +
            (idx < 2
              ? 'border-pink-400/70 bg-pink-500/10 text-pink-200'
              : 'border-cyan-400/60 bg-cyan-500/10 text-cyan-100')
          }
        >
          {kw}
        </span>
      ))}
    </div>
  );
}

function Pill({ level }) {
  const map = {
    green: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60',
    yellow: 'bg-amber-500/20 text-amber-300 border-amber-400/60',
    orange: 'bg-orange-500/20 text-orange-300 border-orange-400/60',
    red: 'bg-rose-500/20 text-rose-300 border-rose-400/60'
  };
  return (
    <span
      className={
        'px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border ' +
        (map[level] || map.green)
      }
    >
      {level?.toUpperCase()}
    </span>
  );
}

export default function App() {
  const [authMode, setAuthMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(null);

  const [subject, setSubject] = useState('');
  const [from, setFrom] = useState('');
  const [body, setBody] = useState('');

  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const client = axios.create({
    baseURL: API_BASE,
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });

  async function handleAuth(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      if (authMode === 'register') {
        await axios.post(`${API_BASE}/auth/register`, { username, password });
        setMsg('Account created. Please log in.');
        setAuthMode('login');
      } else {
        const res = await axios.post(`${API_BASE}/auth/login`, { username, password });
        setToken(res.data.token);
        setMsg('Welcome back.');
        await loadHistory(res.data.token);
      }
    } catch (err) {
      setMsg('Authentication failed.');
    } finally {
      setBusy(false);
    }
  }

  async function loadHistory(tok = token) {
    if (!tok) return;
    try {
      const res = await axios.get(`${API_BASE}/analyze/history`, {
        headers: { Authorization: `Bearer ${tok}` }
      });
      setHistory(res.data || []);
    } catch (err) {}
  }

  async function runAnalysis() {
    if (!token) {
      setMsg('Log in to analyze.');
      return;
    }
    setBusy(true);
    setMsg('Analyzing...');
    try {
      const res = await client.post('/analyze', { subject, body, from, headers: {} });
      setAnalysis(res.data);
      setMsg(res.data.isPhishing ? 'High phishing likelihood.' : 'No strong phishing indicators.');
      await loadHistory();
    } catch (err) {
      setMsg('Analysis error.');
    } finally {
      setBusy(false);
    }
  }

  const isAuthed = Boolean(token);

  return (
    <div className="min-h-screen bg-[#050509] text-slate-100 relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0 opacity-50 bg-[radial-gradient(circle_at_top,_rgba(0,229,255,0.3),_transparent_60%),_linear-gradient(90deg,_rgba(0,229,255,0.12)_1px,_transparent_1px),_linear-gradient(rgba(0,229,255,0.12)_1px,_transparent_1px)] bg-[length:100%_100%,70px_70px,70px_70px]" />

      <header className="relative z-10 flex items-center justify-between px-10 py-5 border-b border-cyan-500/40 backdrop-blur bg-black/40">
        <div className="text-base md:text-lg font-semibold tracking-[0.32em] uppercase text-slate-200">
          Mail<span className="text-cyan-400">Guard</span>
        </div>
        <div className="flex items-center gap-3 text-xs md:text-sm text-slate-300">
          <span
            className={`px-4 py-1.5 rounded-full border text-[11px] md:text-xs tracking-[0.18em] uppercase ${
              isAuthed ? 'border-emerald-400/80 text-emerald-300' : 'border-rose-400/80 text-rose-300'
            }`}
          >
            {isAuthed ? 'SESSION ACTIVE' : 'SESSION LOCKED'}
          </span>
        </div>
      </header>

      {!isAuthed && (
        <main className="relative z-10 flex flex-col items-center justify-center px-6 py-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl w-full rounded-3xl border border-cyan-500/40 bg-black/60 shadow-[0_0_60px_rgba(0,229,255,0.45)] px-8 py-10"
          >
            <div className="mb-8 text-center">
              <h1 className="text-2xl md:text-3xl font-semibold text-slate-50 mb-2">
                Cyber Access Gateway
              </h1>
              <p className="text-sm md:text-base text-slate-400">
                Authenticate to enter the MailGuard threat analysis console.
              </p>
            </div>

            <div className="inline-flex mb-6 rounded-full bg-slate-900/90 border border-slate-700/80 text-sm">
              <button
                className={`px-4 py-1.5 rounded-full ${
                  authMode === 'login'
                    ? 'bg-cyan-400 text-black font-semibold'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
                onClick={() => setAuthMode('login')}
              >
                Login
              </button>
              <button
                className={`px-4 py-1.5 rounded-full ${
                  authMode === 'register'
                    ? 'bg-cyan-400 text-black font-semibold'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
                onClick={() => setAuthMode('register')}
              >
                Register
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleAuth}>
              <div className="space-y-1">
                <label className="text-[13px] md:text-sm tracking-[0.18em] uppercase text-slate-300">
                  Username
                </label>
                <input
                  className="w-full rounded-2xl border border-cyan-500/50 bg-slate-950/80 px-4 py-3 text-sm md:text-base outline-none focus:border-cyan-400"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  type="text"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[13px] md:text-sm tracking-[0.18em] uppercase text-slate-300">
                  Password
                </label>
                <input
                  className="w-full rounded-2xl border border-cyan-500/50 bg-slate-950/80 px-4 py-3 text-sm md:text-base outline-none focus:border-cyan-400"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full mt-3 rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-300 text-black text-sm md:text-base py-3 font-semibold shadow-[0_0_36px_rgba(0,229,255,0.8)] hover:brightness-110 disabled:opacity-60"
              >
                {authMode === 'login' ? 'Enter Console' : 'Create Secure Account'}
              </button>
              <p className="text-[12px] md:text-sm text-slate-300 min-h-[18px] text-center">{msg}</p>
            </form>
          </motion.div>
        </main>
      )}

      {isAuthed && (
        <main className="relative z-10 px-8 py-8 lg:px-10 lg:py-10">
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
          <div className="flex flex-col gap-4 rounded-3xl border border-cyan-500/40 bg-black/55 p-6 md:p-7 shadow-[0_0_50px_rgba(0,229,255,0.35)]">
            <div className="flex flex-wrap gap-3 justify-between items-end">
              <div>
                <h2 className="text-lg md:text-2xl font-semibold tracking-[0.22em] uppercase text-slate-50">
                  Phishing Intelligence Console
                </h2>
                <p className="mt-2 text-sm md:text-base text-slate-300">
                  Paste suspicious email content and run MailGuard heuristics.
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start">
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[13px] md:text-sm tracking-[0.18em] uppercase text-slate-300">
                    Subject
                  </label>
                  <input
                    className="w-full rounded-2xl border border-cyan-500/50 bg-slate-950/80 px-3 py-2.5 text-sm md:text-base outline-none focus:border-cyan-400"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[13px] md:text-sm tracking-[0.18em] uppercase text-slate-300">
                    From
                  </label>
                  <input
                    className="w-full rounded-2xl border border-cyan-500/50 bg-slate-950/80 px-3 py-2.5 text-sm md:text-base outline-none focus:border-cyan-400"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[13px] md:text-sm tracking-[0.18em] uppercase text-slate-300">
                    Body
                  </label>
                  <textarea
                    rows={8}
                    className="w-full rounded-2xl border border-cyan-500/50 bg-slate-950/80 px-3 py-2.5 text-sm md:text-base outline-none focus:border-cyan-400 resize-y"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={runAnalysis}
                  className="mt-4 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-300 text-black text-base md:text-lg py-3 px-8 font-semibold shadow-[0_0_30px_rgba(0,229,255,0.85)] hover:brightness-110 disabled:opacity-60"
                >
                  Run MailGuard Scan
                </button>
                <p className="text-[12px] md:text-sm text-slate-300 min-h-[18px]">{msg}</p>
              </div>

              <div className="flex flex-col items-center justify-center">
                <RiskGauge score={analysis?.riskScore || 0} level={analysis?.threatLevel || 'green'} />
                <div className="mt-3 flex gap-2 text-[10px] text-slate-400">
                  <Pill level="green" />
                  <Pill level="yellow" />
                  <Pill level="orange" />
                  <Pill level="red" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-cyan-500/30 bg-black/60 p-5">
              <h3 className="mb-3 text-[13px] md:text-sm tracking-[0.2em] uppercase text-slate-200">
                Suspicious Keywords
              </h3>
              <TagCloud items={analysis?.suspiciousKeywords} />
            </div>
            <div className="rounded-2xl border border-cyan-500/30 bg-black/60 p-5">
              <h3 className="mb-3 text-[13px] md:text-sm tracking-[0.2em] uppercase text-slate-200">
                URLs & Domains
              </h3>
              <div className="space-y-2 text-[13px] md:text-sm">
                <p className="text-slate-300 font-medium">URLs:</p>
                {(analysis?.urls || []).map((u, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center rounded-full border border-amber-400/70 bg-amber-500/10 px-2 py-0.5 mr-1 mb-1 text-[11px] text-amber-100"
                  >
                    {u}
                  </div>
                ))}
                <p className="mt-3 text-slate-300 font-medium">Domain Warnings:</p>
                <ul className="space-y-1.5 list-disc list-inside">
                  {(analysis?.domainWarnings || ['None']).map((d, idx) => (
                    <li key={idx} className="text-[12px] md:text-sm text-slate-200">
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="rounded-2xl border border-cyan-500/30 bg-black/60 p-5">
              <h3 className="mb-3 text-[13px] md:text-sm tracking-[0.2em] uppercase text-slate-200">
                Urgency & Social Engineering
              </h3>
              <ul className="space-y-1.5 list-disc list-inside text-[12px] md:text-sm text-slate-200">
                {(analysis?.urgencyFlags || ['None']).map((u, idx) => (
                  <li key={idx}>{u}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-cyan-500/30 bg-black/60 p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[13px] md:text-sm tracking-[0.2em] uppercase text-slate-200">
                Analysis Timeline
              </h3>
              <button
                type="button"
                onClick={() => loadHistory()}
                className="text-[12px] px-3.5 py-1.5 rounded-full border border-cyan-400/60 text-cyan-200 hover:bg-cyan-500/10"
              >
                Refresh
              </button>
            </div>
            <div className="max-h-56 overflow-y-auto space-y-1.5 text-[12px] md:text-sm">
              {history.length === 0 && (
                <p className="text-slate-400">No entries yet.</p>
              )}
              {history.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between rounded-xl border border-slate-700/70 bg-slate-950/80 px-3 py-2"
                >
                  <div>
                    <div className="text-[11px] text-slate-200">Score {h.riskScore}</div>
                    <div className="text-[10px] text-slate-500">
                      {h.isPhishing ? 'PHISHING' : 'SAFE'}
                    </div>
                  </div>
                  <Pill level={h.threatLevel} />
                </div>
              ))}
            </div>
          </div>
        </motion.section>
        </main>
      )}
    </div>
  );
}
