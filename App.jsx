import React, { useState, useEffect } from "react";
import {
  ShieldCheck, FileText, Sparkles, ArrowRight, ArrowLeft,
  Check, Copy, Loader2, Building2, AlertTriangle, ScrollText, Lock,
  DollarSign, Scale, ClipboardCheck, RefreshCw
} from "lucide-react";

// ── Palette (NonProfit Fast Track) ───────────────────────────────────────────
const INK = "#0B1B33";
const NAVY = "#12294a";
const GOLD = "#C9A227";
const GOLD_SOFT = "#E7D9A8";
const CREAM = "#F7F3EA";
const PAPER = "#FFFDF8";
const MUTE = "#5A6473";
const LINE = "rgba(11,27,51,0.12)";
const GREEN = "#2E7D5B";

const STAGES = [
  "Eligibility", "Organization", "AI Narrative", "Financials",
  "Governance", "Documents", "Compliance", "Submission",
];

export default function NonProfitFastTrack() {
  const [step, setStep] = useState("landing");
  const [elig, setElig] = useState({ type: "", receipts: "", assets: "" });
  const [profile, setProfile] = useState({
    name: "", state: "", purpose: "", serve: "", activities: "", funding: "",
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [modules, setModules] = useState({ financials: null, governance: null });
  const [modErr, setModErr] = useState("");

  const form = determineForm(elig);

  async function loadModule(key, fn) {
    setModErr("");
    setStep(key);
    if (modules[key]) return;            // cached
    setLoading(true);
    try {
      const data = await fn(profile, form);
      setModules((m) => ({ ...m, [key]: data }));
    } catch (e) {
      setModErr(e?.message || "Couldn't generate this section. Tap retry.");
    } finally {
      setLoading(false);
    }
  }

  async function generate() {
    setError("");
    setLoading(true);
    setStep("generating");
    try {
      const data = await callClaude(profile, form);
      setResult(data);
      setStep("results");
    } catch (e) {
      setError(e?.message || "Something went wrong generating your documents. Please try again.");
      setStep("profile");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: CREAM, color: INK,
      fontFamily: "'Archivo', system-ui, sans-serif" }}>
      <StyleTag />
      <Header />
      <main style={{ maxWidth: 1080, margin: "0 auto", padding: "0 24px 96px" }}>
        {step === "landing" && <Landing onStart={() => setStep("eligibility")} />}
        {step === "eligibility" && (
          <Eligibility elig={elig} setElig={setElig} form={form}
            onBack={() => setStep("landing")} onNext={() => setStep("profile")} />
        )}
        {step === "profile" && (
          <Profile profile={profile} setProfile={setProfile} form={form} error={error}
            onBack={() => setStep("eligibility")} onGenerate={generate} />
        )}
        {step === "generating" && <Generating />}
        {step === "results" && result && (
          <Results result={result} profile={profile} form={form}
            onNavigate={(key) => {
              if (key === "financials") loadModule("financials", callFinancials);
              else if (key === "governance") loadModule("governance", callGovernance);
              else setStep("submission");
            }}
            onRestart={() => { setResult(null); setStep("landing"); }} />
        )}
        {step === "financials" && (
          <Financials data={modules.financials} loading={loading} error={modErr}
            onRetry={() => loadModule("financials", callFinancials)}
            onBack={() => setStep("results")} />
        )}
        {step === "governance" && (
          <Governance data={modules.governance} loading={loading} error={modErr}
            onRetry={() => loadModule("governance", callGovernance)}
            onBack={() => setStep("results")} />
        )}
        {step === "submission" && (
          <Submission profile={profile} form={form} onBack={() => setStep("results")} />
        )}
      </main>
      <Footer />
    </div>
  );
}

// ── Header / Footer ──────────────────────────────────────────────────────────
function Header() {
  return (
    <header style={{ borderBottom: `1px solid ${LINE}`, background: PAPER,
      position: "sticky", top: 0, zIndex: 10 }}>
      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "18px 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: 9, background: INK,
            display: "grid", placeItems: "center", boxShadow: `0 2px 0 ${GOLD}` }}>
            <ShieldCheck size={20} color={GOLD} />
          </div>
          <div>
            <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600,
              fontSize: 19, letterSpacing: "-0.01em", lineHeight: 1 }}>
              NonProfit Fast Track
            </div>
            <div style={{ fontSize: 11, color: MUTE, letterSpacing: "0.08em",
              textTransform: "uppercase", marginTop: 3 }}>
              501(c)(3) Application Builder
            </div>
          </div>
        </div>
        <div style={{ fontSize: 13, color: MUTE, display: "flex", gap: 6, alignItems: "center" }}>
          <Sparkles size={14} color={GOLD} /> Powered by Claude
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer style={{ borderTop: `1px solid ${LINE}`, background: PAPER }}>
      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "20px 24px",
        fontSize: 12, color: MUTE, display: "flex", justifyContent: "space-between",
        flexWrap: "wrap", gap: 8 }}>
        <span>NonProfit Fast Track — a WILFLO Enterprises product · Prototype</span>
        <span>Generates drafts for review. Not legal or tax advice.</span>
      </div>
    </footer>
  );
}

