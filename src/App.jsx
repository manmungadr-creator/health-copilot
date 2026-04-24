import { useState, useEffect, useRef, createContext, useContext } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

// ── Theme Context ─────────────────────────────────────────────────────────────
const ThemeCtx = createContext();
function useTheme() { return useContext(ThemeCtx); }

// ── App Context (global state) ────────────────────────────────────────────────
const AppCtx = createContext();
function useApp() { return useContext(AppCtx); }

// ── Design Tokens ─────────────────────────────────────────────────────────────
function getTheme(dark) {
  return dark ? {
    bg: "#0a0f1e", surface: "#111827", surface2: "#1a2235", border: "#1f2937",
    accent: "#6366f1", accentSoft: "#1e1b4b", accentHover: "#4f46e5",
    green: "#10b981", greenSoft: "#064e3b", warn: "#f59e0b", warnSoft: "#451a03",
    danger: "#ef4444", dangerSoft: "#450a0a", blue: "#3b82f6", blueSoft: "#1e3a5f",
    text: "#f1f5f9", muted: "#94a3b8", dim: "#475569", card: "#111827",
    sidebar: "#0d1424", input: "#1a2235", shadow: "0 4px 24px rgba(0,0,0,0.4)",
  } : {
    bg: "#f8fafc", surface: "#ffffff", surface2: "#f1f5f9", border: "#e2e8f0",
    accent: "#6366f1", accentSoft: "#eef2ff", accentHover: "#4f46e5",
    green: "#10b981", greenSoft: "#ecfdf5", warn: "#f59e0b", warnSoft: "#fffbeb",
    danger: "#ef4444", dangerSoft: "#fef2f2", blue: "#3b82f6", blueSoft: "#eff6ff",
    text: "#0f172a", muted: "#64748b", dim: "#94a3b8", card: "#ffffff",
    sidebar: "#1e293b", input: "#f8fafc", shadow: "0 4px 24px rgba(0,0,0,0.08)",
  };
}

// ── Static Data ───────────────────────────────────────────────────────────────
const LESSONS = [
  { id: "menstrual", icon: "🩸", title: "Menstrual Health", subtitle: "Understanding your cycle", duration: "3 min",
    steps: [
      { title: "What is menstruation?", body: "Menstruation is the monthly shedding of the uterine lining. It happens when a released egg isn't fertilized. The average cycle is 21–35 days long, and bleeding typically lasts 3–7 days." },
      { title: "What's normal?", body: "Normal flow ranges from light spotting to moderate bleeding. Color can range from bright red to dark brown — all normal. Mild cramping and PMS symptoms (bloating, mood swings) in the days before are very common." },
      { title: "When to pay attention", body: "Seek guidance if: very heavy bleeding (soaking a pad every hour), periods lasting more than 7 days, severe pain that stops daily activities, or consistently irregular cycles." },
    ],
    quiz: [
      { q: "How long does a typical menstrual cycle last?", options: ["7–14 days","21–35 days","45–60 days","Exactly 28 days"], correct: 1, explanation: "A normal cycle is 21–35 days. 28 days is just an average." },
      { q: "Which symptom is considered normal?", options: ["Soaking a pad every hour","Mild cramping","Periods lasting 10+ days","No bleeding at all"], correct: 1, explanation: "Mild cramping is common and normal." },
      { q: "What color can period blood normally be?", options: ["Only bright red","Only dark brown","Bright red to dark brown","Purple only"], correct: 2, explanation: "Bright red to dark brown are all normal." },
    ],
  },
  { id: "sleep", icon: "😴", title: "Sleep & Rest", subtitle: "Why sleep matters", duration: "2 min",
    steps: [
      { title: "Why do we sleep?", body: "Sleep is when your body repairs itself — muscle recovery, memory consolidation, immune strengthening. Teens need 8–10 hours; adults need 7–9. Sleep deprivation affects mood, focus, and long-term health." },
      { title: "Sleep stages", body: "Sleep has REM and non-REM stages. Non-REM deep sleep is the most physically restorative. REM is important for memory and emotional processing. You cycle through these 4–5 times per night." },
      { title: "Better sleep habits", body: "Consistent bedtime/wake time (even weekends), dark and cool room, no screens 30–60 min before bed, avoid caffeine after 2pm. Short 20-min naps can help if needed." },
    ],
    quiz: [
      { q: "How many hours do most adults need?", options: ["4–5","6–7","7–9","10–12"], correct: 2, explanation: "Most adults need 7–9 hours nightly." },
      { q: "What happens during deep non-REM sleep?", options: ["Dreaming","Physical body repair","Memory deletion","Nothing"], correct: 1, explanation: "Deep sleep is when physical repair happens." },
      { q: "Which habit improves sleep quality?", options: ["Phone in bed","Coffee at 8pm","Consistent bedtime","Sleeping in weekends only"], correct: 2, explanation: "Consistent sleep schedule trains your circadian rhythm." },
    ],
  },
  { id: "stress", icon: "🧠", title: "Stress & Mental Health", subtitle: "Understanding your mind", duration: "3 min",
    steps: [
      { title: "What is stress?", body: "Stress is your body's response to demands or threats. Short-term (acute) stress can be helpful — sharpening focus. Chronic (ongoing) stress is what causes long-term health problems." },
      { title: "How stress affects you", body: "Stress releases cortisol and adrenaline, raising heart rate and tightening muscles. Chronically elevated cortisol disrupts sleep, digestion, immunity, and mood." },
      { title: "Managing stress", body: "Proven methods: regular exercise (even 20-min walks), deep breathing (4-7-8 technique), journaling, consistent sleep, social connection. Therapy and counseling are effective and normal to seek." },
    ],
    quiz: [
      { q: "What makes chronic stress different?", options: ["Always helpful","Short-term lasts months","Persists and damages health","No difference"], correct: 2, explanation: "Chronic stress disrupts sleep, digestion, and immunity long-term." },
      { q: "Primary hormone released during stress?", options: ["Insulin","Cortisol","Melatonin","Estrogen"], correct: 1, explanation: "Cortisol and adrenaline are primary stress hormones." },
      { q: "Proven stress reduction method?", options: ["Avoiding problems","Regular exercise","12+ hours sleep","Ignoring emotions"], correct: 1, explanation: "Regular exercise is one of the best evidence-backed stress reducers." },
    ],
  },
  { id: "nutrition", icon: "🥗", title: "Nutrition Basics", subtitle: "Fuel your body right", duration: "3 min",
    steps: [
      { title: "Macronutrients", body: "Three macros: Carbohydrates (primary energy — grains, fruits, veg), Proteins (muscle building — meat, legumes, eggs), Fats (brain and hormones — avocados, nuts, olive oil)." },
      { title: "Micronutrients", body: "Vitamins and minerals: Iron (prevents anemia), Vitamin D (bones, immunity — sunlight, fish), Calcium (bones, teeth — dairy), Vitamin C (immune support — citrus, peppers)." },
      { title: "Simple guidelines", body: "Eat mostly whole foods, stay hydrated (~8 cups water/day), don't skip meals, eat fruits/veg daily, limit ultra-processed foods. Rigid dieting often backfires." },
    ],
    quiz: [
      { q: "Primary energy source macronutrient?", options: ["Protein","Fat","Carbohydrates","Fiber"], correct: 2, explanation: "Carbohydrates are the body's preferred energy source." },
      { q: "Which vitamin comes from sunlight?", options: ["Vitamin C","Vitamin A","Vitamin B12","Vitamin D"], correct: 3, explanation: "Vitamin D is synthesized from sunlight exposure." },
      { q: "Sustainable healthy eating approach?", options: ["Cut all carbs","Skip breakfast","Eat mostly whole foods","Eat once daily"], correct: 2, explanation: "Whole foods focus is the most sustainable approach." },
    ],
  },
];

