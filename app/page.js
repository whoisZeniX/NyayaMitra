"use client";
import { useState, useRef } from "react";


const DOC_TYPES = [
  { id: "rent", label: "🏠 Rent Agreement" },
  { id: "employment", label: "💼 Employment Contract" },
  { id: "fir", label: "📋 FIR / Complaint" },
  { id: "loan", label: "🏦 Loan Agreement" },
  { id: "other", label: "📄 Other Document" },
];


const LANGUAGES = [
  { id: "english", label: "English" },
  { id: "hindi", label: "हिन्दी" },
  { id: "urdu", label: "اردو" },
];


const SEV = {
  exploitative: { label: "⛔ EXPLOITATIVE", cls: "exploitative" },
  caution: { label: "⚠️ CAUTION", cls: "caution" },
  safe: { label: "✅ SAFE", cls: "safe" },
  info: { label: "ℹ️ INFO", cls: "info" },
};


function ClauseCard({ clause, index, docText, language }) {
  const [response, setResponse] = useState(null);
  const [genLoading, setGenLoading] = useState(false);
  const sev = SEV[clause.severity] || SEV.info;

  async function generateResponse() {
    setGenLoading(true);
    try {
      const res = await fetch("/api/generate-response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clause: clause.explanation, documentContext: docText, language }),
      });
      const data = await res.json();
      setResponse(data.response || "Could not generate response.");
    } catch {
      setResponse("Error generating response. Please try again.");
    }
    setGenLoading(false);
  }

  return (
    <div className={`clause-card ${sev.cls}`}>
      <div className="clause-top">
        <span className="severity-tag">{sev.label}</span>
        <span className="clause-num">#{index + 1}</span>
      </div>

      <h4>{clause.title}</h4>
      <p className="explanation">{clause.explanation}</p>

      {clause.legalReference && (
        <div className="legal-ref">
          📜 {clause.legalReference}
        </div>
      )}

      {(clause.severity === "exploitative" || clause.severity === "caution") && !response && (
        <button
          className="btn-respond"
          onClick={generateResponse}
          disabled={genLoading}
        >
          {genLoading ? "Generating..." : "📝 Generate Legal Response Letter"}
        </button>
      )}

      {response && (
        <div className="response-box">
          <h5>✉️ Legal Response Letter</h5>
          <pre>{response}</pre>
        </div>
      )}
    </div>
  );
}