// ── Landing ────────────────────────────────────────────────────────────────
function Landing({ onStart }) {
  return (
    <section style={{ paddingTop: 72 }}>
      <div className="nft-rise">
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8,
          background: PAPER, border: `1px solid ${LINE}`, borderRadius: 999,
          padding: "6px 14px", fontSize: 12.5, color: NAVY, marginBottom: 28 }}>
          <span style={{ width: 7, height: 7, borderRadius: 99, background: GREEN }} />
          No attorney. No accountant. No prior experience.
        </div>
        <h1 style={{ fontFamily: "'Fraunces', serif", fontWeight: 600,
          fontSize: "clamp(40px, 6vw, 68px)", lineHeight: 1.02, letterSpacing: "-0.02em",
          margin: "0 0 22px", maxWidth: 760 }}>
          Your 501(c)(3),
          <span style={{ color: GOLD, fontStyle: "italic" }}> built by AI</span> —
          in plain English.
        </h1>
        <p style={{ fontSize: 19, lineHeight: 1.55, color: MUTE, maxWidth: 600, margin: "0 0 36px" }}>
          Answer a few questions in everyday language. We turn your answers into
          IRS-compliant narrative, mission language, and the required charter
          clauses the IRS looks for — ready to file.
        </p>
        <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
          <Btn primary onClick={onStart}>
            Start your application <ArrowRight size={18} />
          </Btn>
          <div style={{ fontSize: 14, color: INK }}>
            <strong style={{ fontFamily: "'Fraunces', serif", fontSize: 18 }}>$699</strong>
            <span style={{ color: MUTE }}> one-time · or 4× $174.75</span>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
        gap: 16, marginTop: 64 }}>
        {[
          { i: <ShieldCheck size={20} color={GOLD} />, t: "Eligibility screener",
            d: "Auto-detects Form 1023 vs 1023-EZ from your size." },
          { i: <Sparkles size={20} color={GOLD} />, t: "AI narrative engine",
            d: "Plain answers become IRS-ready Part IV language." },
          { i: <FileText size={20} color={GOLD} />, t: "The required documents",
            d: "Mission, purpose clause, dissolution clause & more." },
        ].map((c, n) => (
          <div key={n} className="nft-rise" style={{ animationDelay: `${0.1 * n + 0.1}s`,
            background: PAPER, border: `1px solid ${LINE}`, borderRadius: 14, padding: 22 }}>
            <div style={{ marginBottom: 12 }}>{c.i}</div>
            <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 6 }}>{c.t}</div>
            <div style={{ fontSize: 14, color: MUTE, lineHeight: 1.5 }}>{c.d}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── Stage progress bar ───────────────────────────────────────────────────────
function Stages({ active }) {
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 36 }}>
      {STAGES.map((s, i) => {
        const on = i === active, done = i < active;
        return (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 8,
            padding: "7px 12px", borderRadius: 999, fontSize: 12.5,
            background: on ? INK : done ? GOLD_SOFT : PAPER,
            color: on ? CREAM : done ? NAVY : MUTE,
            border: `1px solid ${on ? INK : LINE}`, fontWeight: on ? 600 : 500 }}>
            <span style={{ width: 17, height: 17, borderRadius: 99, fontSize: 10,
              display: "grid", placeItems: "center", fontWeight: 700,
              background: on ? GOLD : done ? GREEN : "transparent",
              color: on ? INK : done ? "#fff" : MUTE,
              border: done || on ? "none" : `1px solid ${LINE}` }}>
              {done ? <Check size={11} /> : i + 1}
            </span>
            {s}
          </div>
        );
      })}
    </div>
  );
}

