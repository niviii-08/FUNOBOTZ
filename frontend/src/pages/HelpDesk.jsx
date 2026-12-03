import { useState, useEffect } from "react";
import KITS from "../data/kits.js";
import "./HelpDesk.css";

const CATEGORIES = [
  { id: "all", label: "🌟 All", color: "var(--neon-cyan)" },
  { id: "general", label: "📦 Getting Started", color: "var(--neon-green)" },
  { id: "hardware", label: "🔧 Hardware", color: "var(--neon-orange)" },
  { id: "circuit", label: "⚡ Circuits", color: "var(--neon-yellow)" },
  { id: "app", label: "💻 AI Guide", color: "var(--neon-purple)" },
  { id: "story", label: "📖 Story Mode", color: "var(--neon-pink)" },
];

const FAQS = [
  // General
  { cat: "general", kit: null, q: "Where do I find my Kit ID?", a: "It's printed on the label on your kit box — a 5-character code like QK101, TK201, HT301, or HX401. Check the side or back of the box. You can also just tap the robot you want on the Launch Pad!" },
  { cat: "general", kit: null, q: "What does each Kit ID mean?", a: "QK101 = Quacky Duck (Beginner), TK201 = Tiko Scorpion (Intermediate), HT301 = Hoot Owl (Beginner), HX401 = Hexi Spinner (Intermediate). Enter your Kit ID and the AI instantly loads your robot's complete guide." },
  { cat: "general", kit: null, q: "Do I need to build in any particular order?", a: "You can start with any kit! But we recommend Quacky (QK101) or Hoot (HT301) first since they're Beginner level. Then move to Tiko (TK201) or Hexi (HX401) for Intermediate builds." },
  { cat: "general", kit: null, q: "Do I need an adult to help?", a: "For cutting paper and connecting batteries, having a grown-up nearby is a good idea. The AI guide will always tell you when to ask for adult help. Everything else is designed for ages 8+ to handle independently." },
  { cat: "general", kit: null, q: "Can I decorate my robot?", a: "Yes! Decoration is the final stage of every build. Markers, stickers, colored paper, googly eyes — all fair game. Just make sure the robot is fully built AND tested before decorating so you don't cover anything you might need to fix." },
  { cat: "general", kit: null, q: "What if I lose a part?", a: "Contact the shop you bought the kit from for a replacement. In the meantime, ask the Build Station AI — it can often suggest workarounds or substitutions so you don't have to stop your build." },

  // Hardware — Quacky
  { cat: "hardware", kit: "QK101", q: "My Quacky is not moving at all. What do I check?", a: "Three things in order: (1) Are all wires connected tightly to the motor terminals? (2) Is the battery fresh — swap it if unsure. (3) Are the red and black wires on the correct + and - sides? Fix one thing at a time and test after each change." },
  { cat: "hardware", kit: "QK101", q: "The battery feels warm or hot on Quacky. Is that okay?", a: "No — disconnect it right away! A warm battery means the + and - wires are swapped (short circuit). Flip them around before reconnecting. If very hot, wait a few minutes before touching it." },
  { cat: "hardware", kit: "QK101", q: "Quacky's wheel is stuck. How do I fix it?", a: "Try rotating the wheel manually to find the blockage. Check for paper bits caught in the axle — these are the most common culprit. Remove, clear the obstruction, and reattach firmly." },
  { cat: "hardware", kit: "QK101", q: "Quacky is moving very slowly. Why?", a: "Almost always a low battery! Swap in a fresh one first. If still slow, check the wheels aren't rubbing against the paper body — even a little friction really slows things down." },
  { cat: "hardware", kit: "QK101", q: "How do I balance Quacky so it doesn't tip?", a: "The battery is usually the heaviest part. Try sliding it slightly toward whichever end is lifting up. Small adjustments make a big difference for balance!" },

  // Hardware — Tiko
  { cat: "hardware", kit: "TK201", q: "Tiko's claws aren't moving when I press the button.", a: "Check that the thread/string is tied to the motor spool and is taut (not slack). Press and HOLD the button — it needs continuous current to pull the string. If only one claw moves, check that claw's individual string route." },
  { cat: "hardware", kit: "TK201", q: "The motor is spinning but Tiko's claws don't move.", a: "The thread may not be tied to the motor spool, or it's slipped off. Stop the motor, re-tie the thread firmly to the spool, and test again. It should pull the string as it spins." },
  { cat: "hardware", kit: "TK201", q: "Tiko keeps falling over during the build.", a: "Re-check all body folds are secure and pressed flat. The tail section at the back helps counterbalance the front. Place Tiko on a flat surface for testing — uneven surfaces cause tipping." },

  // Hardware — Hoot
  { cat: "hardware", kit: "HT301", q: "Hoot's LED eyes aren't lighting up at all.", a: "The most common reason is reversed polarity. Remember: the LONG LED leg must connect to the + (positive) tape path. Try flipping the LED 180°. Also press firmly on all tape connections — loose tape is the #2 culprit." },
  { cat: "hardware", kit: "HT301", q: "Only one of Hoot's eyes lights up.", a: "The non-glowing LED has a connection issue. Check both legs of that LED have clean, firmly-pressed tape contact on both sides. Sometimes the tape peels up slightly — press it back down hard." },
  { cat: "hardware", kit: "HT301", q: "Hoot's LEDs are flickering.", a: "Battery may be loose — press firmly on the tape connection at the battery. Also check all tape runs are fully adhered (no peeling sections). If flickering continues, try a fresh battery." },

  // Hardware — Hexi
  { cat: "hardware", kit: "HX401", q: "Hexi wobbles when it spins. How do I fix it?", a: "Watch which side of the platform rises up as it spins — that's the lighter side. Fold a tiny square of paper and place it on the lighter side for weight. Test and repeat until the spin is smooth. Patience is key!" },
  { cat: "hardware", kit: "HX401", q: "Hexi won't spin at all.", a: "Check the switch is connected and in the ON position. Verify all wires are taped securely — loose wires can disconnect under the motor's vibration. Also check the battery is fresh." },
  { cat: "hardware", kit: "HX401", q: "The platform disc keeps flying off Hexi.", a: "The disc must be pushed FULLY onto the motor axle until it seats properly. If it still flies off, add a tiny piece of tape to hold it while still allowing rotation." },

  // Circuit
  { cat: "circuit", kit: null, q: "How does the switch connect to the circuit?", a: "The switch acts like a door for electricity: Battery + terminal → switch input → switch output → motor + terminal. Then battery - terminal directly to motor - terminal. The switch opens and closes the electrical path." },
  { cat: "circuit", kit: null, q: "What's the difference between red and black wires?", a: "Red = Positive (+). Black = Negative (−). This is a universal standard in electronics. Always connect red to the + terminal of your battery and black to the − terminal. Mixing them up won't break things permanently — just disconnect and swap them." },
  { cat: "circuit", kit: "HT301", q: "How does conductive tape work for Hoot's circuit?", a: "Conductive tape contains metal (usually copper) that lets electricity flow through it — like a flat wire. You lay it in two paths: one from + battery terminal, one from - battery terminal. The LED bridges both paths and lights up when current flows through it." },
  { cat: "circuit", kit: "HT301", q: "What happens if the + and - tape paths touch each other?", a: "A short circuit! Electricity takes the shortcut instead of going through the LED. Always keep the + and - tape paths separated by at least a few millimeters. Use a small paper bridge to cross over one path safely if needed." },
  { cat: "circuit", kit: "TK201", q: "How does pressing the button make Tiko's claws move?", a: "The button completes the circuit: when you press it, electricity flows from battery → through button → to motor. The motor spins, winding up the thread, which pulls the claws. Release the button and the spring action returns the claws." },

  // AI Guide
  { cat: "app", kit: null, q: "How do I use voice input in the chatbot?", a: "Click the 🎤 microphone button in the Build Station. Speak clearly and it will transcribe your question. When the button turns red, it's actively listening. The AI will also read its reply back to you after a voice question! Works best in Chrome." },
  { cat: "app", kit: null, q: "How do I send a photo of my robot build?", a: "Click the 📷 camera button in the Build Station input bar. Select a photo from your device. A preview will appear — then hit Send. The AI analyses exactly what it sees in your build and gives specific feedback!" },
  { cat: "app", kit: null, q: "Why does the AI give one step at a time instead of everything at once?", a: "That's by design! The PDF learning system guides you step-by-step so you don't get overwhelmed. Each instruction you follow builds your understanding before the next step. It mirrors how a real teacher would help in person." },
  { cat: "app", kit: null, q: "What is the 'Mark Stage Done' button in the sidebar?", a: "When you finish a build stage, click this button to mark it complete and advance to the next stage. This updates your progress tracker and changes the AI's guidance style to match your new stage!" },
  { cat: "app", kit: null, q: "What does the progress tracker show?", a: "It shows your build stage (1–12), completed stages, confidence level (tracked by the AI based on your questions and successes), and any errors/issues you've encountered. It helps the AI give you the right level of support at every moment." },
  { cat: "app", kit: null, q: "Why does the AI use story references like 'help Quacky cross the river'?", a: "Story-based learning is a core part of Funobotz! Connecting technical tasks to an adventure story keeps young learners emotionally engaged and makes the learning more memorable. The robot's mission gives purpose to every wire you connect!" },

  // Story Mode
  { cat: "story", kit: "QK101", q: "What is Quacky's story?", a: "Quacky the duck wants to cross the big river but its movement system is broken! As the engineer, you'll repair Quacky's motor and circuit so it can finally complete its river crossing adventure. 🌊🦆" },
  { cat: "story", kit: "TK201", q: "What is Tiko's story?", a: "Tiko the scorpion lost its ability to move its claws in a desert sandstorm. You'll rebuild the thread mechanism so Tiko can pinch again and defend its desert home! 🏜️🦂" },
  { cat: "story", kit: "HT301", q: "What is Hoot's story?", a: "Hoot the owl lost its glowing eyes in a forest storm and can't see in the dark. Help Hoot regain its sight by building a working LED circuit — make those eyes glow again! 🌲🦉" },
  { cat: "story", kit: "HX401", q: "What is Hexi's story?", a: "Hexi needs to spin perfectly to generate power for the robot city! Help balance and build the rotating system so Hexi can spin smoothly and keep the city's lights on! ⚡🌀" },
  { cat: "story", kit: null, q: "Why does Funobotz use stories for learning?", a: "Stories make abstract concepts emotionally meaningful. When a child fixes Quacky's motor 'so it can cross the river', they're not just connecting wires — they're on a mission. This creates stronger memory, more motivation, and greater creativity throughout the build." },
];