const HEALTH_TIPS = [
  "💧 Drink 8 glasses of water today", "🚶 Take a 20-minute walk",
  "😴 Aim for 7-9 hours of sleep tonight", "🧘 Try 5 minutes of deep breathing",
  "🥗 Add a vegetable to your next meal", "📵 Screen-free 30 min before bed",
  "🌞 Get some sunlight today", "🤸 Stretch for 5 minutes",
];

const URGENCY_COLORS = (t) => ({
  LOW: { bg: t.greenSoft, border: t.green, text: t.green, label: "Low Urgency" },
  MEDIUM: { bg: t.warnSoft, border: t.warn, text: t.warn, label: "Medium Urgency" },
  HIGH: { bg: t.dangerSoft, border: t.danger, text: t.danger, label: "High — See Doctor" },
});

// ── Utility ───────────────────────────────────────────────────────────────────
function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
function formatDate(ts) {
  return new Date(ts).toLocaleDateString([], { month: "short", day: "numeric" });
}

// ── API ───────────────────────────────────────────────────────────────────────
async function callChat(question, mode, history) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, mode, history }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// ── Markdown Renderer ─────────────────────────────────────────────────────────
function RenderText({ text, t }) {
  const lines = text.split("\n");
  return (
    <div style={{ lineHeight: 1.75, fontSize: 14 }}>
      {lines.map((line, i) => {
        if (line.startsWith("**") && line.endsWith("**")) {
          return <div key={i} style={{ fontWeight: 700, color: t.accent, marginTop: 14, marginBottom: 4, fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase" }}>{line.slice(2, -2)}</div>;
        }
        if (line.startsWith("• ") || line.startsWith("* ")) {
          return <div key={i} style={{ color: t.text, paddingLeft: 12, marginTop: 3 }}>• {line.slice(2)}</div>;
        }
        if (line.trim() === "") return <div key={i} style={{ height: 5 }} />;
        return <div key={i} style={{ color: t.text }}>{line}</div>;
      })}
    </div>
  );
}

// ── Shared UI ─────────────────────────────────────────────────────────────────
function Card({ children, t, style = {} }) {
  return (
    <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: 20, boxShadow: t.shadow, ...style }}>
      {children}
    </div>
  );
}

function Btn({ children, onClick, variant = "primary", t, disabled, style = {} }) {
  const variants = {
    primary: { bg: t.accent, color: "#fff", border: t.accent },
    ghost: { bg: "transparent", color: t.muted, border: t.border },
    danger: { bg: t.dangerSoft, color: t.danger, border: t.danger },
    success: { bg: t.greenSoft, color: t.green, border: t.green },
  };
  const v = variants[variant];
  return (
    <button onClick={onClick} disabled={disabled} style={{ background: v.bg, color: v.color, border: `1px solid ${v.border}`, borderRadius: 10, padding: "9px 18px", fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.5 : 1, transition: "all 0.15s", ...style }}>
      {children}
    </button>
  );
}

function ProgressBar({ value, max, color, t }) {
  return (
    <div style={{ background: t.border, borderRadius: 99, height: 5, overflow: "hidden" }}>
      <div style={{ width: `${Math.round((value / max) * 100)}%`, height: "100%", background: color || t.accent, borderRadius: 99, transition: "width 0.5s ease" }} />
    </div>
  );
}

function Badge({ label, color, bg }) {
  return <span style={{ background: bg, color, border: `1px solid ${color}`, borderRadius: 99, padding: "2px 10px", fontSize: 11, fontWeight: 700 }}>{label}</span>;
}