// ── Eligibility ──────────────────────────────────────────────────────────────
function Eligibility({ elig, setElig, form, onBack, onNext }) {
  const ready = elig.type && elig.receipts && elig.assets;
  return (
    <Panel title="Eligibility check" stage={0}
      sub="Two minutes. We figure out which IRS form fits your organization.">
      <Q label="What kind of organization are you forming?">
        <Choices value={elig.type} onChange={(v) => setElig({ ...elig, type: v })}
          options={[
            ["charity", "Public charity / nonprofit"],
            ["foundation", "Private foundation"],
            ["church", "Church / ministry"],
            ["school", "School / educational"],
          ]} />
      </Q>
      <Q label="Will your gross receipts stay under $50,000 a year for the next 3 years?">
        <Choices value={elig.receipts} onChange={(v) => setElig({ ...elig, receipts: v })}
          options={[["yes", "Yes, under $50k"], ["no", "No, $50k or more"]]} />
      </Q>
      <Q label="Are your total assets under $250,000?">
        <Choices value={elig.assets} onChange={(v) => setElig({ ...elig, assets: v })}
          options={[["yes", "Yes, under $250k"], ["no", "No, $250k or more"]]} />
      </Q>

      {ready && (
        <div className="nft-rise" style={{ marginTop: 8, marginBottom: 8,
          background: form.code === "1023-EZ" ? "#EAF5EF" : "#FBF4E6",
          border: `1px solid ${form.code === "1023-EZ" ? "#BBE0CC" : GOLD_SOFT}`,
          borderRadius: 14, padding: 20 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <div style={{ marginTop: 2 }}>
              {form.code === "1023-EZ"
                ? <Check size={20} color={GREEN} />
                : <FileText size={20} color={GOLD} />}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
                Recommended: IRS Form {form.code}
              </div>
              <div style={{ fontSize: 14, color: NAVY, lineHeight: 1.55 }}>{form.why}</div>
              <div style={{ fontSize: 12.5, color: MUTE, marginTop: 8 }}>
                IRS filing fee: {form.fee} (paid directly to the IRS, separate from this product)
              </div>
            </div>
          </div>
        </div>
      )}

      <NavRow onBack={onBack} backLabel="Back"
        next={<Btn primary disabled={!ready} onClick={onNext}>
          Continue <ArrowRight size={18} /></Btn>} />
    </Panel>
  );
}

// ── Profile intake ─────────────────────────────────────────────────────────
function Profile({ profile, setProfile, form, error, onBack, onGenerate }) {
  const set = (k) => (e) => setProfile({ ...profile, [k]: e.target.value });
  const ready = profile.name && profile.state && profile.purpose &&
    profile.serve && profile.activities && profile.funding;
  return (
    <Panel title="Tell us about your organization" stage={1}
      sub="Just write like you'd explain it to a friend. The AI handles the legal language.">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Field label="Organization name" half>
          <input style={inputStyle} value={profile.name} onChange={set("name")}
            placeholder="e.g. Hope Rising Community Fund" />
        </Field>
        <Field label="State of formation" half>
          <input style={inputStyle} value={profile.state} onChange={set("state")}
            placeholder="e.g. Ohio" />
        </Field>
      </div>
      <Field label="In your own words, what is your nonprofit's purpose?">
        <textarea style={areaStyle} rows={2} value={profile.purpose} onChange={set("purpose")}
          placeholder="What change do you want to make and why?" />
      </Field>
      <Field label="Who do you serve — who benefits from your work?">
        <textarea style={areaStyle} rows={2} value={profile.serve} onChange={set("serve")}
          placeholder="e.g. low-income families in Hamilton County, Ohio" />
      </Field>
      <Field label="What are your main activities or programs?">
        <textarea style={areaStyle} rows={3} value={profile.activities} onChange={set("activities")}
          placeholder="List the actual things you'll do day to day." />
      </Field>
      <Field label="How will you be funded?">
        <textarea style={areaStyle} rows={2} value={profile.funding} onChange={set("funding")}
          placeholder="e.g. donations, grants, fundraising events, membership" />
      </Field>

      {error && (
        <div style={{ display: "flex", gap: 8, alignItems: "center", color: "#B23B3B",
          fontSize: 13.5, marginTop: 4 }}>
          <AlertTriangle size={15} /> {error}
        </div>
      )}

      <NavRow onBack={onBack} backLabel="Back"
        next={<Btn primary disabled={!ready} onClick={onGenerate}>
          <Sparkles size={17} /> Generate my IRS documents
        </Btn>} />
    </Panel>
  );
}

// ── Generating ───────────────────────────────────────────────────────────────
function Generating() {
  return (
    <div style={{ paddingTop: 120, textAlign: "center" }}>
      <Loader2 size={42} color={GOLD} className="nft-spin" style={{ margin: "0 auto" }} />
      <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 28, marginTop: 24,
        marginBottom: 8, fontWeight: 600 }}>
        Drafting your application…
      </h2>
      <p style={{ color: MUTE, fontSize: 15 }}>
        Translating your answers into IRS-compliant language. This takes a few seconds.
      </p>
    </div>
  );
}