export default function HelpDesk({ kitId }) {
  const lockedToKit = !!kitId;
  const kit = kitId ? KITS[kitId] : null;

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  // When a kit is selected, default filter to that kit; otherwise show all
  const [kitFilter, setKitFilter] = useState(kitId || "all");
  const [openIdx, setOpenIdx] = useState(null);

  // Sync kit filter if kitId prop changes
  useEffect(() => {
    setKitFilter(kitId || "all");
  }, [kitId]);

  const filtered = FAQS.filter(f => {
    const matchCat = category === "all" || f.cat === category;
    const matchKit = kitFilter === "all" || !f.kit || f.kit === kitFilter;
    const matchSearch = !search
      || f.q.toLowerCase().includes(search.toLowerCase())
      || f.a.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchKit && matchSearch;
  });

  return (
    <div className="hd-page">
      {/* Header */}
      <div className="hd-header">
        <div className="hd-header-tag">💡 Builder Knowledge Base</div>
        <h1 className="hd-title">Help <span className="shimmer-text">Desk</span></h1>
        {lockedToKit ? (
          <p className="hd-subtitle">
            Showing help for your kit: <strong style={{ color: kit.color }}>{kit.emoji} {kit.name} ({kitId})</strong>
            <br />
            <span style={{ fontSize: "13px", opacity: 0.7 }}>General & circuit FAQs are also shown. Use the kit filter below to see all kits.</span>
          </p>
        ) : (
          <p className="hd-subtitle">
            {FAQS.length} answers covering all 4 robot kits · circuits · AI guide features · story missions
          </p>
        )}
        <div className="hd-stats-row">
          {[
            { icon: "🤖", num: 4, label: "Kits Covered" },
            { icon: "💬", num: FAQS.length, label: "Q&As" },
            { icon: "⚡", num: 8, label: "Circuit FAQs" },
            { icon: "🔧", num: 12, label: "Hardware Tips" },
          ].map(s => (
            <div key={s.label} className="hd-stat">
              <span className="hd-stat-icon">{s.icon}</span>
              <span className="hd-stat-num">{s.num}</span>
              <span className="hd-stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="hd-controls">
        <div className="hd-search-wrap">
          <span className="hd-search-icon">🔍</span>
          <input
            className="hd-search"
            placeholder="Search questions…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && <button className="hd-search-clear" onClick={() => setSearch("")}>✕</button>}
        </div>

        <div className="hd-filter-row">
          <div className="hd-cats">
            {CATEGORIES.map(c => (
              <button
                key={c.id}
                className={`hd-cat-btn ${category === c.id ? "active" : ""}`}
                style={category === c.id ? { borderColor: c.color, color: c.color, background: c.color + "15" } : {}}
                onClick={() => setCategory(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="hd-kit-filter">
            {/* Kit filter: always show all options but highlight current kit if locked */}
            {[
              { id: "all", label: "All Kits" },
              { id: "QK101", label: "🦆 QK101" },
              { id: "TK201", label: "🦂 TK201" },
              { id: "HT301", label: "🦉 HT301" },
              { id: "HX401", label: "🌀 HX401" },
            ].map(k => (
              <button
                key={k.id}
                className={`hd-kit-btn ${kitFilter === k.id ? "active" : ""}`}
                style={
                  lockedToKit && k.id === kitId && kitFilter === k.id
                    ? { borderColor: kit.color, color: kit.color, background: kit.color + "20" }
                    : {}
                }
                onClick={() => setKitFilter(k.id)}
              >
                {k.label}
                {lockedToKit && k.id === kitId && (
                  <span style={{ fontSize: "9px", marginLeft: 3, opacity: 0.8 }}>✓</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="hd-results-bar">
        <span>{filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>
        {(search || category !== "all" || kitFilter !== (kitId || "all")) && (
          <button className="hd-clear-all" onClick={() => { setSearch(""); setCategory("all"); setKitFilter(kitId || "all"); }}>
            Reset filters ✕
          </button>
        )}
      </div>

      {/* FAQ List */}
      <div className="hd-faqs">
        {filtered.length === 0 ? (
          <div className="hd-empty">
            <span>🔍</span>
            <p>No results found. Try different search terms or ask the AI in Build Station!</p>
            <a href="/" className="hd-empty-link">→ Go to Build Station</a>
          </div>
        ) : (
          filtered.map((faq, i) => {
            const catInfo = CATEGORIES.find(c => c.id === faq.cat);
            return (
              <div key={i} className={`hd-faq ${openIdx === i ? "open" : ""}`} onClick={() => setOpenIdx(openIdx === i ? null : i)}>
                <div className="hd-faq-header">
                  <div className="hd-faq-left">
                    {faq.kit && (
                      <span className="hd-faq-kit-tag">
                        {faq.kit === "QK101" ? "🦆" : faq.kit === "TK201" ? "🦂" : faq.kit === "HT301" ? "🦉" : "🌀"} {faq.kit}
                      </span>
                    )}
                    <span className="hd-faq-cat" style={{ color: catInfo?.color }}>
                      {catInfo?.label.split(" ").pop()}
                    </span>
                    <h3 className="hd-faq-q">{faq.q}</h3>
                  </div>
                  <span className="hd-faq-toggle">{openIdx === i ? "▲" : "▼"}</span>
                </div>
                {openIdx === i && (
                  <div className="hd-faq-answer">
                    <p>{faq.a}</p>
                    <div className="hd-faq-footer">
                      <span>Still stuck? Ask the AI in Build Station for step-by-step help! →</span>
                      <a href="/" className="hd-faq-cta">Open AI Guide</a>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Design thinking section */}
      <div className="hd-dt-section">
        <h2 className="hd-dt-title">🧠 The Funobotz Learning Philosophy</h2>
        <div className="hd-dt-grid">
          {[
            { icon: "🏗️", title: "Learning by Doing", desc: "Students physically build robots, connect circuits, and interact with real components. Hands-on beats textbooks every time." },
            { icon: "📖", title: "Story-Driven Missions", desc: "Every kit is connected to characters, stories, and missions. Instead of following instructions, students go on adventures." },
            { icon: "🔄", title: "Design Thinking", desc: "Observe → Imagine → Create → Test → Improve. Students think like engineers and innovators throughout the build." },
            { icon: "🎯", title: "Step-by-Step AI Guidance", desc: "The AI guide gives one instruction at a time, celebrates every win, and never overwhelms — just like the best teacher." },
          ].map(item => (
            <div key={item.title} className="hd-dt-card">
              <div className="hd-dt-icon">{item.icon}</div>
              <h3 className="hd-dt-card-title">{item.title}</h3>
              <p className="hd-dt-card-desc">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <footer className="hd-footer">
        <p>Still have questions? <a href="/build">Ask the AI Guide →</a></p>
      </footer>
    </div>
  );
}
