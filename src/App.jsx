import { useState, useRef, useEffect } from "react";

const QUOTES = [
  { text: "The only bad workout is the one that didn't happen.", author: "Unknown" },
  { text: "Push yourself because no one else is going to do it for you.", author: "Unknown" },
  { text: "Your body can stand almost anything. It's your mind you have to convince.", author: "Unknown" },
  { text: "Strength does not come from the body. It comes from the will.", author: "Unknown" },
  { text: "The pain you feel today will be the strength you feel tomorrow.", author: "Unknown" },
  { text: "Don't wish for it. Work for it.", author: "Unknown" },
  { text: "Sweat is just fat crying.", author: "Unknown" },
  { text: "Fall in love with taking care of yourself.", author: "Unknown" },
  { text: "No matter how slow you go, you're still lapping everyone on the couch.", author: "Unknown" },
  { text: "Train insane or remain the same.", author: "Unknown" },
];

const GOALS = [
  { id: "weight_loss", label: "Weight Loss", icon: "◎" },
  { id: "muscle_gain", label: "Muscle Gain", icon: "◈" },
  { id: "endurance", label: "Endurance", icon: "◉" },
  { id: "flexibility", label: "Flexibility", icon: "◌" },
  { id: "rehab", label: "Rehabilitation", icon: "◇" },
  { id: "general", label: "General Fitness", icon: "◆" },
];

const FITNESS_LEVELS = ["Beginner", "Intermediate", "Advanced"];

const GOALFIT_CONFIG = {
  GREAT:   { label: "Great for your goals",     color: "#c8f542", bg: "#111e00", border: "#2a4000" },
  GOOD:    { label: "Good for your goals",       color: "#8ab520", bg: "#0e1a00", border: "#1e3000" },
  NEUTRAL: { label: "Neutral for your goals",    color: "#c8a542", bg: "#1a1500", border: "#3a2e00" },
  CAUTION: { label: "Use with caution",           color: "#e08020", bg: "#1a0f00", border: "#3a2000" },
  AVOID:   { label: "Not ideal for your goals",  color: "#e04040", bg: "#1a0808", border: "#3a1010" },
};

function parseAnalysis(text) {
  const lines = text.split("\n").filter(l => l.trim());

  const get = (prefix) =>
    lines.find(l => l.toLowerCase().startsWith(prefix.toLowerCase()))
      ?.replace(new RegExp(`^${prefix}`, "i"), "").trim();

  const machineName = get("machine:") || "Gym Machine";
  const youtubeQuery = get("youtube:") || machineName + " how to use";
  const articleQuery = get("articlesearch:") || machineName + " proper form guide";
  const warningLine = get("warning:");
  const tipLine = get("tip:");

  const goalFitRaw = get("goalfit:");
  let goalFitLevel = "NEUTRAL";
  let goalFitReason = "";
  if (goalFitRaw) {
    const match = goalFitRaw.match(/^(GREAT|GOOD|NEUTRAL|CAUTION|AVOID)\s*[-–]?\s*(.*)/i);
    if (match) {
      goalFitLevel = match[1].toUpperCase();
      goalFitReason = match[2].trim();
    } else {
      goalFitReason = goalFitRaw;
    }
  }

  const consequences = lines
    .filter(l => /^consequence\s*\d+:/i.test(l))
    .map(l => l.replace(/^consequence\s*\d+:\s*/i, "").trim());

  const steps = [];
  for (const line of lines) {
    if (/^step\s*\d+/i.test(line) || /^\d+\.\s/.test(line)) {
      steps.push(line.replace(/^(step\s*\d+:?\s*|\d+\.\s*)/i, "").trim());
    }
  }

  return { machineName, youtubeQuery, articleQuery, warningLine, tipLine, goalFitLevel, goalFitReason, consequences, steps };
}