// ── Results ──────────────────────────────────────────────────────────────────
function Results({ result, profile, form, onNavigate, onRestart }) {
  const docs = [
    { icon: <ScrollText size={18} />, title: "Mission Statement", body: result.missionStatement },
    { icon: <FileText size={18} />, title: `Form ${form.code} — Narrative of Activities (Part IV)`,
      body: result.narrativePartIV },
    { icon: <Building2 size={18} />, title: "Articles of Incorporation — 501(c)(3) Purpose Clause",
      body: result.purposeClause },
    { icon: <Building2 size={18} />, title: "Articles of Incorporation — Dissolution Clause",
      body: result.dissolutionClause },
  ];
  return (
    <section style={{ paddingTop: 56 }}>
      <div className="nft-rise" style={{ display: "flex", alignItems: "center", gap: 12,
        marginBottom: 8 }}>
        <Check size={22} color={GREEN} />
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 34, fontWeight: 600,
          margin: 0, letterSpacing: "-0.01em" }}>
          {profile.name} — draft generated
        </h2>
      </div>
      <p style={{ color: MUTE, fontSize: 15, marginBottom: 32, maxWidth: 640 }}>
        Here's your AI-drafted document package for Form {form.code}. Copy any section,
        review it, and refine before filing. Remaining stages unlock the financial
        module, governance docs, and submission guide.
      </p>

      {result.activities?.length > 0 && (
        <DocCard icon={<Sparkles size={18} />} title="Specific Activities (IRS detail)">
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {result.activities.map((a, i) => (
              <li key={i} style={{ marginBottom: 10 }}>
                <strong>{a.title}.</strong>{" "}
                <span style={{ color: NAVY }}>{a.description}</span>
              </li>
            ))}
          </ul>
        </DocCard>
      )}

      {docs.map((d, i) => (
        <DocCard key={i} icon={d.icon} title={d.title} body={d.body} copyable />
      ))}

      {/* Next stages — now clickable */}
      <div style={{ marginTop: 28, display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12 }}>
        {[
          ["financials", "Financial Module", "3-year projected budget"],
          ["governance", "Governance & Bylaws", "Bylaws + conflict policy"],
          ["submission", "Submission Guide", "Your step-by-step filing plan"],
        ].map(([key, t, d]) => (
          <button key={key} onClick={() => onNavigate(key)} style={{
            textAlign: "left", border: `1px solid ${LINE}`, borderRadius: 12,
            padding: 16, background: PAPER, cursor: "pointer", fontFamily: "inherit",
            display: "flex", gap: 11, alignItems: "flex-start", transition: "all .15s" }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = GOLD;
              e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = LINE;
              e.currentTarget.style.transform = "none"; }}>
            <span style={{ color: GOLD, marginTop: 1 }}><ArrowRight size={16} /></span>
            <span>
              <span style={{ display: "block", fontSize: 14.5, fontWeight: 600, color: INK }}>{t}</span>
              <span style={{ display: "block", fontSize: 12.5, color: MUTE, marginTop: 2 }}>{d}</span>
            </span>
          </button>
        ))}
      </div>

      <div style={{ marginTop: 36, display: "flex", gap: 12 }}>
        <Btn onClick={onRestart}><ArrowLeft size={16} /> Start over</Btn>
      </div>
    </section>
  );
}

function DocCard({ icon, title, body, children, copyable }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(body || "").then(() => {
      setCopied(true); setTimeout(() => setCopied(false), 1600);
    });
  };
  return (
    <div className="nft-rise" style={{ background: PAPER, border: `1px solid ${LINE}`,
      borderRadius: 14, padding: 22, marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
        gap: 12, marginBottom: 12 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", color: NAVY }}>
          <span style={{ color: GOLD }}>{icon}</span>
          <span style={{ fontWeight: 600, fontSize: 15.5, color: INK }}>{title}</span>
        </div>
        {copyable && (
          <button onClick={copy} style={{ display: "flex", gap: 6, alignItems: "center",
            background: copied ? "#EAF5EF" : CREAM, border: `1px solid ${LINE}`,
            borderRadius: 8, padding: "6px 11px", fontSize: 12.5, cursor: "pointer",
            color: copied ? GREEN : NAVY, fontFamily: "inherit" }}>
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>
      {body && (
        <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65, color: NAVY,
          whiteSpace: "pre-wrap" }}>{body}</p>
      )}
      {children}
    </div>
  );
}

// ── Module: shared loading / error ───────────────────────────────────────────
function ModuleLoading({ label }) {
  return (
    <div style={{ padding: "56px 0", textAlign: "center" }}>
      <Loader2 size={34} color={GOLD} className="nft-spin" style={{ margin: "0 auto" }} />
      <p style={{ color: MUTE, marginTop: 16, fontSize: 14.5 }}>{label}</p>
    </div>
  );
}
function ModuleError({ error, onRetry }) {
  return (
    <div style={{ padding: "24px 0" }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", color: "#B23B3B",
        fontSize: 14, marginBottom: 16 }}>
        <AlertTriangle size={16} /> {error}
      </div>
      <Btn primary onClick={onRetry}><RefreshCw size={16} /> Retry</Btn>
    </div>
  );
}

const fmt = (n) => (Number(n) || 0).toLocaleString("en-US");
const cellStyle = {
  padding: "6px 8px", borderRadius: 7, border: `1px solid ${LINE}`, background: CREAM,
  color: INK, fontSize: 13.5, fontFamily: "'Archivo', sans-serif", outline: "none",
};

