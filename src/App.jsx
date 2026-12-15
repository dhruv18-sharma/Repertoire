import { motion, useInView, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import emailjs from "@emailjs/browser";
import TechBackground from "./components/TechBackground";

// ── EmailJS credentials (fill these in after EmailJS setup) ──────────────────
const EMAILJS_SERVICE_ID  = "service_inxnzfg";   // e.g. "service_xxxxxxx"
const EMAILJS_TEMPLATE_ID = "template_umja7de";  // e.g. "template_xxxxxxx"
const EMAILJS_PUBLIC_KEY  = "5S3oTz7Qcxwwoc7nH";   // e.g. "abc123XYZ"

// ── Data ──────────────────────────────────────────────────────────────────────

const ROLES = ["Full-Stack Engineer", "MERN Developer", "AI Integrator", "Problem Solver"];

const LINKS = {
  github: "https://github.com/dhruv18-sharma",
  linkedin: "https://www.linkedin.com/in/dhruv-sharma-041216304/",
  email: "mailto:dhruv141421@gmail.com",
  // No resume file is hosted in public/ yet, so the Resume CTA points to
  // LinkedIn (where the latest resume/profile lives) until one is added.
  resume: "https://www.linkedin.com/in/dhruv-sharma-041216304/",
};

const STATS = [
  { value: 3,   suffix: "+",  label: "Projects Shipped" },
  { value: 3,   suffix: "+",  label: "Years Coding" },
  { value: 15,  suffix: "+",  label: "Technologies" },
  { value: 100, suffix: "%",  label: "Dedication" },
];

const SKILLS = [
  "React", "Node.js", "Express", "MongoDB", "PostgreSQL",
  "TypeScript", "Python", "C++", "Java", "SQL",
  "REST APIs", "JWT Auth", "Docker", "Git", "Vite",
  "TailwindCSS", "Framer Motion",
];

const EXPERIENCE = [
  {
    role: "Web Developer Intern",
    org: "AndGate Informatics",
    meta: "5-week internship",
    points: [
      "Built and enhanced responsive web applications with React.js, JavaScript, HTML and CSS, focusing on usability and performance.",
      "Built and integrated RESTful APIs with Node.js, connecting frontend components to backend services.",
      "Worked with MongoDB for data storage, retrieval and management across full-stack features.",
    ],
    tags: ["React.js", "Node.js", "MongoDB", "REST APIs"],
  },
  {
    role: "B.Tech, Computer Science",
    org: "SRM IST Delhi-NCR, Ghaziabad",
    meta: "4th year · Graduating 2027 · Based in Noida, India",
    points: [
      "Final-year Computer Science student building full-stack products with the MERN stack and Python.",
      "Open to internships and full-time software developer roles (2027 batch).",
    ],
    tags: ["Computer Science", "2027 Batch", "Noida / Remote"],
  },
];

const CERTIFICATIONS = [
  "HackerRank — Java (Basic)",
  "HackerRank — Python (Basic)",
];

const PROJECTS = [
  {
    id: 0,
    title: "Defence Fleet Management",
    badge: "MERN Stack",
    from: "#06b6d4", to: "#3b82f6",
    glow: "rgba(6,182,212,0.22)",
    description: "Secure, role-based digital workflow for maintenance requests and supplier coordination across fleets.",
    detail: "A comprehensive fleet management system built for defence operations. Features role-based access control (Admin, Technician, Supplier), digital maintenance request workflows, supplier coordination tools, and real-time status tracking. Fully secured with JWT authentication on a MERN stack.",
    tags: ["MongoDB", "Express", "React", "Node.js", "JWT", "RBAC"],
    github: "https://github.com/dhruv18-sharma/Defence-Fleet-Management-System",
    demo: "https://defence-fleet-management-system.onrender.com/",
  },
  {
    id: 1,
    title: "Buy-By-Me",
    badge: "E-Commerce",
    from: "#8b5cf6", to: "#7c3aed",
    glow: "rgba(139,92,246,0.22)",
    description: "Full-stack storefront with dynamic catalog filtering, cart management, and MongoDB Atlas cloud integration.",
    detail: "A fully featured e-commerce platform with product catalog, advanced filtering, cart & wishlist, Stripe payment integration, and order tracking. Admin dashboard for product and order management, deployed on MongoDB Atlas for scalable cloud storage.",
    tags: ["React", "Node.js", "MongoDB Atlas", "Stripe", "Redux"],
    github: "https://github.com/dhruv18-sharma/Buy-By-Me",
    demo: "https://buy-by-me.vercel.app/",
  },
  {
    id: 2,
    title: "V.A.N.U.",
    badge: "AI Engine",
    from: "#ec4899", to: "#be123c",
    glow: "rgba(236,72,153,0.22)",
    description: "Hands-free desktop voice assistant integrating natural TTS, speech recognition, and hand-tracking controls.",
    detail: "V.A.N.U. (Voice Activated Natural User Interface) is a hands-free desktop AI assistant combining speech recognition, text-to-speech, and real-time hand gesture tracking via MediaPipe & OpenCV. Supports system commands, web search, and custom workflows — entirely voice and gesture driven.",
    tags: ["Python", "OpenCV", "MediaPipe", "pyttsx3", "SpeechRecognition"],
    github: "https://github.com/dhruv18-sharma/V.A.N.U",
    demo: null,
  },
];

// ── Animation Variants ────────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09 } },
};