export default function Home() {
  const [docType, setDocType] = useState("rent");
  const [language, setLanguage] = useState("english");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const fileRef = useRef(null);
  const resultRef = useRef(null);

  function readFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => setText(e.target.result);
    reader.readAsText(file);
  }

  async function analyze() {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: `Document Type: ${docType}\n\n${text}`,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setAnalysis(data);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth" }), 200);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }

  const dangerous = analysis?.clauses?.filter(c => c.severity === "exploitative").length || 0;
  const cautious = analysis?.clauses?.filter(c => c.severity === "caution").length || 0;
  const safe = analysis?.clauses?.filter(c => c.severity === "safe").length || 0;

  return (
    <>

      <nav className="navbar">
        <a href="#" className="navbar-brand">
          ⚖️ NyayaMitra <span>न्यायमित्र</span>
        </a>
        <div className="navbar-links">
          <a href="#upload">Analyze</a>
          <a href="#features">Features</a>
        </div>
      </nav>


      <section className="hero">
        <div className="hero-badge">
          <span className="dot" /> AI-Powered Legal Analysis
        </div>
        <h1>
          Your AI <span className="gold">Legal Shield</span><br />
          for the <span className="gold">Powerless</span>
        </h1>
        <p>
          Upload any legal document — rent agreement, employment contract, FIR —
          and AI explains it in simple language, highlights unfair clauses, and tells you your rights.
        </p>
        <a href="#upload" className="btn-primary">⚖️ Analyze Your Document</a>
      </section>


      <div className="stats">
        {[
          { n: "80%", l: "Indians can't afford a lawyer" },
          { n: "1:1000", l: "Lawyer to citizen ratio" },
          { n: "3.5 Cr", l: "Pending court cases in India" },
          { n: "70%", l: "Don't know their legal rights" },
        ].map((s, i) => (
          <div className="stat-card" key={i}>
            <div className="num">{s.n}</div>
            <div className="lbl">{s.l}</div>
          </div>
        ))}
      </div>


      <section className="upload-section" id="upload">
        <h2 className="section-title">Analyze Your <span style={{ color: "#f5c518" }}>Document</span></h2>
        <p className="section-sub">Paste or upload your legal document below</p>


        <div className="tabs">
          {DOC_TYPES.map(d => (
            <button
              key={d.id}
              className={`tab-btn ${docType === d.id ? "active" : ""}`}
              onClick={() => setDocType(d.id)}
            >
              {d.label}
            </button>
          ))}
        </div>


        <div className="lang-tabs">
          {LANGUAGES.map(l => (
            <button
              key={l.id}
              className={`lang-btn ${language === l.id ? "active" : ""}`}
              onClick={() => setLanguage(l.id)}
            >
              {l.label}
            </button>
          ))}
        </div>


        <div className="textarea-card">
          <textarea
            className="doc-textarea"
            placeholder="Paste your legal document here (rent agreement, contract, FIR, loan document...)&#10;&#10;Example: This agreement is made between Landlord A and Tenant B..."
            value={text}
            onChange={e => setText(e.target.value)}
          />
          <div className="textarea-footer">
            <button className="btn-upload-file" onClick={() => fileRef.current.click()}>
              📎 Upload .txt file
            </button>
            <input
              ref={fileRef} type="file" accept=".txt" hidden
              onChange={e => e.target.files[0] && readFile(e.target.files[0])}
            />
            <span className="char-count">{text.length} characters</span>
          </div>
        </div>

        {error && <div className="error-box">⚠️ {error}</div>}

        <button
          className={`btn-analyze ${text.trim() && !loading ? "ready" : "disabled"}`}
          onClick={analyze}
          disabled={!text.trim() || loading}
        >
          {loading ? (
            <><span className="spinner" /> Analyzing Document...</>
          ) : (
            "⚖️ Analyze Document"
          )}
        </button>
      </section>


      {loading && (
        <div className="loading-box" style={{ maxWidth: 860, margin: "0 auto 40px", padding: "0 20px" }}>
          <div style={{ padding: "50px 24px", borderRadius: 16, background: "rgba(14,25,48,0.4)", border: "1px solid rgba(255,255,255,0.06)", textAlign: "center" }}>
            <div className="spinner-lg" />
            <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>Analyzing Your Document...</h3>
            <p style={{ color: "rgba(232,238,255,0.45)", fontSize: 14 }}>
              AI is scanning for unfair clauses, legal issues, and your rights
            </p>
          </div>
        </div>
      )}


      {analysis && !loading && (
        <section className="results-section" ref={resultRef}>


          <div className="result-header">
            <h2 className="section-title">Analysis <span style={{ color: "#f5c518" }}>Complete</span></h2>
            <p style={{ color: "rgba(232,238,255,0.5)", fontSize: 14, marginTop: 8 }}>{analysis.summary}</p>
            <div className="score-row">
              {dangerous > 0 && <div className="score-pill danger">⛔ {dangerous} Exploitative</div>}
              {cautious > 0 && <div className="score-pill warn">⚠️ {cautious} Caution</div>}
              {safe > 0 && <div className="score-pill ok">✅ {safe} Safe</div>}
            </div>
          </div>


          {analysis.rights && (
            <div className="rights-box">
              <h3>⚖️ Your Legal Rights</h3>
              <p>{analysis.rights}</p>
            </div>
          )}


          <h3 className="clauses-title">
            Clause-by-Clause <span style={{ color: "#f5c518" }}>Analysis</span>
          </h3>
          <div className="clause-list">
            {analysis.clauses?.map((clause, i) => (
              <ClauseCard
                key={i}
                clause={clause}
                index={i}
                docText={text}
                language={language}
              />
            ))}
          </div>
        </section>
      )}


      <section className="features-section" id="features">
        <h2 className="section-title" style={{ textAlign: "center" }}>
          How NyayaMitra <span style={{ color: "#f5c518" }}>Protects You</span>
        </h2>
        <div className="features-grid">
          {[
            { icon: "🔍", title: "Clause Detection", desc: "AI identifies every clause and rates it: Exploitative, Caution, or Safe" },
            { icon: "⚖️", title: "Know Your Rights", desc: "Get your exact legal rights under Indian law with specific act citations" },
            { icon: "🌐", title: "Multilingual", desc: "Analysis in English, Hindi, or Urdu — justice shouldn't depend on language" },
            { icon: "📝", title: "Response Generator", desc: "AI drafts a formal legal response letter you can actually send" },
            { icon: "📜", title: "Law Citations", desc: "Every finding is backed by specific Indian legal provisions and acts" },
            { icon: "🔒", title: "100% Private", desc: "Your documents are never stored. All analysis happens in real-time." },
          ].map((f, i) => (
            <div className="feature-card" key={i}>
              <div className="icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>


      <footer className="footer">
        <div className="brand">⚖️ NyayaMitra — न्यायमित्र</div>
        <p style={{ marginTop: 8 }}>AI-Powered Legal Shield — Because justice shouldn't be a privilege.</p>
        <p style={{ marginTop: 4 }}>No documents are stored • Built with Gemini AI</p>
      </footer>
    </>
  );
}