// ── Module: Financials ───────────────────────────────────────────────────────
function Financials({ data, loading, error, onRetry, onBack }) {
  const [rev, setRev] = useState([]);
  const [exp, setExp] = useState([]);
  useEffect(() => { if (data) { setRev(data.revenues || []); setExp(data.expenses || []); } }, [data]);

  const years = ["y1", "y2", "y3"];
  const sum = (list, y) => list.reduce((a, r) => a + (Number(r[y]) || 0), 0);
  const edit = (which, i, field, val) => {
    const v = field === "label" ? val : (val === "" ? "" : Number(val));
    const setter = which === "rev" ? setRev : setExp;
    const list = which === "rev" ? rev : exp;
    setter(list.map((r, idx) => (idx === i ? { ...r, [field]: v } : r)));
  };
  const copyStatement = () => {
    const L = ["PROJECTED STATEMENT OF REVENUES & EXPENSES (Years 1 / 2 / 3)", "", "REVENUES"];
    rev.forEach((r) => L.push(`  ${r.label}: ${fmt(r.y1)} / ${fmt(r.y2)} / ${fmt(r.y3)}`));
    L.push(`  TOTAL REVENUE: ${fmt(sum(rev, "y1"))} / ${fmt(sum(rev, "y2"))} / ${fmt(sum(rev, "y3"))}`, "", "EXPENSES");
    exp.forEach((r) => L.push(`  ${r.label}: ${fmt(r.y1)} / ${fmt(r.y2)} / ${fmt(r.y3)}`));
    L.push(`  TOTAL EXPENSE: ${fmt(sum(exp, "y1"))} / ${fmt(sum(exp, "y2"))} / ${fmt(sum(exp, "y3"))}`);
    navigator.clipboard?.writeText(L.join("\n"));
  };

  return (
    <Panel title="Financial module" stage={3}
      sub="An AI-proposed 3-year projected budget for the Form 1023 Financial Data section. Every figure is editable.">
      {loading && <ModuleLoading label="Projecting your 3-year budget…" />}
      {!loading && error && <ModuleError error={error} onRetry={onRetry} />}
      {!loading && !error && data && (
        <>
          {data.assumptions && (
            <p style={{ fontSize: 13.5, color: MUTE, marginTop: -8, marginBottom: 18 }}>
              <strong style={{ color: NAVY }}>Basis:</strong> {data.assumptions}
            </p>
          )}
          <BudgetTable title="Revenues" rows={rev} which="rev" edit={edit} years={years} sum={sum} accent={GREEN} />
          <BudgetTable title="Expenses" rows={exp} which="exp" edit={edit} years={years} sum={sum} accent="#B23B3B" />
          <NetRow rev={rev} exp={exp} sum={sum} years={years} />
          <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
            <Btn onClick={onBack}><ArrowLeft size={16} /> Back</Btn>
            <Btn primary onClick={copyStatement}><Copy size={16} /> Copy statement</Btn>
          </div>
        </>
      )}
    </Panel>
  );
}

