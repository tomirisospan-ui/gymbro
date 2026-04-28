import { useState, useRef } from "react";

const GOALS = [
  { id: "weight_loss", label: "Weight Loss", icon: "◎" },
  { id: "muscle_gain", label: "Muscle Gain", icon: "◈" },
  { id: "endurance", label: "Endurance", icon: "◉" },
  { id: "flexibility", label: "Flexibility", icon: "◌" },
  { id: "rehab", label: "Rehabilitation", icon: "◇" },
  { id: "general", label: "General Fitness", icon: "◆" },
];

const FITNESS_LEVELS = ["Beginner", "Intermediate", "Advanced"];

const fonts = `@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');`;

const styles = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0b0b0b; }
  .app { min-height: 100vh; background: #0b0b0b; color: #f0ede6; font-family: 'DM Sans', sans-serif; display: flex; flex-direction: column; align-items: center; }
  .header { width: 100%; padding: 24px 32px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #1e1e1e; }
  .logo { font-family: 'Barlow Condensed', sans-serif; font-size: 22px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #c8f542; }
  .logo span { color: #f0ede6; }
  .step-indicator { display: flex; gap: 8px; align-items: center; }
  .step-dot { width: 8px; height: 8px; border-radius: 50%; background: #2a2a2a; transition: all 0.3s; }
  .step-dot.active { background: #c8f542; transform: scale(1.4); }
  .step-dot.done { background: #4a5e1a; }
  .main { flex: 1; width: 100%; max-width: 640px; padding: 48px 24px; display: flex; flex-direction: column; }
  .section-label { font-family: 'Barlow Condensed', sans-serif; font-size: 12px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; color: #c8f542; margin-bottom: 12px; }
  .section-title { font-family: 'Barlow Condensed', sans-serif; font-size: 42px; font-weight: 800; text-transform: uppercase; line-height: 1.0; color: #f0ede6; margin-bottom: 8px; letter-spacing: 0.02em; }
  .section-sub { font-size: 14px; color: #6a6a5e; font-weight: 300; margin-bottom: 36px; line-height: 1.6; }
  .goals-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 28px; }
  .goal-chip { display: flex; align-items: center; gap: 10px; padding: 14px 16px; border: 1px solid #1e1e1e; border-radius: 10px; background: #111; cursor: pointer; transition: all 0.2s; font-size: 14px; color: #8a8a7e; user-select: none; }
  .goal-chip:hover { border-color: #2e2e2e; color: #c0bdb6; }
  .goal-chip.selected { border-color: #c8f542; background: #111e00; color: #c8f542; }
  .goal-icon { font-size: 16px; opacity: 0.7; }
  .field-group { margin-bottom: 20px; }
  .field-label { font-size: 12px; font-weight: 500; letter-spacing: 0.08em; color: #6a6a5e; text-transform: uppercase; margin-bottom: 8px; display: block; }
  .level-row { display: flex; gap: 8px; }
  .level-btn { flex: 1; padding: 10px; border: 1px solid #1e1e1e; border-radius: 8px; background: #111; color: #6a6a5e; font-size: 13px; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.2s; text-align: center; }
  .level-btn.selected { border-color: #c8f542; background: #111e00; color: #c8f542; }
  .field-row { display: flex; gap: 12px; }
  .field-row .field-group { flex: 1; }
  .text-input { width: 100%; padding: 11px 14px; background: #111; border: 1px solid #1e1e1e; border-radius: 8px; color: #f0ede6; font-size: 14px; font-family: 'DM Sans', sans-serif; outline: none; transition: border-color 0.2s; }
  .text-input:focus { border-color: #3a3a2e; }
  .text-input::placeholder { color: #3a3a3a; }
  textarea.text-input { resize: none; line-height: 1.6; }
  .cta-btn { width: 100%; padding: 16px; background: #c8f542; color: #0b0b0b; border: none; border-radius: 10px; font-family: 'Barlow Condensed', sans-serif; font-size: 18px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; cursor: pointer; transition: all 0.2s; margin-top: 8px; }
  .cta-btn:hover { background: #d8ff5a; transform: translateY(-1px); }
  .cta-btn:active { transform: translateY(0); }
  .cta-btn:disabled { background: #2a2e1a; color: #4a5e1a; cursor: not-allowed; transform: none; }
  .scan-zone { border: 1.5px dashed #2a2a2a; border-radius: 16px; text-align: center; cursor: pointer; transition: all 0.2s; overflow: hidden; aspect-ratio: 4/3; display: flex; align-items: center; justify-content: center; flex-direction: column; margin-bottom: 24px; position: relative; background: #0d0d0d; }
  .scan-zone:hover { border-color: #3a3a3a; }
  .scan-zone.has-image { border-style: solid; border-color: #1e1e1e; }
  .scan-zone img { width: 100%; height: 100%; object-fit: cover; }
  .scan-icon { font-size: 48px; margin-bottom: 16px; opacity: 0.3; }
  .scan-hint { font-size: 13px; color: #3a3a3a; }
  .scan-hint strong { color: #5a5a4e; display: block; margin-bottom: 4px; font-weight: 500; }
  .overlay-scan { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.2s; }
  .scan-zone:hover .overlay-scan { opacity: 1; }
  .overlay-scan span { background: rgba(200,245,66,0.15); border: 1px solid #c8f542; color: #c8f542; padding: 8px 20px; border-radius: 6px; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; font-family: 'Barlow Condensed', sans-serif; font-weight: 600; }
  .results-machine { font-family: 'Barlow Condensed', sans-serif; font-size: 48px; font-weight: 800; text-transform: uppercase; color: #c8f542; line-height: 1.0; margin-bottom: 4px; }
  .results-thumb { width: 100%; aspect-ratio: 16/9; object-fit: cover; border-radius: 10px; margin-bottom: 24px; border: 1px solid #1e1e1e; }
  .instruction-card { background: #111; border: 1px solid #1e1e1e; border-radius: 12px; padding: 20px 22px; margin-bottom: 12px; }
  .instr-step { font-family: 'Barlow Condensed', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.2em; color: #4a5e1a; text-transform: uppercase; margin-bottom: 6px; }
  .instr-text { font-size: 14px; line-height: 1.65; color: #c0bdb6; font-weight: 300; }
  .instr-text strong { color: #f0ede6; font-weight: 500; }
  .yt-btn { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; padding: 16px; background: transparent; border: 1px solid #1e1e1e; border-radius: 10px; color: #8a8a7e; font-family: 'Barlow Condensed', sans-serif; font-size: 16px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; text-decoration: none; transition: all 0.2s; margin-top: 20px; margin-bottom: 12px; }
  .yt-btn:hover { border-color: #ff4444; color: #ff4444; background: #1a0808; }
  .back-btn { background: transparent; border: 1px solid #1e1e1e; border-radius: 8px; color: #4a4a3e; font-size: 12px; font-family: 'DM Sans', sans-serif; cursor: pointer; padding: 10px 18px; width: 100%; margin-top: 6px; transition: all 0.2s; }
  .back-btn:hover { color: #8a8a7e; border-color: #2a2a2a; }
  .loading-state { display: flex; flex-direction: column; align-items: center; padding: 60px 0; gap: 20px; }
  .spinner { width: 40px; height: 40px; border: 2px solid #1e1e1e; border-top-color: #c8f542; border-radius: 50%; animation: spin 0.8s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .loading-text { font-family: 'Barlow Condensed', sans-serif; font-size: 14px; letter-spacing: 0.15em; text-transform: uppercase; color: #4a5e1a; }
  .warning-box { background: #1a1000; border: 1px solid #3a2800; border-radius: 10px; padding: 14px 16px; margin-bottom: 16px; font-size: 13px; color: #8a6a20; line-height: 1.6; }
  .warning-box strong { color: #ba8a2a; }
  .profile-badge { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 24px; }
  .badge { padding: 4px 10px; border-radius: 6px; background: #111e00; border: 1px solid #2a3e00; color: #6a9a22; font-size: 11px; font-weight: 500; }
  .divider { border: none; border-top: 1px solid #1a1a1a; margin: 28px 0; }
  .section-head { font-family: 'Barlow Condensed', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: #3a3a2e; margin-bottom: 12px; }
  .error-box { color: #ff6060; font-size: 13px; margin-bottom: 12px; padding: 12px 16px; background: #1a0808; border-radius: 8px; border: 1px solid #3a1818; line-height: 1.7; }
  .error-box strong { color: #ff8080; display: block; margin-bottom: 4px; }
`;

function parseAnalysis(text) {
  const lines = text.split("\n").filter(l => l.trim());
  const machineName = lines.find(l => l.toLowerCase().startsWith("machine:"))?.replace(/^machine:/i, "").trim() || "Gym Machine";
  const youtubeQuery = lines.find(l => l.toLowerCase().startsWith("youtube:"))?.replace(/^youtube:/i, "").trim() || machineName + " how to use tutorial";
  const warningLine = lines.find(l => l.toLowerCase().startsWith("warning:"))?.replace(/^warning:/i, "").trim();
  const tipLine = lines.find(l => l.toLowerCase().startsWith("tip:"))?.replace(/^tip:/i, "").trim();
  const steps = lines
    .filter(l => /^step\s*\d+/i.test(l) || /^\d+\.\s/.test(l))
    .map(l => l.replace(/^(step\s*\d+:?|\d+\.)\s*/i, "").trim());
  return { machineName, youtubeQuery, warningLine, tipLine, steps };
}

export default function GymScanner() {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({ goals: [], fitnessLevel: "Beginner", age: "", weight: "", injuries: "" });
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [imageMimeType, setImageMimeType] = useState("image/jpeg");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [parsed, setParsed] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef();

  const toggleGoal = id => setProfile(p => ({
    ...p,
    goals: p.goals.includes(id) ? p.goals.filter(g => g !== id) : [...p.goals, id]
  }));

  const handleImage = file => {
    if (!file) return;
    setImageMimeType(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = e => { setImage(e.target.result); setImageBase64(e.target.result.split(",")[1]); };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async () => {
    if (!imageBase64) return setError("Please select an image first.");
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("http://localhost:3001/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64,
          mimeType: imageMimeType,
          profile: {
            ...profile,
            goals: profile.goals.map(g => GOALS.find(x => x.id === g)?.label).filter(Boolean),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
      if (!data.result) throw new Error("Empty response from server.");
      setAnalysis(data.result);
      setParsed(parseAnalysis(data.result));
      setStep(2);
    } catch (err) {
      if (err.message.includes("fetch") || err.message.includes("Failed to fetch") || err.message.includes("NetworkError")) {
        setError("Cannot reach the backend server.\n\nMake sure you opened a second terminal and ran: npm run server");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{fonts}{styles}</style>
      <div className="app">
        <header className="header">
          <div className="logo">Gym<span>Lens</span></div>
          <div className="step-indicator">
            {[0, 1, 2].map(i => <div key={i} className={`step-dot ${step === i ? "active" : step > i ? "done" : ""}`} />)}
          </div>
        </header>

        <main className="main">
          {step === 0 && (
            <div>
              <div className="section-label">Step 01 — Profile</div>
              <h1 className="section-title">Your Goals &<br />Body Info</h1>
              <p className="section-sub">Personalize every machine recommendation for your body and goals.</p>
              <div className="section-head">What are your goals?</div>
              <div className="goals-grid">
                {GOALS.map(g => (
                  <div key={g.id} className={`goal-chip ${profile.goals.includes(g.id) ? "selected" : ""}`} onClick={() => toggleGoal(g.id)}>
                    <span className="goal-icon">{g.icon}</span>{g.label}
                  </div>
                ))}
              </div>
              <div className="field-group">
                <label className="field-label">Fitness Level</label>
                <div className="level-row">
                  {FITNESS_LEVELS.map(l => (
                    <button key={l} className={`level-btn ${profile.fitnessLevel === l ? "selected" : ""}`} onClick={() => setProfile(p => ({ ...p, fitnessLevel: l }))}>{l}</button>
                  ))}
                </div>
              </div>
              <div className="field-row">
                <div className="field-group">
                  <label className="field-label">Age</label>
                  <input className="text-input" type="number" placeholder="e.g. 28" value={profile.age} onChange={e => setProfile(p => ({ ...p, age: e.target.value }))} />
                </div>
                <div className="field-group">
                  <label className="field-label">Weight (kg)</label>
                  <input className="text-input" type="number" placeholder="e.g. 75" value={profile.weight} onChange={e => setProfile(p => ({ ...p, weight: e.target.value }))} />
                </div>
              </div>
              <div className="field-group">
                <label className="field-label">Past Injuries / Conditions (optional)</label>
                <textarea className="text-input" rows={3} placeholder="e.g. Lower back pain, torn ACL, shoulder impingement..." value={profile.injuries} onChange={e => setProfile(p => ({ ...p, injuries: e.target.value }))} />
              </div>
              <button className="cta-btn" onClick={() => setStep(1)} disabled={profile.goals.length === 0}>Continue →</button>
            </div>
          )}

          {step === 1 && (
            <div>
              <div className="section-label">Step 02 — Scan</div>
              <h1 className="section-title">Photograph<br />The Machine</h1>
              <p className="section-sub">Upload a clear photo of the gym equipment. Any angle works.</p>
              <div className="profile-badge">
                {profile.goals.map(g => <span key={g} className="badge">{GOALS.find(x => x.id === g)?.label}</span>)}
                <span className="badge">{profile.fitnessLevel}</span>
                {profile.injuries && <span className="badge" style={{ background: "#1a1000", borderColor: "#3a2800", color: "#8a6a20" }}>⚠ Injuries noted</span>}
              </div>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" style={{ display: "none" }} onChange={e => handleImage(e.target.files[0])} />
              <div className={`scan-zone ${image ? "has-image" : ""}`} onClick={() => fileRef.current.click()} onDrop={e => { e.preventDefault(); handleImage(e.dataTransfer.files[0]); }} onDragOver={e => e.preventDefault()}>
                {image
                  ? <><img src={image} alt="machine" /><div className="overlay-scan"><span>Change Photo</span></div></>
                  : <><div className="scan-icon">⊕</div><div className="scan-hint"><strong>Tap to upload a photo</strong>Drag & drop · JPG, PNG, WEBP</div></>
                }
              </div>
              {error && <div className="error-box"><strong>Error</strong>{error}</div>}
              {loading
                ? <div className="loading-state"><div className="spinner" /><div className="loading-text">Analyzing machine...</div></div>
                : <><button className="cta-btn" onClick={analyzeImage} disabled={!image}>Analyze Machine →</button><button className="back-btn" onClick={() => setStep(0)}>← Edit Profile</button></>
              }
            </div>
          )}

          {step === 2 && parsed && (
            <div>
              <div className="section-label">Step 03 — Instructions</div>
              <div className="results-machine">{parsed.machineName}</div>
              <p className="section-sub" style={{ marginBottom: 20 }}>
                {profile.fitnessLevel} · {profile.goals.map(g => GOALS.find(x => x.id === g)?.label).join(", ")}
              </p>
              {image && <img src={image} alt="machine" className="results-thumb" />}
              {parsed.warningLine && <div className="warning-box"><strong>⚠ Safety Note for You</strong><br />{parsed.warningLine}</div>}
              <div className="section-head">How to Use It</div>
              {parsed.steps.length > 0
                ? parsed.steps.map((s, i) => (
                    <div key={i} className="instruction-card">
                      <div className="instr-step">Step {String(i + 1).padStart(2, "0")}</div>
                      <div className="instr-text" dangerouslySetInnerHTML={{ __html: s.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") }} />
                    </div>
                  ))
                : <div className="instruction-card"><div className="instr-text">{analysis}</div></div>
              }
              {parsed.tipLine && (
                <>
                  <hr className="divider" />
                  <div className="section-head">Pro Tip</div>
                  <div className="instruction-card" style={{ borderColor: "#1e2e00", background: "#0d1600" }}>
                    <div className="instr-step" style={{ color: "#6a9a22" }}>For Your Goals</div>
                    <div className="instr-text" style={{ color: "#a0b880" }}>{parsed.tipLine}</div>
                  </div>
                </>
              )}
              <a className="yt-btn" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(parsed.youtubeQuery)}`} target="_blank" rel="noopener noreferrer">
                <svg width="20" height="14" viewBox="0 0 20 14" fill="none" style={{ flexShrink: 0 }}>
                  <rect width="20" height="14" rx="3" fill="currentColor" />
                  <polygon points="8,4 8,10 14,7" fill="#0b0b0b" />
                </svg>
                Watch Tutorial on YouTube
              </a>
              <button className="cta-btn" onClick={() => { setStep(1); setImage(null); setImageBase64(null); setAnalysis(null); setParsed(null); setError(null); }}>
                Scan Another Machine →
              </button>
              <button className="back-btn" onClick={() => setStep(0)}>← Update Profile</button>
            </div>
          )}
        </main>
      </div>
    </>
  );
}