// ── Custom glow cursor ────────────────────────────────────────────────────────

function GlowCursor() {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const sx = useSpring(x, { stiffness: 350, damping: 38 });
  const sy = useSpring(y, { stiffness: 350, damping: 38 });

  useEffect(() => {
    const move = (e) => { x.set(e.clientX); y.set(e.clientY); };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, [x, y]);

  return (
    <motion.div
      className="fixed pointer-events-none z-[9999]"
      style={{
        x: sx, y: sy,
        translateX: "-50%", translateY: "-50%",
        width: 340, height: 340,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(6,182,212,0.07) 0%, transparent 70%)",
      }}
    />
  );
}

// ── Count-up stat card ────────────────────────────────────────────────────────

function StatCard({ value, suffix, label, inView }) {
  // Default to the final value so stats never sit at 0 if the
  // scroll-triggered count-up does not fire (e.g. no-JS/crawler/short viewport).
  const [count, setCount] = useState(value);

  useEffect(() => {
    if (!inView) return;
    let raf;
    const start = performance.now();
    const duration = 1300;
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setCount(Math.floor(ease * value));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setCount(value);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="glass rounded-2xl p-6 text-center border border-slate-800 hover:border-cyan-500/30 transition-colors"
    >
      <div className="text-4xl font-black gradient-text mb-1">
        {count}{suffix}
      </div>
      <div className="text-sm text-slate-400">{label}</div>
    </motion.div>
  );
}

// ── Contact Modal ─────────────────────────────────────────────────────────────

function ContactModal({ onClose }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const handler = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Valid email required";
    if (!form.message.trim()) e.message = "Message is required";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setStatus("sending");
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name:    form.name,
          from_email:   form.email,
          message:      form.message,
          reply_to:     form.email,
        },
        EMAILJS_PUBLIC_KEY
      );
      setStatus("sent");
    } catch (err) {
      console.error("EmailJS error:", err);
      setStatus("error");
    }
  };

  const field = (key, props) => (
    <div className="flex flex-col gap-1">
      {props.textarea ? (
        <textarea
          {...props}
          value={form[key]}
          onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: "" }); }}
          aria-label={props.placeholder}
          className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none transition-all resize-none"
        />
      ) : (
        <input
          {...props}
          value={form[key]}
          onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: "" }); }}
          aria-label={props.placeholder}
          className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none transition-all"
        />
      )}
      {errors[key] && <span className="text-xs text-rose-400 pl-1">{errors[key]}</span>}
    </div>
  );

  return (
    <motion.div
      id="contact-modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(10px)" }}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0, y: 40 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        className="glass rounded-3xl p-8 w-full max-w-md border border-slate-700 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          id="contact-modal-close"
          aria-label="Close contact form"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors flex items-center justify-center text-base"
        >
          ✕
        </button>

        <AnimatePresence mode="wait">
          {/* ── Success ── */}
          {status === "sent" && (
            <motion.div
              key="success"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-8"
            >
              <motion.div
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 0.5 }}
                className="text-6xl mb-4"
              >
                🚀
              </motion.div>
              <h3 className="text-2xl font-bold text-white mb-2">Message Sent!</h3>
              <p className="text-slate-400 text-sm mb-6">
                Your message landed in Dhruv's inbox. Expect a reply within 24 hours!
              </p>
              <button
                id="contact-success-close"
                onClick={onClose}
                className="px-6 py-2 rounded-xl text-sm font-semibold text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/10 transition-colors"
              >
                Close
              </button>
            </motion.div>
          )}

          {/* ── Error ── */}
          {status === "error" && (
            <motion.div
              key="error"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-8"
            >
              <div className="text-6xl mb-4">⚠️</div>
              <h3 className="text-2xl font-bold text-white mb-2">Something went wrong</h3>
              <p className="text-slate-400 text-sm mb-6">
                Couldn't send the email. Please try again or reach out directly at <span className="text-cyan-400">dhruv141421@gmail.com</span>.
              </p>
              <button
                onClick={() => setStatus("idle")}
                className="px-6 py-2 rounded-xl text-sm font-semibold text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/10 transition-colors"
              >
                Try Again
              </button>
            </motion.div>
          )}

          {/* ── Form ── */}
          {(status === "idle" || status === "sending") && (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="h-1 w-20 rounded-full mb-6" style={{ background: "linear-gradient(90deg,#06b6d4,#6366f1,#c084fc)" }} />
              <h3 className="text-2xl font-bold text-white mb-1">Get in Touch</h3>
              <p className="text-slate-400 text-sm mb-6">I'll get back to you within 24 hours.</p>
              <form id="contact-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
                {field("name",    { id: "field-name",    placeholder: "Your Name",                  required: true })}
                {field("email",   { id: "field-email",   placeholder: "your@email.com", type: "email", required: true })}
                {field("message", { id: "field-message", placeholder: "Tell me about your project...", rows: 4, textarea: true, required: true })}
                <motion.button
                  id="contact-submit"
                  whileHover={{ scale: 1.03, boxShadow: "0 0 30px rgba(6,182,212,0.35)" }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full py-3 rounded-xl font-bold text-white text-sm transition-shadow disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  style={{ background: "linear-gradient(135deg,#06b6d4,#6366f1,#c084fc)" }}
                >
                  {status === "sending" ? (
                    <>
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                        className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                      />
                      Sending…
                    </>
                  ) : (
                    "Send Message →"
                  )}
                </motion.button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

// ── Project Modal ─────────────────────────────────────────────────────────────

function ProjectModal({ project, onClose }) {
  useEffect(() => {
    const handler = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.78)", backdropFilter: "blur(12px)" }}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.85, opacity: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        className="glass rounded-3xl p-8 w-full max-w-lg border border-slate-700 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background glow */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{ background: `radial-gradient(circle at 20% 20%, ${project.from}, transparent 60%)` }}
        />

        <button
          onClick={onClose}
          aria-label="Close project details"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors flex items-center justify-center text-base z-10"
        >
          ✕
        </button>

        <div className="h-1.5 w-28 rounded-full mb-6" style={{ background: `linear-gradient(90deg, ${project.from}, ${project.to})` }} />

        <span
          className="text-xs font-bold px-3 py-1 rounded-full text-white inline-block mb-4"
          style={{ background: `linear-gradient(135deg, ${project.from}, ${project.to})` }}
        >
          {project.badge}
        </span>

        <h3 className="text-2xl font-black text-white mt-2 mb-3">{project.title}</h3>
        <p className="text-slate-400 text-sm leading-relaxed mb-6">{project.detail}</p>

        <div className="flex flex-wrap gap-2 mb-7">
          {project.tags.map((tag) => (
            <span key={tag} className="text-xs px-2 py-1 rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700">
              {tag}
            </span>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {project.demo && (
            <motion.a
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open live demo of ${project.title}`}
              whileHover={{ scale: 1.04, boxShadow: `0 0 32px ${project.glow}` }}
              whileTap={{ scale: 0.96 }}
              className="flex-1 py-3.5 rounded-xl font-bold text-white text-sm text-center transition-shadow block"
              style={{ background: `linear-gradient(135deg, ${project.from}, ${project.to})` }}
            >
              Live Demo →
            </motion.a>
          )}
          <motion.a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${project.title} source code on GitHub`}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="flex-1 py-3.5 rounded-xl font-bold text-slate-200 text-sm text-center glass border border-slate-600 hover:border-cyan-500/50 transition-colors block"
          >
            GitHub Code ↗
          </motion.a>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Section wrapper ───────────────────────────────────────────────────────────

function Section({ children, className = "", id }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.section
      id={id}
      ref={ref}
      variants={stagger}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      className={`relative z-10 ${className}`}
    >
      {children}
    </motion.section>
  );
}

// ── Navbar ────────────────────────────────────────────────────────────────────

function Navbar({ onContact }) {
  return (
    <motion.nav
      initial={{ y: -64, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 inset-x-0 z-50 glass border-b border-slate-800/50"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <a href="#" className="gradient-text font-black text-lg tracking-tight select-none hover:opacity-90 transition-opacity">
          Dhruv Sharma<span className="text-cyan-400 font-light">.</span>
        </a>
        <div className="flex items-center gap-4 sm:gap-6">
          {["Skills", "Experience", "Projects", "Contact"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="text-sm text-slate-400 hover:text-cyan-400 transition-colors duration-200 hidden md:block"
            >
              {item}
            </a>
          ))}
          <motion.button
            id="navbar-hire-btn"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={onContact}
            className="text-sm px-4 py-1.5 rounded-full border border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 transition-all duration-200 font-medium"
          >
            Hire me ✦
          </motion.button>
        </div>
      </div>
    </motion.nav>
  );
}

// ── Hero ──────────────────────────────────────────────────────────────────────

function Hero({ onContact }) {
  const [roleIdx, setRoleIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setRoleIdx((i) => (i + 1) % ROLES.length), 2800);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative z-10 min-h-screen flex items-center justify-center px-6 pt-24 pb-16 overflow-hidden dot-grid">
      <div className="max-w-6xl w-full mx-auto flex flex-col-reverse lg:flex-row items-center justify-between gap-12 lg:gap-8">
        
        {/* Left Column: Text & CTAs */}
        <div className="flex-1 text-center lg:text-left flex flex-col items-center lg:items-start z-10">
          {/* Availability Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-emerald-500/30 text-emerald-400 text-xs font-mono"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Open to internships & full-time roles · 2027 batch
          </motion.div>

          {/* Greeting */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-2.5 mb-3"
          >
            <span className="text-2xl sm:text-3xl inline-block animate-bounce" style={{ animationDuration: "2.5s" }}>👋</span>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-200 tracking-tight">
              Hey, <span className="gradient-text font-black">Dhruv Sharma</span> this side
            </h1>
          </motion.div>

          {/* Animated Role */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-4xl sm:text-6xl md:text-7xl font-black leading-tight mb-6 min-h-[1.15em] flex items-center lg:justify-start justify-center break-words"
          >
            <AnimatePresence mode="wait">
              <motion.span
                key={roleIdx}
                initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -24, filter: "blur(10px)" }}
                transition={{ duration: 0.38, ease: "easeInOut" }}
                className="gradient-text block"
              >
                {ROLES[roleIdx]}
              </motion.span>
            </AnimatePresence>
          </motion.div>

          {/* Bio Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="max-w-xl text-slate-400 text-base sm:text-lg leading-relaxed mb-10"
          >
            B.Tech CSE student at SRM IST Delhi-NCR (graduating 2027),
            based in Noida. Building modern web apps, scalable APIs, and
            intelligent automation — from zero to production.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap gap-4 justify-center lg:justify-start"
          >
            <motion.a
              id="hero-projects-btn"
              href="#projects"
              whileHover={{ scale: 1.06, boxShadow: "0 0 32px rgba(6,182,212,0.4)" }}
              whileTap={{ scale: 0.95 }}
              className="px-7 py-3.5 rounded-xl font-bold text-sm text-white transition-shadow"
              style={{ background: "linear-gradient(135deg,#06b6d4,#6366f1)" }}
            >
              View Projects ↓
            </motion.a>
            <motion.button
              id="hero-contact-btn"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.95 }}
              onClick={onContact}
              className="px-7 py-3.5 rounded-xl font-bold text-sm text-slate-300 glass border border-slate-700 hover:border-cyan-500/50 transition-colors"
            >
              Get in touch →
            </motion.button>
          </motion.div>

          {/* Social / profile links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-wrap gap-3 justify-center lg:justify-start mt-5"
          >
            {[
              { label: "GitHub ↗", href: LINKS.github, aria: "Dhruv Sharma on GitHub" },
              { label: "LinkedIn ↗", href: LINKS.linkedin, aria: "Dhruv Sharma on LinkedIn" },
              { label: "Resume ↗", href: LINKS.resume, aria: "View Dhruv Sharma's resume on LinkedIn" },
              { label: "Email ↗", href: LINKS.email, aria: "Email Dhruv Sharma" },
            ].map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                aria-label={link.aria}
                className="px-4 py-2 rounded-full text-xs font-semibold text-slate-300 glass border border-slate-700 hover:border-cyan-500/50 hover:text-cyan-300 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </motion.div>
        </div>

        {/* Right Column: Dhruv's Big Portrait Standing on Website Background */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
          className="relative flex-1 flex items-center justify-center lg:justify-end"
        >
          {/* Ambient Cyber Neon Backlight Aura */}
          <div className="absolute w-[320px] max-w-[90vw] sm:w-[440px] h-[320px] sm:h-[440px] rounded-full bg-gradient-to-tr from-cyan-500/25 via-blue-500/20 to-purple-500/20 blur-[100px] pointer-events-none" />

          {/* Decorative Sci-Fi Cyber Orbit Rings behind portrait */}
          <div className="absolute w-[300px] max-w-[88vw] sm:w-[420px] h-[300px] sm:h-[420px] rounded-full border border-cyan-500/20 pointer-events-none animate-spin" style={{ animationDuration: "35s" }} />
          <div className="absolute w-[270px] max-w-[82vw] sm:w-[370px] h-[270px] sm:h-[370px] rounded-full border border-dashed border-purple-500/25 pointer-events-none animate-spin" style={{ animationDuration: "25s", animationDirection: "reverse" }} />

          {/* Large Cutout Portrait on Dark Website Background */}
          <div className="relative w-[280px] sm:w-[360px] md:w-[420px] lg:w-[450px] max-h-[560px] flex items-end justify-center select-none group">
            <img
              src="/dhruv.png"
              alt="Portrait of Dhruv Sharma, full-stack engineer"
              className="w-full h-auto object-contain drop-shadow-[0_15px_40px_rgba(6,182,212,0.3)] transition-transform duration-500 group-hover:scale-[1.02]"
              style={{
                maskImage: "linear-gradient(to bottom, black 82%, transparent 100%)",
                WebkitMaskImage: "linear-gradient(to bottom, black 82%, transparent 100%)",
              }}
            />

            {/* Floating Cyber Badge at the base */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-4 left-2 sm:left-6 glass px-3.5 py-1.5 rounded-xl border border-cyan-500/30 flex items-center gap-2 text-xs font-mono text-cyan-300 shadow-2xl backdrop-blur-md"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
              <span>Full-Stack Engineer</span>
            </motion.div>
          </div>
        </motion.div>

      </div>

      {/* Scroll Hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <motion.div
          animate={{ y: [0, 9, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="w-5 h-8 rounded-full border-2 border-slate-700 flex items-start justify-center pt-1.5"
        >
          <div className="w-1 h-2 rounded-full bg-cyan-400" />
        </motion.div>
      </motion.div>
    </section>
  );
}

// ── Stats ─────────────────────────────────────────────────────────────────────

function Stats() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px" });

  return (
    <div ref={ref} className="relative z-10 py-14 px-6">
      <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
        {STATS.map((stat) => (
          <StatCard key={stat.label} {...stat} inView={inView} />
        ))}
      </div>
    </div>
  );
}

// ── Skills ────────────────────────────────────────────────────────────────────

function Skills() {
  return (
    <Section id="skills" className="py-24 px-6">
      <div className="max-w-5xl mx-auto">
        <motion.p variants={fadeUp} className="text-cyan-400 font-mono text-sm tracking-widest uppercase mb-2">
          Tech Stack
        </motion.p>
        <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black text-white mb-12">
          What I Work With
        </motion.h2>
        <div className="flex flex-wrap gap-3">
          {SKILLS.map((skill, i) => (
            <motion.span
              key={skill}
              variants={fadeUp}
              custom={i * 0.25}
              whileHover={{ scale: 1.12, y: -5 }}
              className="px-4 py-2 rounded-xl glass border border-slate-700/60 text-sm font-semibold text-slate-300 hover:border-cyan-500/60 hover:text-cyan-300 cursor-default transition-colors"
            >
              {skill}
            </motion.span>
          ))}
        </div>
      </div>
    </Section>
  );
}

// ── Experience & Certifications ───────────────────────────────────────────────

function Experience() {
  return (
    <Section id="experience" className="py-24 px-6">
      <div className="max-w-5xl mx-auto">
        <motion.p variants={fadeUp} className="text-cyan-400 font-mono text-sm tracking-widest uppercase mb-2">
          Journey
        </motion.p>
        <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black text-white mb-12">
          Experience & Education
        </motion.h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {EXPERIENCE.map((item, i) => (
            <motion.article
              key={item.role}
              variants={fadeUp}
              custom={i}
              className="glass rounded-2xl p-6 border border-slate-800 hover:border-cyan-500/30 transition-colors"
            >
              <h3 className="text-xl font-bold text-white">{item.role}</h3>
              <p className="text-cyan-300 font-semibold text-sm mt-1">{item.org}</p>
              <p className="text-slate-500 text-xs font-mono mt-1 mb-4">{item.meta}</p>
              <ul className="space-y-2 mb-5">
                {item.points.map((point) => (
                  <li key={point} className="text-sm text-slate-400 leading-relaxed flex gap-2">
                    <span className="text-cyan-400" aria-hidden="true">▸</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <span key={tag} className="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700">
                    {tag}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
        <motion.div variants={fadeUp} className="glass rounded-2xl p-6 border border-slate-800">
          <h3 className="text-lg font-bold text-white mb-3">Certifications</h3>
          <ul className="flex flex-wrap gap-3">
            {CERTIFICATIONS.map((cert) => (
              <li key={cert} className="px-4 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-sm font-semibold text-slate-300">
                🏅 {cert}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </Section>
  );
}

// ── Projects ──────────────────────────────────────────────────────────────────

function Projects() {
  const [activeProject, setActiveProject] = useState(null);

  return (
    <>
      <Section id="projects" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.p variants={fadeUp} className="text-cyan-400 font-mono text-sm tracking-widest uppercase mb-2">
            Portfolio
          </motion.p>
          <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black text-white mb-16">
            Featured Projects
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PROJECTS.map((project, i) => (
              <motion.div
                key={project.id}
                variants={fadeUp}
                custom={i}
                whileHover={{ y: -10, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 280, damping: 24 }}
                className="glass rounded-2xl overflow-hidden border border-slate-800 hover:border-slate-600 transition-colors flex flex-col cursor-pointer group"
                style={{ boxShadow: `0 0 40px ${project.glow}` }}
                onClick={() => setActiveProject(project)}
              >
                {/* Top gradient bar */}
                <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${project.from}, ${project.to})` }} />

                <div className="p-6 flex flex-col flex-1">
                  <span
                    className="self-start text-xs font-bold px-3 py-1 rounded-full mb-4 text-white"
                    style={{ background: `linear-gradient(135deg, ${project.from}, ${project.to})` }}
                  >
                    {project.badge}
                  </span>
                  <h3 className="text-xl font-bold text-white mb-3 leading-snug group-hover:text-cyan-100 transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed flex-1 mb-5">{project.description}</p>

                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {project.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700">
                        {tag}
                      </span>
                    ))}
                    {project.tags.length > 3 && (
                      <span className="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-500 border border-slate-700">
                        +{project.tags.length - 3}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="text-xs font-bold transition-opacity group-hover:opacity-70"
                      style={{ background: `linear-gradient(135deg, ${project.from}, ${project.to})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
                    >
                      View Details →
                    </span>
                    <span className="flex gap-3 text-xs font-semibold">
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${project.title} source code on GitHub`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-slate-400 hover:text-cyan-300 transition-colors"
                      >
                        GitHub ↗
                      </a>
                      {project.demo && (
                        <a
                          href={project.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open live demo of ${project.title}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-slate-400 hover:text-cyan-300 transition-colors"
                        >
                          Live ↗
                        </a>
                      )}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      <AnimatePresence>
        {activeProject && (
          <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
        )}
      </AnimatePresence>
    </>
  );
}

// ── Contact CTA ───────────────────────────────────────────────────────────────

function ContactCTA({ onContact }) {
  return (
    <Section id="contact" className="py-28 px-6">
      <div className="max-w-2xl mx-auto text-center">
        <motion.p variants={fadeUp} className="text-cyan-400 font-mono text-sm tracking-widest uppercase mb-3">
          Let's Talk
        </motion.p>
        <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black text-white mb-6">
          Got a project in mind?
        </motion.h2>
        <motion.p variants={fadeUp} className="text-slate-400 text-lg mb-10">
          Open to internships and full-time roles (2027 batch), plus freelance projects. Based in Noida, open to remote. Let's build something great together.
        </motion.p>
        <motion.button
          id="cta-contact-btn"
          variants={fadeUp}
          whileHover={{ scale: 1.07, boxShadow: "0 0 48px rgba(6,182,212,0.45)" }}
          whileTap={{ scale: 0.96 }}
          onClick={onContact}
          className="inline-block px-10 py-4 rounded-2xl font-black text-white text-base transition-shadow"
          style={{ background: "linear-gradient(135deg,#06b6d4,#6366f1,#c084fc)" }}
        >
          Say Hello →
        </motion.button>
      </div>
    </Section>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="relative z-10 border-t border-slate-800/50 py-10 px-6 text-center">
      <nav aria-label="Social links" className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-4">
        <a href={LINKS.github} target="_blank" rel="noopener noreferrer" aria-label="Dhruv Sharma on GitHub" className="text-sm text-slate-400 hover:text-cyan-300 transition-colors">GitHub</a>
        <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" aria-label="Dhruv Sharma on LinkedIn" className="text-sm text-slate-400 hover:text-cyan-300 transition-colors">LinkedIn</a>
        <a href={LINKS.email} aria-label="Email Dhruv Sharma" className="text-sm text-slate-400 hover:text-cyan-300 transition-colors">dhruv141421@gmail.com</a>
      </nav>
      <p className="text-slate-600 text-sm font-mono">
        © {new Date().getFullYear()} Dhruv Sharma · Repertoire — Built with React + Framer Motion
      </p>
    </footer>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  const [showContact, setShowContact] = useState(false);

  return (
    <>
      <GlowCursor />
      <TechBackground />
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />

      <Navbar onContact={() => setShowContact(true)} />

      <main>
        <Hero onContact={() => setShowContact(true)} />
        <Stats />
        <Skills />
        <Experience />
        <Projects />
        <ContactCTA onContact={() => setShowContact(true)} />
      </main>

      <Footer />

      <AnimatePresence>
        {showContact && <ContactModal onClose={() => setShowContact(false)} />}
      </AnimatePresence>
    </>
  );
}