function BudgetTable({ title, rows, which, edit, years, sum, accent }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ fontWeight: 700, fontSize: 12.5, color: accent, marginBottom: 10,
        textTransform: "uppercase", letterSpacing: "0.06em" }}>{title}</div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5, minWidth: 460 }}>
          <thead>
            <tr style={{ color: MUTE }}>
              <th style={{ textAlign: "left", padding: "6px 8px", fontWeight: 600 }}>Line item</th>
              <th style={{ textAlign: "right", padding: "6px 8px", fontWeight: 600 }}>Year 1</th>
              <th style={{ textAlign: "right", padding: "6px 8px", fontWeight: 600 }}>Year 2</th>
              <th style={{ textAlign: "right", padding: "6px 8px", fontWeight: 600 }}>Year 3</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} style={{ borderTop: `1px solid ${LINE}` }}>
                <td style={{ padding: "4px 8px" }}>
                  <input value={r.label} onChange={(e) => edit(which, i, "label", e.target.value)}
                    style={{ ...cellStyle, textAlign: "left", width: "100%" }} />
                </td>
                {years.map((y) => (
                  <td key={y} style={{ padding: "4px 8px", textAlign: "right" }}>
                    <input type="number" value={r[y]} onChange={(e) => edit(which, i, y, e.target.value)}
                      style={{ ...cellStyle, textAlign: "right", width: 92 }} />
                  </td>
                ))}
              </tr>
            ))}
            <tr style={{ borderTop: `2px solid ${LINE}`, fontWeight: 700 }}>
              <td style={{ padding: "9px 8px" }}>Total</td>
              {years.map((y) => (
                <td key={y} style={{ padding: "9px 8px", textAlign: "right" }}>{fmt(sum(rows, y))}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function NetRow({ rev, exp, sum, years }) {
  return (
    <div style={{ background: INK, color: CREAM, borderRadius: 12, padding: "14px 18px",
      display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
      <span style={{ fontWeight: 600, fontSize: 14, display: "flex", gap: 8, alignItems: "center" }}>
        <DollarSign size={16} color={GOLD} /> Net surplus / (deficit)
      </span>
      <span style={{ display: "flex", gap: 22 }}>
        {years.map((y, i) => {
          const net = sum(rev, y) - sum(exp, y);
          return (
            <span key={y} style={{ textAlign: "right" }}>
              <span style={{ color: GOLD_SOFT, fontSize: 11, display: "block" }}>Year {i + 1}</span>
              <span style={{ fontWeight: 700, fontSize: 15, color: net >= 0 ? "#7FD1A8" : "#F0A6A6" }}>
                {net < 0 ? "(" : ""}{fmt(Math.abs(net))}{net < 0 ? ")" : ""}
              </span>
            </span>
          );
        })}
      </span>
    </div>
  );
}

// ── Module: Governance ───────────────────────────────────────────────────────
function Governance({ data, loading, error, onRetry, onBack }) {
  return (
    <Panel title="Governance & bylaws" stage={4}
      sub="AI-drafted starter bylaws and a conflict-of-interest policy modeled on the IRS Form 1023 Appendix A sample.">
      {loading && <ModuleLoading label="Drafting your bylaws and policies…" />}
      {!loading && error && <ModuleError error={error} onRetry={onRetry} />}
      {!loading && !error && data && (
        <>
          {(data.bylaws || []).map((b, i) => (
            <DocCard key={i} icon={<Scale size={18} />} title={b.article} body={b.text} copyable />
          ))}
          {data.conflictPolicy && (
            <DocCard icon={<ShieldCheck size={18} />} title="Conflict of Interest Policy"
              body={data.conflictPolicy} copyable />
          )}
          <div style={{ marginTop: 20 }}>
            <Btn onClick={onBack}><ArrowLeft size={16} /> Back</Btn>
          </div>
        </>
      )}
    </Panel>
  );
}

// ── Module: Submission guide (no API — personalized checklist) ────────────────
function Submission({ profile, form, onBack }) {
  const steps = [
    { done: true, t: `Incorporate ${profile.name || "your nonprofit"} in ${profile.state || "your state"}`,
      d: `File Articles of Incorporation with the ${profile.state || "state"} Secretary of State — include the 501(c)(3) purpose clause and dissolution clause we drafted.` },
    { done: false, t: "Get your EIN (free)",
      d: "Apply directly at IRS.gov. It's free and instant — never pay a third party for this." },
    { done: true, t: "Adopt bylaws & conflict-of-interest policy",
      d: "Use the governance drafts, hold an organizational meeting, and record the minutes." },
    { done: true, t: "Attach your 3-year projected budget",
      d: "Pull the figures from the Financial Module into the Financial Data section." },
    { done: false, t: `Complete IRS Form ${form.code} on Pay.gov`,
      d: `Paste in the AI-generated narrative, mission, and clauses. ${form.code === "1023-EZ" ? "The EZ is a shorter online form." : "The full 1023 asks for the detailed narrative and financials."}` },
    { done: false, t: `Pay the IRS filing fee — ${form.fee}`,
      d: "Paid on Pay.gov at submission. This is separate from NonProfit Fast Track." },
    { done: false, t: "Submit & track your determination",
      d: `Approval typically takes 2–6 months${form.code === "1023" ? " for the full 1023" : ""}. Keep your confirmation number safe.` },
  ];
  return (
    <Panel title="Submission guide" stage={7}
      sub={`Your personalized path to filing Form ${form.code}. Green checks are documents this app already drafted for you.`}>
      <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {steps.map((s, i) => (
          <li key={i} style={{ display: "flex", gap: 14, paddingBottom: 18 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span style={{ width: 30, height: 30, borderRadius: 99, flexShrink: 0,
                display: "grid", placeItems: "center", background: s.done ? GREEN : INK,
                color: s.done ? "#fff" : GOLD, fontWeight: 700, fontSize: 13 }}>
                {s.done ? <Check size={15} /> : i + 1}
              </span>
              {i < steps.length - 1 && <span style={{ width: 2, flex: 1, background: LINE, marginTop: 4 }} />}
            </div>
            <div style={{ paddingTop: 3 }}>
              <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 3 }}>
                {s.t}
                {s.done && <span style={{ fontSize: 10.5, color: GREEN, marginLeft: 8,
                  fontWeight: 700, letterSpacing: "0.05em" }}>DRAFTED</span>}
              </div>
              <div style={{ fontSize: 13.5, color: MUTE, lineHeight: 1.55 }}>{s.d}</div>
            </div>
          </li>
        ))}
      </ol>
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 8,
        marginBottom: 18, fontSize: 12.5, color: MUTE }}>
        <ClipboardCheck size={15} color={GOLD} />
        Tip: complete steps in order — the state incorporation must clear before the IRS will grant exemption.
      </div>
      <Btn onClick={onBack}><ArrowLeft size={16} /> Back</Btn>
    </Panel>
  );
}

// ── Shared UI bits ───────────────────────────────────────────────────────────
function Panel({ title, sub, stage, children }) {
  return (
    <section style={{ paddingTop: 48 }}>
      <Stages active={stage} />
      <div className="nft-rise" style={{ background: PAPER, border: `1px solid ${LINE}`,
        borderRadius: 18, padding: "34px 34px 28px", boxShadow: "0 1px 0 rgba(11,27,51,0.04)" }}>
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 30, fontWeight: 600,
          margin: "0 0 8px", letterSpacing: "-0.01em" }}>{title}</h2>
        {sub && <p style={{ color: MUTE, fontSize: 15, margin: "0 0 28px" }}>{sub}</p>}
        {children}
      </div>
    </section>
  );
}

function Q({ label, children }) {
  return (
    <div style={{ marginBottom: 26 }}>
      <div style={{ fontWeight: 600, fontSize: 15.5, marginBottom: 12 }}>{label}</div>
      {children}
    </div>
  );
}

function Choices({ value, onChange, options }) {
  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
      {options.map(([v, label]) => {
        const on = value === v;
        return (
          <button key={v} onClick={() => onChange(v)} style={{
            padding: "11px 16px", borderRadius: 10, cursor: "pointer", fontSize: 14,
            fontFamily: "inherit", fontWeight: on ? 600 : 500,
            background: on ? INK : CREAM, color: on ? CREAM : INK,
            border: `1px solid ${on ? INK : LINE}`, transition: "all .15s" }}>
            {label}
          </button>
        );
      })}
    </div>
  );
}