export default function GymScanner() {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({
    goals: [],
    fitnessLevel: "Beginner",
    age: "",
    weight: "",
    injuries: "",
  });
  const [apiKey, setApiKey] = useState("");
  const [quoteIndex, setQuoteIndex] = useState(() => Math.floor(Math.random() * QUOTES.length));
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [imageMimeType, setImageMimeType] = useState("image/jpeg");
  const [loading, setLoading] = useState(false);
  const [parsed, setParsed] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef();

  useEffect(() => {
    const id = setInterval(() => {
      setQuoteIndex(i => (i + 1) % QUOTES.length);
    }, 6000);
    return () => clearInterval(id);
  }, []);

  const toggleGoal = (id) => {
    setProfile(p => ({
      ...p,
      goals: p.goals.includes(id) ? p.goals.filter(g => g !== id) : [...p.goals, id],
    }));
  };

  const handleImage = (file) => {
    if (!file) return;
    setImageMimeType(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target.result);
      setImageBase64(e.target.result.split(",")[1]);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) handleImage(file);
  };

  const analyzeImage = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("http://localhost:3001/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey,
          imageBase64,
          mimeType: imageMimeType,
          profile: {
            goals: profile.goals,
            fitnessLevel: profile.fitnessLevel,
            age: profile.age,
            weight: profile.weight,
            injuries: profile.injuries,
          },
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json();
        throw new Error(errorBody.error || `Request failed: ${response.status}`);
      }

      const data = await response.json();
      const text = data.result || "";
      if (!text) throw new Error("The API returned an unexpected response.");

      setParsed(parseAnalysis(text));
      setStep(2);
    } catch (err) {
      console.error(err);
      setError(err?.message || "Failed to analyze the image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(0);
    setImage(null);
    setImageBase64(null);
    setParsed(null);
    setError(null);
  };

  const renderStep0 = () => (
    <div className="app">
      <header className="header">
        <div className="logo">GYM<span>BRO</span></div>
        <div className="step-indicator">
          <div className="step-dot active"></div>
          <div className="step-dot"></div>
          <div className="step-dot"></div>
        </div>
      </header>
      <main className="main">
        <div className="motivational-quote">
          <div className="quote-text">"{QUOTES[quoteIndex].text}"</div>
        </div>
        <div className="apikey-block">
          <label className="field-label">Your Anthropic API Key</label>
          <input
            type="password"
            className="text-input"
            placeholder="sk-ant-api03-..."
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          <div className="apikey-hint">
            Your key is never stored — it's only used for this session.{" "}
            <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener noreferrer" className="apikey-link">
              Get a key →
            </a>
          </div>
        </div>
        <div className="section-label">STEP 1</div>
        <h1 className="section-title">Tell us about yourself</h1>
        <p className="section-sub">This helps us give you personalized workout instructions.</p>
        <div className="section-label">Fitness Goals</div>
        <div className="goals-grid">
          {GOALS.map(goal => (
            <div
              key={goal.id}
              className={`goal-chip ${profile.goals.includes(goal.id) ? "selected" : ""}`}
              onClick={() => toggleGoal(goal.id)}
            >
              <span className="goal-icon">{goal.icon}</span>
              {goal.label}
            </div>
          ))}
        </div>
        <div className="section-label">Fitness Level</div>
        <div className="level-row">
          {FITNESS_LEVELS.map(level => (
            <button
              key={level}
              className={`level-btn ${profile.fitnessLevel === level ? "selected" : ""}`}
              onClick={() => setProfile(p => ({ ...p, fitnessLevel: level }))}
            >
              {level}
            </button>
          ))}
        </div>
        <div className="field-row">
          <div className="field-group">
            <label className="field-label">Age (optional)</label>
            <input
              type="number"
              className="text-input"
              placeholder="25"
              min="0"
              value={profile.age}
              onChange={e => {
                const val = e.target.value;
                if (val === "" || Number(val) >= 0) setProfile(p => ({ ...p, age: val }));
              }}
            />
            {profile.age && Number(profile.age) > 0 && Number(profile.age) < 18 && (
              <div className="age-notice">
                We recommend working out with an adult present to make sure you stay safe.
              </div>
            )}
          </div>
          <div className="field-group">
            <label className="field-label">Weight (kg, optional)</label>
            <input
              type="number"
              className="text-input"
              placeholder="70"
              value={profile.weight}
              onChange={e => setProfile(p => ({ ...p, weight: e.target.value }))}
            />
          </div>
        </div>
        <div className="field-group">
          <label className="field-label">Past Injuries or Conditions (optional)</label>
          <textarea
            className="text-input"
            placeholder="e.g., bad knee, back pain"
            rows={3}
            value={profile.injuries}
            onChange={e => setProfile(p => ({ ...p, injuries: e.target.value }))}
          />
        </div>
        <button
          className="cta-btn"
          onClick={() => setStep(1)}
          disabled={profile.goals.length === 0 || !apiKey.startsWith("sk-ant-")}
        >
          Next: Scan Machine
        </button>
      </main>
    </div>
  );

  const renderStep1 = () => (
    <div className="app">
      <header className="header">
        <div className="logo">GYM<span>BRO</span></div>
        <div className="step-indicator">
          <div className="step-dot done"></div>
          <div className="step-dot active"></div>
          <div className="step-dot"></div>
        </div>
      </header>
      <main className="main">
        <div className="section-label">STEP 2</div>
        <h1 className="section-title">Scan your gym machine</h1>
        <p className="section-sub">Take a photo of the machine you want to learn about.</p>
        <div
          className={`scan-zone ${image ? "has-image" : ""}`}
          onClick={() => fileRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
        >
          {image ? (
            <img src={image} alt="Machine" />
          ) : (
            <>
              <div className="scan-icon">📷</div>
              <div className="scan-hint">
                <strong>Tap to take photo</strong>
                or drag & drop image here
              </div>
            </>
          )}
          <div className="overlay-scan">
            <span>Change Photo</span>
          </div>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={e => handleImage(e.target.files[0])}
        />
        <button
          className="cta-btn"
          onClick={analyzeImage}
          disabled={!image || loading}
        >
          {loading ? "Analyzing..." : "Analyze Machine"}
        </button>
        <button className="back-btn" onClick={() => setStep(0)}>Back</button>
        {error && <div className="warning-box">{error}</div>}
      </main>
    </div>
  );

  const renderStep2 = () => {
    const fitConfig = GOALFIT_CONFIG[parsed?.goalFitLevel] || GOALFIT_CONFIG.NEUTRAL;
    return (
      <div className="app">
        <header className="header">
          <div className="logo">GYM<span>BRO</span></div>
          <div className="step-indicator">
            <div className="step-dot done"></div>
            <div className="step-dot done"></div>
            <div className="step-dot active"></div>
          </div>
        </header>
        <main className="main">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <div className="loading-text">Analyzing your machine...</div>
            </div>
          ) : parsed ? (
            <>
              <div className="results-machine">{parsed.machineName}</div>
              <img src={image} alt="Machine" className="results-thumb" />

              <div
                className="goalfit-banner"
                style={{ color: fitConfig.color, background: fitConfig.bg, borderColor: fitConfig.border }}
              >
                <div className="goalfit-level">{fitConfig.label}</div>
                {parsed.goalFitReason && (
                  <div className="goalfit-reason">{parsed.goalFitReason}</div>
                )}
              </div>

              {parsed.warningLine && (
                <div className="warning-box">
                  <strong>Safety Warning:</strong> {parsed.warningLine}
                </div>
              )}

              <div className="profile-badge">
                {profile.goals.map(g => (
                  <div key={g} className="badge">{GOALS.find(x => x.id === g)?.label}</div>
                ))}
                <div className="badge">{profile.fitnessLevel}</div>
              </div>

              <hr className="divider" />
              <div className="section-head">How to Use This Machine</div>
              {parsed.steps.map((s, i) => (
                <div key={i} className="instruction-card">
                  <div className="instr-step">STEP {i + 1}</div>
                  <div className="instr-text">{s}</div>
                </div>
              ))}

              {parsed.consequences.length > 0 && (
                <>
                  <hr className="divider" />
                  <div className="section-head">Wrong Usage Risks</div>
                  {parsed.consequences.map((c, i) => (
                    <div key={i} className="consequence-card">
                      <div className="consequence-num">Risk {i + 1}</div>
                      <div className="instr-text">{c}</div>
                    </div>
                  ))}
                </>
              )}

              {parsed.tipLine && (
                <>
                  <hr className="divider" />
                  <div className="section-head">Pro Tip</div>
                  <div className="instruction-card">
                    <div className="instr-text"><strong>{parsed.tipLine}</strong></div>
                  </div>
                </>
              )}

              <hr className="divider" />
              <div className="section-head">Learn More</div>
              <div className="resource-row">
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(parsed.youtubeQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="resource-btn yt"
                >
                  YouTube Tutorials
                </a>
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(parsed.articleQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="resource-btn article"
                >
                  Articles & Guides
                </a>
                <a
                  href={`https://www.reddit.com/search/?q=${encodeURIComponent(parsed.machineName + " how to use form")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="resource-btn reddit"
                >
                  Reddit Community
                </a>
              </div>

              <button className="back-btn" onClick={reset}>Scan Another Machine</button>
            </>
          ) : (
            <div>Error parsing analysis.</div>
          )}
        </main>
      </div>
    );
  };

  return (
    <>
      {step === 0 && renderStep0()}
      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
    </>
  );
}