// ── Sidebar ───────────────────────────────────────────────────────────────────
const NAV = [
  { id: "dashboard", icon: "⊞", label: "Dashboard" },
  { id: "chat", icon: "💬", label: "AI Chat" },
  { id: "symptom", icon: "🔍", label: "Symptom Check" },
  { id: "learn", icon: "📚", label: "Learn" },
  { id: "history", icon: "📋", label: "History" },
  { id: "profile", icon: "👤", label: "Profile" },
];

function Sidebar({ active, onNav, t, darkMode, onToggleDark, profile }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div style={{ width: collapsed ? 64 : 220, background: t.sidebar, borderRight: `1px solid ${t.border}`, display: "flex", flexDirection: "column", transition: "width 0.2s", flexShrink: 0, height: "100vh", position: "sticky", top: 0 }}>
      {/* Logo */}
      <div style={{ padding: "20px 16px", display: "flex", alignItems: "center", gap: 10, borderBottom: `1px solid ${t.border}30` }}>
        <span style={{ fontSize: 24 }}>🫀</span>
        {!collapsed && <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 16, fontWeight: 700, color: "#f1f5f9", whiteSpace: "nowrap" }}>Health Copilot</span>}
        <button onClick={() => setCollapsed(c => !c)} style={{ marginLeft: "auto", background: "none", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: 16, padding: 4 }}>{collapsed ? "›" : "‹"}</button>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 8px", display: "flex", flexDirection: "column", gap: 4 }}>
        {NAV.map(item => (
          <button key={item.id} onClick={() => onNav(item.id)} style={{
            background: active === item.id ? t.accent : "transparent",
            border: "none", borderRadius: 10, padding: collapsed ? "10px" : "10px 14px",
            display: "flex", alignItems: "center", gap: 10, cursor: "pointer",
            color: active === item.id ? "#fff" : "#94a3b8", fontFamily: "inherit",
            fontSize: 13, fontWeight: active === item.id ? 600 : 400, textAlign: "left",
            transition: "all 0.15s", justifyContent: collapsed ? "center" : "flex-start",
          }}
            onMouseEnter={e => { if (active !== item.id) e.currentTarget.style.background = "#ffffff15"; }}
            onMouseLeave={e => { if (active !== item.id) e.currentTarget.style.background = "transparent"; }}
          >
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            {!collapsed && item.label}
          </button>
        ))}
      </nav>

      {/* Bottom */}
      <div style={{ padding: "12px 8px", borderTop: `1px solid ${t.border}30`, display: "flex", flexDirection: "column", gap: 8 }}>
        <button onClick={onToggleDark} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", padding: "8px", borderRadius: 8, display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontFamily: "inherit", justifyContent: collapsed ? "center" : "flex-start" }}>
          <span>{darkMode ? "☀️" : "🌙"}</span>
          {!collapsed && (darkMode ? "Light Mode" : "Dark Mode")}
        </button>
        {!collapsed && profile.name && (
          <div style={{ padding: "8px 10px", borderRadius: 10, background: "#ffffff10", display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: t.accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
              {profile.name[0].toUpperCase()}
            </div>
            <div>
              <div style={{ color: "#f1f5f9", fontSize: 12, fontWeight: 600 }}>{profile.name}</div>
              <div style={{ color: "#94a3b8", fontSize: 11 }}>{profile.age ? `${profile.age} yrs` : "Set up profile"}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({ t, chatHistory, progress, onNav, profile }) {
  const completedLessons = LESSONS.filter(l => progress[l.id]?.quizScore !== undefined);
  const totalQuestions = LESSONS.reduce((a, l) => a + l.quiz.length, 0);
  const totalCorrect = LESSONS.reduce((a, l) => a + (progress[l.id]?.quizScore || 0), 0);
  const tip = HEALTH_TIPS[new Date().getDay() % HEALTH_TIPS.length];
  const recentChats = chatHistory.slice(-3).reverse();

  // Mock weekly activity data
  const activityData = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day, i) => ({
    day, questions: chatHistory.filter(m => m.role === "user" && new Date(m.ts).getDay() === i).length || Math.floor(Math.random() * 3),
  }));

  return (
    <div style={{ padding: "28px 32px", overflowY: "auto", flex: 1 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 26, fontWeight: 700, color: t.text }}>
          {profile.name ? `Good day, ${profile.name} 👋` : "Welcome to Health Copilot 👋"}
        </div>
        <div style={{ color: t.muted, fontSize: 14, marginTop: 4 }}>Your personal AI health education companion</div>
      </div>

      {/* Tip Banner */}
      <div style={{ background: `linear-gradient(135deg, ${t.accentSoft}, ${t.blueSoft})`, border: `1px solid ${t.accent}40`, borderRadius: 16, padding: "16px 20px", marginBottom: 24, display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 24 }}>💡</span>
        <div>
          <div style={{ color: t.accent, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 2 }}>Today's Health Tip</div>
          <div style={{ color: t.text, fontSize: 14, fontWeight: 500 }}>{tip}</div>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        {[
          { icon: "💬", label: "Questions Asked", value: chatHistory.filter(m => m.role === "user").length, color: t.accent },
          { icon: "📚", label: "Lessons Done", value: `${completedLessons.length}/${LESSONS.length}`, color: t.green },
          { icon: "🎯", label: "Quiz Accuracy", value: totalQuestions > 0 ? `${Math.round((totalCorrect / totalQuestions) * 100)}%` : "—", color: t.warn },
        ].map(s => (
          <Card key={s.label} t={t}>
            <div style={{ fontSize: 22, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: s.color, fontFamily: "'Playfair Display', Georgia, serif" }}>{s.value}</div>
            <div style={{ color: t.muted, fontSize: 12, marginTop: 2 }}>{s.label}</div>
          </Card>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        {/* Activity Chart */}
        <Card t={t}>
          <div style={{ color: t.text, fontWeight: 600, fontSize: 14, marginBottom: 16 }}>📊 Weekly Activity</div>
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={activityData}>
              <XAxis dataKey="day" tick={{ fill: t.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: t.surface2, border: `1px solid ${t.border}`, borderRadius: 8, color: t.text, fontSize: 12 }} />
              <Line type="monotone" dataKey="questions" stroke={t.accent} strokeWidth={2} dot={{ fill: t.accent, r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Quick Actions */}
        <Card t={t}>
          <div style={{ color: t.text, fontWeight: 600, fontSize: 14, marginBottom: 14 }}>⚡ Quick Actions</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {[
              { icon: "💬", label: "Ask a health question", nav: "chat" },
              { icon: "🔍", label: "Check my symptoms", nav: "symptom" },
              { icon: "📚", label: "Start a lesson", nav: "learn" },
            ].map(a => (
              <button key={a.nav} onClick={() => onNav(a.nav)} style={{ background: t.surface2, border: `1px solid ${t.border}`, borderRadius: 10, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontFamily: "inherit", color: t.text, fontSize: 13, textAlign: "left", transition: "all 0.15s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = t.accent; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = t.border; }}
              >
                <span>{a.icon}</span>{a.label}<span style={{ marginLeft: "auto", color: t.dim }}>›</span>
              </button>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Conversations */}
      {recentChats.length > 0 && (
        <Card t={t}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div style={{ color: t.text, fontWeight: 600, fontSize: 14 }}>💬 Recent Conversations</div>
            <button onClick={() => onNav("history")} style={{ background: "none", border: "none", color: t.accent, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>View all →</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {recentChats.filter(m => m.role === "user").slice(0, 3).map((msg, i) => (
              <div key={i} style={{ background: t.surface2, borderRadius: 10, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 16 }}>💬</span>
                <div style={{ flex: 1 }}>
                  <div style={{ color: t.text, fontSize: 13, fontWeight: 500 }}>{msg.text.slice(0, 60)}{msg.text.length > 60 ? "..." : ""}</div>
                  <div style={{ color: t.muted, fontSize: 11, marginTop: 2 }}>{formatDate(msg.ts)}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Medical Disclaimer */}
      <div style={{ marginTop: 20, background: t.warnSoft, border: `1px solid ${t.warn}40`, borderRadius: 12, padding: "12px 16px", display: "flex", gap: 10 }}>
        <span>⚠️</span>
        <div style={{ color: t.warn, fontSize: 12, lineHeight: 1.5 }}>
          <strong>Medical Disclaimer:</strong> This app provides health education only — not medical advice, diagnosis, or treatment. Always consult a qualified healthcare professional for personal health concerns.
        </div>
      </div>
    </div>
  );
}

// ── Chat Screen ───────────────────────────────────────────────────────────────
function ChatScreen({ t, chatHistory, setChatHistory }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastQ, setLastQ] = useState("");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Local display messages (subset of chatHistory for this session + initial greeting)
  const [sessionStart] = useState(Date.now());
  const sessionMessages = chatHistory.filter(m => m.ts >= sessionStart - 1000);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatHistory, loading]);

  async function send(question, mode = "default") {
    if (!question.trim() || loading) return;
    const userMsg = { role: "user", text: question, ts: Date.now(), mode };
    setChatHistory(h => [...h, userMsg]);
    setInput("");
    setLastQ(question);
    setLoading(true);

    try {
      // Pass recent history for memory
      const history = chatHistory.slice(-8).map(m => ({ role: m.role, text: m.text }));
      const data = await callChat(question, mode, history);
      const botMsg = { role: data.type || "assistant", text: data.text, ts: Date.now(), urgency: data.urgency, showActions: data.type === "assistant" };
      setChatHistory(h => [...h, botMsg]);
    } catch (err) {
      setChatHistory(h => [...h, { role: "assistant", text: "Sorry, I couldn't connect. Please check your connection and try again.", ts: Date.now() }]);
    }
    setLoading(false);
  }

  const displayMsgs = chatHistory.length === 0 ? [] : chatHistory;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      {/* Header */}
      <div style={{ padding: "16px 24px", borderBottom: `1px solid ${t.border}`, background: t.surface, display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
        <span style={{ fontSize: 22 }}>💬</span>
        <div>
          <div style={{ color: t.text, fontWeight: 700, fontSize: 16 }}>AI Health Chat</div>
          <div style={{ color: t.muted, fontSize: 11 }}>Context-aware · Education only · Not medical advice</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: t.green, boxShadow: `0 0 6px ${t.green}` }} />
          <span style={{ color: t.muted, fontSize: 12 }}>AI Online</span>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16, background: t.bg }}>
        {/* Welcome */}
        {displayMsgs.filter(m => m.role === "user").length === 0 && (
          <div style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: "4px 18px 18px 18px", padding: "16px 18px", maxWidth: "85%" }}>
            <div style={{ color: t.text, fontSize: 14, lineHeight: 1.7 }}>
              Hi! I'm your AI Health Copilot 👋<br />
              Ask me any health question and I'll give you a structured, safe explanation.<br /><br />
              I remember our conversation context — so feel free to ask follow-up questions!
            </div>
          </div>
        )}

        {displayMsgs.map((msg, idx) => (
          <div key={idx}>
            {msg.role === "user" && (
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <div style={{ background: t.accent, borderRadius: "18px 18px 4px 18px", padding: "10px 16px", maxWidth: "75%", color: "#fff", fontSize: 14 }}>
                  {msg.text}
                  <div style={{ color: "#ffffff80", fontSize: 10, marginTop: 4, textAlign: "right" }}>{formatTime(msg.ts)}</div>
                </div>
              </div>
            )}
            {msg.role === "assistant" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {msg.urgency && msg.urgency !== "LOW" && (
                  <div style={{ ...URGENCY_COLORS(t)[msg.urgency], background: URGENCY_COLORS(t)[msg.urgency].bg, border: `1px solid ${URGENCY_COLORS(t)[msg.urgency].border}`, borderRadius: 10, padding: "6px 14px", display: "inline-flex", alignItems: "center", gap: 6, alignSelf: "flex-start" }}>
                    <span style={{ color: URGENCY_COLORS(t)[msg.urgency].text, fontSize: 12, fontWeight: 700 }}>
                      {msg.urgency === "HIGH" ? "🔴" : "🟡"} {URGENCY_COLORS(t)[msg.urgency].label}
                    </span>
                  </div>
                )}
                <div style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: "4px 18px 18px 18px", padding: "16px 18px", maxWidth: "85%", boxShadow: t.shadow }}>
                  <RenderText text={msg.text} t={t} />
                  <div style={{ color: t.dim, fontSize: 10, marginTop: 8, textAlign: "right" }}>{formatTime(msg.ts)}</div>
                </div>
                {msg.showActions && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, paddingLeft: 4 }}>
                    {[
                      { label: "💡 Simplify", mode: "default" },
                      { label: "🔬 Go Deeper", mode: "deeper" },
                      { label: "⚠️ Is it Serious?", mode: "serious" },
                      { label: "📋 Next Steps", mode: "nextSteps" },
                    ].map(chip => (
                      <button key={chip.mode} onClick={() => send(lastQ, chip.mode)} style={{ background: t.surface2, border: `1px solid ${t.border}`, color: t.text, padding: "5px 12px", borderRadius: 99, fontSize: 12, fontFamily: "inherit", cursor: "pointer", fontWeight: 500, transition: "all 0.15s" }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = t.accent; e.currentTarget.style.color = t.accent; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = t.border; e.currentTarget.style.color = t.text; }}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {msg.role === "emergency" && (
              <div style={{ background: t.dangerSoft, border: `2px solid ${t.danger}`, borderRadius: 14, padding: "16px 18px" }}>
                <RenderText text={msg.text} t={t} />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", gap: 5, paddingLeft: 4 }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: t.accent, animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: "14px 20px", borderTop: `1px solid ${t.border}`, background: t.surface, display: "flex", gap: 10, flexShrink: 0 }}>
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && !e.shiftKey && send(input)}
          placeholder="Ask a health question..."
          style={{ flex: 1, background: t.input, border: `1px solid ${t.border}`, borderRadius: 12, padding: "11px 16px", color: t.text, fontSize: 14, fontFamily: "inherit", outline: "none", transition: "border-color 0.15s" }}
          onFocus={e => { e.target.style.borderColor = t.accent; }}
          onBlur={e => { e.target.style.borderColor = t.border; }}
        />
        <button onClick={() => send(input)} disabled={loading || !input.trim()} style={{ background: input.trim() ? t.accent : t.border, border: "none", borderRadius: 12, padding: "11px 20px", color: input.trim() ? "#fff" : t.dim, fontFamily: "inherit", fontSize: 16, fontWeight: 700, cursor: input.trim() ? "pointer" : "default", transition: "all 0.2s" }}>↑</button>
      </div>
    </div>
  );
}

// ── Symptom Checker ───────────────────────────────────────────────────────────
function SymptomChecker({ t, setChatHistory }) {
  const STEPS = [
    { id: "main", q: "What's your main symptom?", options: ["Headache", "Stomach pain", "Fatigue", "Skin issue", "Breathing", "Other"] },
    { id: "duration", q: "How long have you had this?", options: ["Just started (< 1 day)", "A few days", "About a week", "More than a week", "Weeks or months"] },
    { id: "severity", q: "How severe is it?", options: ["Mild — barely noticeable", "Moderate — affecting my day", "Severe — very hard to function", "Comes and goes"] },
    { id: "other", q: "Any other symptoms?", options: ["Fever", "Nausea / vomiting", "Dizziness", "Fatigue", "None of these"] },
  ];

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function selectOption(option) {
    const newAnswers = { ...answers, [STEPS[step].id]: option };
    setAnswers(newAnswers);

    if (step < STEPS.length - 1) {
      setStep(s => s + 1);
    } else {
      // Build question from answers
      setLoading(true);
      const question = `I have ${newAnswers.main || "a symptom"} that started ${newAnswers.duration || "recently"}. Severity: ${newAnswers.severity || "moderate"}. Additional symptoms: ${newAnswers.other || "none"}.`;
      try {
        const data = await callChat(question, "symptom", []);
        setResult({ text: data.text, urgency: data.urgency });
        setChatHistory(h => [
          ...h,
          { role: "user", text: question, ts: Date.now() },
          { role: "assistant", text: data.text, ts: Date.now() + 1, urgency: data.urgency },
        ]);
      } catch {
        setResult({ text: "Sorry, I couldn't analyze your symptoms. Please try the chat instead.", urgency: "LOW" });
      }
      setLoading(false);
    }
  }

  function reset() { setStep(0); setAnswers({}); setResult(null); }

  if (loading) {
    return (
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", gap: 6 }}>
          {[0, 1, 2].map(i => <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: t.accent, animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />)}
        </div>
        <div style={{ color: t.muted, fontSize: 14 }}>Analyzing your symptoms...</div>
      </div>
    );
  }

  if (result) {
    const uc = URGENCY_COLORS(t)[result.urgency || "LOW"];
    return (
      <div style={{ flex: 1, overflowY: "auto", padding: "28px 32px" }}>
        <div style={{ maxWidth: 680 }}>
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 22, fontWeight: 700, color: t.text, marginBottom: 8 }}>Symptom Analysis</div>
          <div style={{ marginBottom: 20, display: "flex", gap: 10, flexWrap: "wrap" }}>
            {Object.entries(answers).map(([k, v]) => (
              <Badge key={k} label={v} color={t.accent} bg={t.accentSoft} />
            ))}
          </div>
          <div style={{ background: uc.bg, border: `1px solid ${uc.border}`, borderRadius: 12, padding: "10px 16px", marginBottom: 20, display: "inline-flex", gap: 8, alignItems: "center" }}>
            <span style={{ color: uc.text, fontWeight: 700, fontSize: 13 }}>
              {result.urgency === "HIGH" ? "🔴" : result.urgency === "MEDIUM" ? "🟡" : "🟢"} {uc.label}
            </span>
          </div>
          <Card t={t} style={{ marginBottom: 20 }}>
            <RenderText text={result.text} t={t} />
          </Card>
          <Btn onClick={reset} variant="ghost" t={t}>← Start Over</Btn>
        </div>
      </div>
    );
  }

  const current = STEPS[step];
  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "28px 32px" }}>
      <div style={{ maxWidth: 600 }}>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 22, fontWeight: 700, color: t.text, marginBottom: 6 }}>🔍 Symptom Checker</div>
        <div style={{ color: t.muted, fontSize: 13, marginBottom: 24 }}>Answer a few quick questions for a guided health assessment.</div>

        <ProgressBar value={step} max={STEPS.length} t={t} style={{ marginBottom: 28 }} />

        <div style={{ color: t.muted, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>Step {step + 1} of {STEPS.length}</div>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 20, fontWeight: 700, color: t.text, marginBottom: 20 }}>{current.q}</div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {current.options.map(opt => (
            <button key={opt} onClick={() => selectOption(opt)} style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 12, padding: "14px 18px", textAlign: "left", color: t.text, fontFamily: "inherit", fontSize: 14, cursor: "pointer", transition: "all 0.15s", display: "flex", alignItems: "center", justifyContent: "space-between" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = t.accent; e.currentTarget.style.background = t.accentSoft; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = t.border; e.currentTarget.style.background = t.surface; }}
            >
              {opt} <span style={{ color: t.dim }}>›</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Learn Screen ──────────────────────────────────────────────────────────────
function LearnScreen({ t, progress, setProgress }) {
  const [activeLesson, setActiveLesson] = useState(null);
  const [lessonStep, setLessonStep] = useState(0);
  const [inQuiz, setInQuiz] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [scores, setScores] = useState([]);
  const [done, setDone] = useState(false);

  function startLesson(lesson) { setActiveLesson(lesson); setLessonStep(0); setInQuiz(false); setQuizIdx(0); setSelected(null); setScores([]); setDone(false); }
  function backToList() { setActiveLesson(null); }

  function answerQuiz(idx) {
    if (selected !== null) return;
    setSelected(idx);
    const correct = idx === activeLesson.quiz[quizIdx].correct;
    const next = [...scores, correct];
    setScores(next);
    setTimeout(() => {
      if (quizIdx + 1 < activeLesson.quiz.length) { setQuizIdx(i => i + 1); setSelected(null); }
      else { setDone(true); setProgress(p => ({ ...p, [activeLesson.id]: { quizScore: next.filter(Boolean).length } })); }
    }, 1400);
  }

  if (!activeLesson) {
    return (
      <div style={{ flex: 1, overflowY: "auto", padding: "28px 32px" }}>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 26, fontWeight: 700, color: t.text, marginBottom: 6 }}>📚 Health Lessons</div>
        <div style={{ color: t.muted, fontSize: 14, marginBottom: 28 }}>Structured 2–3 minute lessons with quizzes</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
          {LESSONS.map(lesson => {
            const p = progress[lesson.id];
            const done = p?.quizScore !== undefined;
            return (
              <button key={lesson.id} onClick={() => startLesson(lesson)} style={{ background: t.surface, border: `1px solid ${done ? t.green : t.border}`, borderRadius: 16, padding: "20px", textAlign: "left", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background = t.surface2; e.currentTarget.style.borderColor = t.accent; }}
                onMouseLeave={e => { e.currentTarget.style.background = t.surface; e.currentTarget.style.borderColor = done ? t.green : t.border; }}
              >
                <div style={{ fontSize: 32, marginBottom: 10 }}>{lesson.icon}</div>
                <div style={{ color: t.text, fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{lesson.title}</div>
                <div style={{ color: t.muted, fontSize: 12, marginBottom: 10 }}>{lesson.subtitle}</div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ color: t.dim, fontSize: 11 }}>⏱ {lesson.duration}</span>
                  {done ? <Badge label={`${p.quizScore}/${lesson.quiz.length} ✓`} color={t.green} bg={t.greenSoft} /> : <Badge label="Start" color={t.accent} bg={t.accentSoft} />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (done) {
    const score = scores.filter(Boolean).length;
    const pct = Math.round((score / activeLesson.quiz.length) * 100);
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40, gap: 20, textAlign: "center" }}>
        <div style={{ fontSize: 64 }}>{pct >= 67 ? "🎉" : "📖"}</div>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 28, fontWeight: 700, color: t.text }}>{pct >= 67 ? "Excellent!" : "Keep learning!"}</div>
        <Card t={t} style={{ padding: "24px 40px" }}>
          <div style={{ fontSize: 48, fontWeight: 700, color: t.accent, fontFamily: "'Playfair Display', Georgia, serif" }}>{score}<span style={{ fontSize: 20, color: t.muted }}>/{activeLesson.quiz.length}</span></div>
          <div style={{ color: t.muted, fontSize: 13, marginTop: 4 }}>Quiz Score · {pct}%</div>
        </Card>
        <Btn onClick={backToList} variant="primary" t={t}>Back to Lessons</Btn>
      </div>
    );
  }

  if (inQuiz) {
    const q = activeLesson.quiz[quizIdx];
    return (
      <div style={{ flex: 1, overflowY: "auto", padding: "28px 32px" }}>
        <div style={{ maxWidth: 600 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <button onClick={() => setInQuiz(false)} style={{ background: "none", border: "none", color: t.muted, cursor: "pointer", fontSize: 20, fontFamily: "inherit" }}>‹</button>
            <div style={{ color: t.text, fontWeight: 700 }}>Quiz · {activeLesson.title}</div>
            <Badge label={`${quizIdx + 1}/${activeLesson.quiz.length}`} color={t.muted} bg={t.surface2} />
          </div>
          <ProgressBar value={quizIdx} max={activeLesson.quiz.length} t={t} />
          <Card t={t} style={{ marginTop: 20, marginBottom: 16 }}>
            <div style={{ color: t.muted, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>Question {quizIdx + 1}</div>
            <div style={{ color: t.text, fontSize: 17, fontWeight: 700, lineHeight: 1.4 }}>{q.q}</div>
          </Card>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {q.options.map((opt, i) => {
              let bg = t.surface, border = t.border, color = t.text;
              if (selected !== null) {
                if (i === q.correct) { bg = t.greenSoft; border = t.green; color = t.green; }
                else if (i === selected && i !== q.correct) { bg = t.dangerSoft; border = t.danger; color = t.danger; }
              }
              return (
                <button key={i} onClick={() => answerQuiz(i)} disabled={selected !== null} style={{ background: bg, border: `1px solid ${border}`, borderRadius: 12, padding: "13px 17px", textAlign: "left", color, fontFamily: "inherit", fontSize: 14, cursor: selected !== null ? "default" : "pointer", transition: "all 0.2s" }}>
                  <span style={{ color: t.dim, marginRight: 8 }}>{["A","B","C","D"][i]}.</span>{opt}
                </button>
              );
            })}
          </div>
          {selected !== null && (
            <Card t={t} style={{ marginTop: 14, background: selected === q.correct ? t.greenSoft : t.dangerSoft, border: `1px solid ${selected === q.correct ? t.green : t.danger}` }}>
              <div style={{ fontWeight: 700, color: selected === q.correct ? t.green : t.danger, marginBottom: 5 }}>{selected === q.correct ? "✓ Correct!" : "✗ Not quite"}</div>
              <div style={{ color: t.text, fontSize: 13 }}>{q.explanation}</div>
            </Card>
          )}
        </div>
      </div>
    );
  }

  const cur = activeLesson.steps[lessonStep];
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "16px 24px", borderBottom: `1px solid ${t.border}`, display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        <button onClick={backToList} style={{ background: "none", border: "none", color: t.muted, cursor: "pointer", fontSize: 20, fontFamily: "inherit" }}>‹</button>
        <span style={{ fontSize: 20 }}>{activeLesson.icon}</span>
        <div style={{ color: t.text, fontWeight: 700, fontSize: 15 }}>{activeLesson.title}</div>
        <Badge label={`${lessonStep + 1}/${activeLesson.steps.length}`} color={t.muted} bg={t.surface2} />
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "28px 32px" }}>
        <div style={{ maxWidth: 640 }}>
          <ProgressBar value={lessonStep + 1} max={activeLesson.steps.length} t={t} />
          <div style={{ color: t.muted, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginTop: 20, marginBottom: 8 }}>Step {lessonStep + 1} of {activeLesson.steps.length}</div>
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 24, fontWeight: 700, color: t.text, marginBottom: 18, lineHeight: 1.3 }}>{cur.title}</div>
          <div style={{ color: t.text, fontSize: 15, lineHeight: 1.85 }}>{cur.body}</div>
        </div>
      </div>
      <div style={{ padding: "14px 24px", borderTop: `1px solid ${t.border}`, display: "flex", gap: 10, flexShrink: 0 }}>
        {lessonStep > 0 && <Btn onClick={() => setLessonStep(s => s - 1)} variant="ghost" t={t} style={{ flex: 1 }}>← Back</Btn>}
        {lessonStep < activeLesson.steps.length - 1
          ? <Btn onClick={() => setLessonStep(s => s + 1)} variant="primary" t={t} style={{ flex: 2 }}>Next →</Btn>
          : <Btn onClick={() => setInQuiz(true)} variant="primary" t={t} style={{ flex: 2 }}>Take Quiz 🎯</Btn>
        }
      </div>
    </div>
  );
}

// ── History Screen ────────────────────────────────────────────────────────────
function HistoryScreen({ t, chatHistory, setChatHistory }) {
  const userMsgs = chatHistory.filter(m => m.role === "user");
  const grouped = userMsgs.reduce((acc, msg) => {
    const date = formatDate(msg.ts);
    if (!acc[date]) acc[date] = [];
    acc[date].push(msg);
    return acc;
  }, {});

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "28px 32px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 26, fontWeight: 700, color: t.text }}>📋 History</div>
          <div style={{ color: t.muted, fontSize: 14, marginTop: 4 }}>{userMsgs.length} questions asked</div>
        </div>
        {chatHistory.length > 0 && (
          <Btn onClick={() => { if (confirm("Clear all history?")) setChatHistory([]); }} variant="danger" t={t}>Clear All</Btn>
        )}
      </div>

      {userMsgs.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: t.muted }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>💬</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: t.text }}>No history yet</div>
          <div style={{ fontSize: 13, marginTop: 6 }}>Start asking health questions in the chat!</div>
        </div>
      ) : (
        Object.entries(grouped).reverse().map(([date, msgs]) => (
          <div key={date} style={{ marginBottom: 24 }}>
            <div style={{ color: t.muted, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>{date}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {msgs.map((msg, i) => (
                <Card key={i} t={t} style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <span style={{ fontSize: 16, marginTop: 1 }}>💬</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ color: t.text, fontSize: 14 }}>{msg.text}</div>
                      <div style={{ color: t.dim, fontSize: 11, marginTop: 4 }}>{formatTime(msg.ts)}</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

// ── Profile Screen ────────────────────────────────────────────────────────────
function ProfileScreen({ t, profile, setProfile }) {
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);

  function save() {
    setProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const field = (label, key, type = "text", placeholder = "") => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", color: t.muted, fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 }}>{label}</label>
      <input type={type} value={form[key] || ""} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} placeholder={placeholder}
        style={{ width: "100%", background: t.input, border: `1px solid ${t.border}`, borderRadius: 10, padding: "10px 14px", color: t.text, fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }}
        onFocus={e => { e.target.style.borderColor = t.accent; }}
        onBlur={e => { e.target.style.borderColor = t.border; }}
      />
    </div>
  );

  const select = (label, key, options) => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", color: t.muted, fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 }}>{label}</label>
      <select value={form[key] || ""} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        style={{ width: "100%", background: t.input, border: `1px solid ${t.border}`, borderRadius: 10, padding: "10px 14px", color: form[key] ? t.text : t.muted, fontSize: 14, fontFamily: "inherit", outline: "none" }}>
        <option value="">Select...</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "28px 32px" }}>
      <div style={{ maxWidth: 560 }}>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 26, fontWeight: 700, color: t.text, marginBottom: 6 }}>👤 Profile</div>
        <div style={{ color: t.muted, fontSize: 14, marginBottom: 28 }}>Your profile helps personalize health guidance.</div>

        <Card t={t} style={{ marginBottom: 20 }}>
          <div style={{ color: t.text, fontWeight: 700, fontSize: 14, marginBottom: 16 }}>Personal Information</div>
          {field("Name", "name", "text", "Your first name")}
          {field("Age", "age", "number", "e.g. 24")}
          {select("Biological Sex", "sex", ["Male", "Female", "Prefer not to say"])}
        </Card>

        <Card t={t} style={{ marginBottom: 20 }}>
          <div style={{ color: t.text, fontWeight: 700, fontSize: 14, marginBottom: 16 }}>Health Goals</div>
          {select("Primary Goal", "goal", ["Improve fitness", "Better nutrition", "Stress management", "Better sleep", "General wellness", "Manage a condition"])}
          <div style={{ marginBottom: 0 }}>
            <label style={{ display: "block", color: t.muted, fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 }}>Notes / Conditions</label>
            <textarea value={form.notes || ""} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Any health conditions or notes for the AI to consider..." rows={3}
              style={{ width: "100%", background: t.input, border: `1px solid ${t.border}`, borderRadius: 10, padding: "10px 14px", color: t.text, fontSize: 14, fontFamily: "inherit", outline: "none", resize: "vertical", boxSizing: "border-box" }}
              onFocus={e => { e.target.style.borderColor = t.accent; }}
              onBlur={e => { e.target.style.borderColor = t.border; }}
            />
          </div>
        </Card>

        <Btn onClick={save} variant={saved ? "success" : "primary"} t={t} style={{ width: "100%" }}>
          {saved ? "✓ Saved!" : "Save Profile"}
        </Btn>

        <div style={{ marginTop: 24, background: t.surface2, border: `1px solid ${t.border}`, borderRadius: 12, padding: "14px 16px" }}>
          <div style={{ color: t.muted, fontSize: 12, lineHeight: 1.6 }}>
            🔒 <strong>Privacy:</strong> Your profile is stored locally on your device only. It is never sent to any server except as context for AI health responses.
          </div>
        </div>
      </div>
    </div>
  );
}

// ── App Root ──────────────────────────────────────────────────────────────────
export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [page, setPage] = useState("dashboard");
  const [chatHistory, setChatHistory] = useState([]);
  const [progress, setProgress] = useState({});
  const [profile, setProfile] = useState({ name: "", age: "", sex: "", goal: "", notes: "" });

  const t = getTheme(darkMode);

  // Persist to localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("hc_data");
      if (saved) {
        const d = JSON.parse(saved);
        if (d.chatHistory) setChatHistory(d.chatHistory);
        if (d.progress) setProgress(d.progress);
        if (d.profile) setProfile(d.profile);
        if (d.darkMode !== undefined) setDarkMode(d.darkMode);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("hc_data", JSON.stringify({ chatHistory: chatHistory.slice(-100), progress, profile, darkMode }));
    } catch {}
  }, [chatHistory, progress, profile, darkMode]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; }
        body { background: ${t.bg}; font-family: 'Inter', -apple-system, 'Segoe UI', sans-serif; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${t.border}; border-radius: 4px; }
        input::placeholder, textarea::placeholder { color: ${t.dim}; }
        select option { background: ${t.surface}; color: ${t.text}; }
        @keyframes pulse { 0%,100% { opacity:.3; transform:scale(.8); } 50% { opacity:1; transform:scale(1.2); } }
      `}</style>

      <div style={{ display: "flex", height: "100vh", background: t.bg, overflow: "hidden" }}>
        {/* Sidebar */}
        <Sidebar active={page} onNav={setPage} t={t} darkMode={darkMode} onToggleDark={() => setDarkMode(d => !d)} profile={profile} />

        {/* Main Content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {page === "dashboard" && <Dashboard t={t} chatHistory={chatHistory} progress={progress} onNav={setPage} profile={profile} />}
          {page === "chat" && <ChatScreen t={t} chatHistory={chatHistory} setChatHistory={setChatHistory} />}
          {page === "symptom" && <SymptomChecker t={t} setChatHistory={setChatHistory} />}
          {page === "learn" && <LearnScreen t={t} progress={progress} setProgress={setProgress} />}
          {page === "history" && <HistoryScreen t={t} chatHistory={chatHistory} setChatHistory={setChatHistory} />}
          {page === "profile" && <ProfileScreen t={t} profile={profile} setProfile={setProfile} />}
        </div>
      </div>
    </>
  );
}