function Field({ label, children, half }) {
  return (
    <div style={{ marginBottom: 18, gridColumn: half ? "auto" : "1 / -1" }}>
      <label style={{ display: "block", fontWeight: 600, fontSize: 14, marginBottom: 7 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%", boxSizing: "border-box", padding: "11px 14px", borderRadius: 10,
  border: `1px solid ${LINE}`, fontSize: 14.5, fontFamily: "'Archivo', sans-serif",
  background: CREAM, color: INK, outline: "none",
};
const areaStyle = { ...inputStyle, resize: "vertical", lineHeight: 1.5 };

function NavRow({ onBack, backLabel, next }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
      marginTop: 28, paddingTop: 22, borderTop: `1px solid ${LINE}` }}>
      <Btn onClick={onBack}><ArrowLeft size={16} /> {backLabel}</Btn>
      {next}
    </div>
  );
}

function Btn({ children, onClick, primary, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      display: "inline-flex", alignItems: "center", gap: 8, cursor: disabled ? "not-allowed" : "pointer",
      padding: "13px 22px", borderRadius: 11, fontSize: 15, fontWeight: 600,
      fontFamily: "'Archivo', sans-serif", transition: "all .15s",
      border: primary ? "none" : `1px solid ${LINE}`,
      background: primary ? (disabled ? "#9aa3b0" : INK) : "transparent",
      color: primary ? CREAM : INK, opacity: disabled && !primary ? 0.45 : 1,
      boxShadow: primary && !disabled ? `0 2px 0 ${GOLD}` : "none",
    }}>
      {children}
    </button>
  );
}

function StyleTag() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500;1,9..144,600&family=Archivo:wght@400;500;600;700&display=swap');
      * { box-sizing: border-box; }
      textarea, input { font-family: 'Archivo', sans-serif; }
      textarea:focus, input:focus { border-color: ${GOLD} !important; }
      .nft-rise { animation: nftRise .55s cubic-bezier(.2,.7,.2,1) both; }
      @keyframes nftRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
      .nft-spin { animation: nftSpin 1s linear infinite; }
      @keyframes nftSpin { to { transform: rotate(360deg); } }
    `}</style>
  );
}

// ── Logic: form determination ────────────────────────────────────────────────
function determineForm(elig) {
  if (elig.type === "foundation") {
    return { code: "1023", fee: "$600",
      why: "Private foundations must use the full Form 1023 — they're not eligible for the streamlined EZ version." };
  }
  if (elig.type === "church") {
    return { code: "1023", fee: "$600",
      why: "Churches aren't required to apply, but filing the full Form 1023 gives you an official determination letter that donors and grantmakers ask for." };
  }
  if (elig.receipts === "yes" && elig.assets === "yes") {
    return { code: "1023-EZ", fee: "$275",
      why: "You qualify for the streamlined Form 1023-EZ — shorter, cheaper, and faster to approve for smaller organizations." };
  }
  return { code: "1023", fee: "$600",
    why: "Your size puts you over the EZ thresholds, so the full Form 1023 applies. We'll handle the longer narrative for you." };
}

// ── Logic: Claude API call (the AI-native core) ──────────────────────────────
async function callClaude(profile, form) {
  const prompt = `You are a U.S. nonprofit formation specialist. Generate IRS-compliant draft language for an organization applying for 501(c)(3) tax-exempt status using Form ${form.code}.

ORGANIZATION INPUT (plain language from the applicant):
- Name: ${profile.name}
- State of formation: ${profile.state}
- Purpose (their words): ${profile.purpose}
- Who they serve: ${profile.serve}
- Main activities: ${profile.activities}
- Funding: ${profile.funding}

Return ONLY valid JSON (no markdown, no preamble, keep it compact) with exactly these keys:
{
  "missionStatement": "1-2 sentences, polished, under 35 words",
  "narrativePartIV": "IRS Form 1023 Part IV narrative of activities, 2 short paragraphs, under 130 words total, formal third person describing what the organization does, for whom, and how it furthers an exempt purpose",
  "activities": [
    {"title": "short label", "description": "under 25 words, concrete"},
    {"title": "short label", "description": "under 25 words, concrete"},
    {"title": "short label", "description": "under 25 words, concrete"}
  ],
  "purposeClause": "A 501(c)(3) purpose clause for the Articles of Incorporation limiting the org to exempt purposes under section 501(c)(3), incorporating their mission; under 55 words",
  "dissolutionClause": "A compliant dissolution clause stating assets distribute to another 501(c)(3) or government for public purpose upon dissolution; under 55 words"
}`;

  return claudeJSON(prompt);
}

// Shared low-level call → raw text. Calls our serverless proxy (/api/generate),
// which holds the Anthropic API key on the backend. No key ever lives in the browser.
async function claudeRaw(prompt, maxTokens = 1500) {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, max_tokens: maxTokens }),
  });
  let data;
  try { data = await res.json(); }
  catch { throw new Error(`The service returned an unreadable response (status ${res.status}). Tap retry.`); }
  if (!res.ok || data?.error) {
    throw new Error(data?.error || `Request failed (status ${res.status}). Tap retry.`);
  }
  return data.text || "";
}

// Raw text → parsed JSON, repairing common model mistakes
async function claudeJSON(prompt, maxTokens = 1500) {
  const text = await claudeRaw(prompt, maxTokens);
  const clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (end === -1) throw new Error("Response was cut off before it finished (truncated). Tap retry.");
  if (start === -1 || end <= start) throw new Error("No JSON object found in the response. Tap retry.");
  let raw = clean.slice(start, end + 1).replace(/\$/g, "");      // strip dollar signs
  let prev;
  do { prev = raw; raw = raw.replace(/(\d),(\d)/, "$1$2"); } while (raw !== prev); // thousands commas
  raw = raw.replace(/,(\s*[}\]])/g, "$1");                       // trailing commas before } or ]
  try {
    return JSON.parse(raw);
  } catch (e) {
    const tail = raw.slice(-60).replace(/\s+/g, " ");
    throw new Error(`Parse failed: ${e.message}. Draft ended with: …${tail}`);
  }
}

// Financial module — propose a 3-year projected Statement of Revenues & Expenses.
// Uses a pipe-delimited text format (not JSON) — far more robust for tabular numbers.
async function callFinancials(profile, form) {
  const prompt = `You are a nonprofit budget specialist. Propose a realistic 3-year projected Statement of Revenues and Expenses for an organization applying for 501(c)(3) status (IRS Form ${form.code}, Financial Data section).

ORGANIZATION:
- Name: ${profile.name}
- Purpose: ${profile.purpose}
- Who they serve: ${profile.serve}
- Activities: ${profile.activities}
- Funding sources: ${profile.funding}

Assume a small-to-modest startup nonprofit. Year 1 modest, growing in years 2-3.

Return your answer in EXACTLY this plain-text format and nothing else. Use whole-dollar integers with NO dollar signs and NO commas. Do not use the pipe character inside a label.

ASSUMPTIONS: <one sentence basis for the projections>
REVENUES
<source label> | <year1> | <year2> | <year3>
<source label> | <year1> | <year2> | <year3>
EXPENSES
<category label> | <year1> | <year2> | <year3>
<category label> | <year1> | <year2> | <year3>

Provide 4-5 revenue lines reflecting their funding sources, and 5-6 expense lines (program costs, salaries or stipends, occupancy, supplies, insurance, administration).`;
  const text = await claudeRaw(prompt, 1500);
  return parseBudget(text);
}

function parseBudget(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const num = (s) => Number(String(s).replace(/[^0-9.\-]/g, "")) || 0;
  let section = null, assumptions = "";
  const revenues = [], expenses = [];
  for (const line of lines) {
    const up = line.toUpperCase();
    if (up.startsWith("ASSUMPTIONS")) { assumptions = line.replace(/^assumptions:?\s*/i, ""); continue; }
    if (up.startsWith("REVENUE")) { section = "rev"; continue; }
    if (up.startsWith("EXPENSE")) { section = "exp"; continue; }
    if (!line.includes("|")) continue;
    const p = line.split("|").map((x) => x.trim());
    if (p.length < 4) continue;
    const row = { label: p[0], y1: num(p[1]), y2: num(p[2]), y3: num(p[3]) };
    if (section === "rev") revenues.push(row);
    else if (section === "exp") expenses.push(row);
  }
  if (!revenues.length && !expenses.length) {
    throw new Error("Couldn't read the budget rows. Tap retry.");
  }
  return { assumptions, revenues, expenses };
}

// Governance module — bylaws skeleton + conflict of interest policy
async function callGovernance(profile, form) {
  const prompt = `You are a nonprofit governance specialist. Draft starter governance documents for a 501(c)(3) organization.

ORGANIZATION:
- Name: ${profile.name}
- State: ${profile.state}
- Purpose: ${profile.purpose}

Return ONLY valid JSON (no markdown), compact:
{
  "bylaws": [
    {"article":"Article I — Name and Purpose","text":"under 45 words"},
    {"article":"Article II — Membership","text":"under 45 words"},
    {"article":"Article III — Board of Directors","text":"under 45 words"},
    {"article":"Article IV — Officers","text":"under 45 words"},
    {"article":"Article V — Meetings","text":"under 45 words"},
    {"article":"Article VI — Committees","text":"under 40 words"},
    {"article":"Article VII — Conflicts of Interest","text":"under 40 words"},
    {"article":"Article VIII — Amendments and Dissolution","text":"under 45 words"}
  ],
  "conflictPolicy": "a conflict of interest policy summary aligned with the IRS Form 1023 Appendix A sample, under 85 words"
}
Incorporate the organization name and ${profile.state} law references generically.`;
  return claudeJSON(prompt);
}
