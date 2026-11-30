import { useState, useRef, useEffect } from "react";
import { db, auth, loginWithGoogle, logout, onAuthStateChanged } from "./firebase";
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy } from "firebase/firestore";

// ─── Photo placeholder component ─────────────────────────────────────────────
function PhotoSlot({
  rotate = 0,
  caption = "",
  wide = false,
  tall = false,
  src = "",
  alt = "",
}: {
  rotate?: number;
  caption?: string;
  wide?: boolean;
  tall?: boolean;
  src?: string;
  alt?: string;
}) {
  const w = wide ? "w-full" : "w-full";
  const h = tall ? "h-72" : "h-52";
  return (
    <figure
      className="inline-block"
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <div
        className={`${w} ${h} bg-[#E8E5DF] border-4 border-white shadow-md overflow-hidden`}
      >
        {src ? (
          <img src={src} alt={alt} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span
              className="text-[#B5B0A8] text-xs tracking-widest uppercase"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              photo
            </span>
          </div>
        )}
      </div>
      {caption && (
        <figcaption
          className="mt-2 text-[11px] text-[#8A8A8A] text-center"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

// ─── Event story (photo + long text) ─────────────────────────────────────────
function EventStory({
  paragraphs,
  src = "",
  caption = "",
  tall = false,
}: {
  paragraphs: string[];
  src?: string;
  caption?: string;
  tall?: boolean;
}) {
  return (
    <div className="grid grid-cols-5 gap-10 mb-10 items-start">
      <div className="col-span-2 [&_figure]:block [&_figure]:w-full">
        <PhotoSlot src={src} caption={caption} tall={tall} />
      </div>
      <div
        className="col-span-3 text-sm text-[#444444] leading-[1.9] space-y-5 break-keep"
        style={{ fontFamily: "var(--font-sans)", fontWeight: 300 }}
      >
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </div>
  );
}

// ─── Interview block ──────────────────────────────────────────────────────────
function InterviewBlock({
  question,
  answer = "",
  answers = [],
}: {
  question: string;
  answer?: string;
  answers?: string[];
}) {
  return (
    <div className="border-l-2 border-[#D4D1CB] pl-5 py-1">
      <p
        className="text-[11px] uppercase tracking-widest text-[#8A8A8A] mb-1"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        Q.
      </p>
      <p
        className="text-sm text-[#222222] leading-relaxed mb-3"
        style={{ fontFamily: "var(--font-sans)", fontStyle: "italic" }}
      >
        {question}
      </p>
      {answers.length > 0 ? (
        <div className="flex flex-col gap-2">
          {answers.map((a, i) => (
            <p
              key={i}
              className="text-sm text-[#444444] leading-relaxed"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              - {a}
            </p>
          ))}
        </div>
      ) : answer ? (
        <p
          className="text-sm text-[#444444] leading-relaxed"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          {answer}
        </p>
      ) : (
        <div className="h-8 border-b border-dashed border-[#D4D1CB]" />
      )}
    </div>
  );
}
// ─── Illustration slot ────────────────────────────────────────────────────────
function IllustrationSlot({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-24 h-24 border border-dashed border-[#C5C2BB] flex items-center justify-center">
        <span className="text-[10px] text-[#B5B0A8] uppercase tracking-widest">
          illus.
        </span>
      </div>
      {label && (
        <span className="text-[10px] text-[#8A8A8A] tracking-wide">{label}</span>
      )}
    </div>
  );
}

// ─── Thin divider ─────────────────────────────────────────────────────────────
function Divider() {
  return <hr className="border-t border-[#D4D1CB] my-16" />;
}

// ─── Chapter heading ──────────────────────────────────────────────────────────
function ChapterHeading({
  number,
  korean,
  english,
}: {
  number: string;
  korean: string;
  english: string;
}) {
  return (
    <div className="mb-12">
      <span
        className="text-[11px] text-[#8A8A8A] tracking-[0.2em] uppercase"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        {number}
      </span>
      <h2
        className="text-4xl mt-1 text-[#222222] leading-tight"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        {korean}
      </h2>
      <p
        className="text-xs text-[#8A8A8A] mt-1 tracking-widest uppercase"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        {english}
      </p>
    </div>
  );
}

// ─── Sub-event heading ────────────────────────────────────────────────────────
function EventHeading({ title, desc }: { title: string; desc?: string }) {
  return (
    <div className="mb-8">
      <h3
        className="text-2xl text-[#222222]"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        {title}
      </h3>
      {desc && (
        <p
          className="text-xs text-[#8A8A8A] mt-1 leading-relaxed max-w-xs"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          {desc}
        </p>
      )}
    </div>
  );
}

// ─── Page number ──────────────────────────────────────────────────────────────
function PageNum({ n }: { n: string }) {
  return (
    <div className="flex justify-end mt-20">
      <span
        className="text-[11px] text-[#B5B0A8] tracking-widest"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        {n}
      </span>
    </div>
  );
}

// ─── Guest Book ───────────────────────────────────────────────────────────────
type GuestEntry = {
  id: string | number;
  name: string;
  message: string;
  drawing?: string;
  createdAt?: number;
};

function GuestBook() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [entries, setEntries] = useState<GuestEntry[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const q = query(collection(db, "guestbook"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        const list: GuestEntry[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<GuestEntry, "id">),
        }));
        setEntries(list);
      } catch (err) {
        console.error("불러오기 실패:", err);
      }
    };
    load();
  }, []);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  const getPos = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let clientX: number;
    let clientY: number;
    if ("touches" in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setIsDrawing(true);
    lastPos.current = getPos(e, canvas);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !lastPos.current) return;
    const pos = getPos(e, canvas);
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = "#333333";
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    ctx.stroke();
    lastPos.current = pos;
  };

  const endDraw = () => {
    setIsDrawing(false);
    lastPos.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };


  const isAdminUrl =
    new URLSearchParams(window.location.search).get("admin") === "diesukk2i";

  const ADMIN_EMAIL = "hara201109@gmail.com";
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAdminEmail(user?.email ?? null);
    });
    return () => unsub();
  }, []);

  const isAdmin = isAdminUrl && adminEmail === ADMIN_EMAIL;

  const handleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (err) {
      console.error("로그인 실패:", err);
      alert("로그인에 실패했어요.");
    }
  };
  
  const removeEntry = async (id: string | number) => {
    if (!isAdmin) return;
    if (!confirm("이 방명록을 삭제할까요?")) return;
    try {
      await deleteDoc(doc(db, "guestbook", String(id)));
      setEntries((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      console.error("삭제 실패:", err);
      alert("삭제에 실패했어요.");
    }
  };
  const submit = async () => {
    const canvas = canvasRef.current;
    const drawing = canvas ? canvas.toDataURL("image/png") : "";
    const blank = canvas ? (() => {
      const c = document.createElement("canvas");
      c.width = canvas.width;
      c.height = canvas.height;
      return c.toDataURL("image/png");
    })() : "";
    const hasDrawing = drawing !== "" && drawing !== blank;
    if (!name.trim() && !message.trim() && !hasDrawing) return;
    const newEntry = {
      name: name.trim() || "익명",
      message: message.trim(),
      drawing,
      createdAt: Date.now(),
    };
    try {
      const ref = await addDoc(collection(db, "guestbook"), newEntry);
      setEntries((prev) => [{ id: ref.id, ...newEntry }, ...prev]);
      setName("");
      setMessage("");
      clearCanvas();
    } catch (err) {
      console.error("저장 실패:", err);
      alert("방명록 저장에 실패했어요. 잠시 후 다시 시도해주세요.");
    }
  };

  return (
    <section id="guestbook" className="px-16 py-20 max-w-4xl mx-auto">
      <ChapterHeading number="— IV" korean="Guest Book" english="Leave something behind" />
      <p
        className="text-sm text-[#8A8A8A] mb-12 max-w-sm leading-relaxed"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        Leave something for the next person to find.
      </p>

      {/* Drawing canvas */}
      <div className="mb-8">
        <p
          className="text-[11px] uppercase tracking-widest text-[#8A8A8A] mb-3"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          Draw something
        </p>
        <canvas
          ref={canvasRef}
          width={640}
          height={200}
          className="w-full border border-[#D4D1CB] bg-white cursor-crosshair"
          style={{ touchAction: "none" }}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
        />
        <button
          onClick={clearCanvas}
          className="mt-2 text-[11px] text-[#8A8A8A] underline underline-offset-2 hover:text-[#3A7AFE] transition-colors"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          clear
        </button>
      </div>

      {/* Form */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name (비워두면 익명)"
          className="col-span-1 border-b border-[#D4D1CB] bg-transparent py-2 text-sm text-[#222222] placeholder-[#B5B0A8] outline-none focus:border-[#3A7AFE] transition-colors"
          style={{ fontFamily: "var(--font-sans)" }}
        />
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Message"
          className="col-span-2 border-b border-[#D4D1CB] bg-transparent py-2 text-sm text-[#222222] placeholder-[#B5B0A8] outline-none focus:border-[#3A7AFE] transition-colors"
          style={{ fontFamily: "var(--font-sans)" }}
        />
      </div>
      <button
        onClick={submit}
        className="px-6 py-2 text-xs tracking-widest uppercase text-[#222222] border border-[#D4D1CB] hover:border-[#3A7AFE] hover:text-[#3A7AFE] transition-colors"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        Leave a mark
      </button>
      {isAdminUrl && (
        <div
          className="mt-6 mb-10 text-[11px] text-[#8A8A8A]"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          {adminEmail ? (
            <>
              {isAdmin ? "관리자로 로그인됨" : "이 계정은 관리자가 아니에요"}
              {" · "}
              <button
                onClick={logout}
                className="underline underline-offset-2 hover:text-[#3A7AFE] transition-colors"
              >
                logout
              </button>
            </>
          ) : (
            <button
              onClick={handleLogin}
              className="underline underline-offset-2 hover:text-[#3A7AFE] transition-colors"
            >
              admin login
            </button>
          )}
        </div>
      )}
            {/* Existing entries */}
      <div className="mb-12 grid grid-cols-2 gap-x-12 gap-y-8">
        {entries.map((e) => (
          <div key={e.id} className="border-b border-[#E0DDD7] pb-6">
            {e.drawing && (
              <img
                src={e.drawing}
                alt=""
                className="w-full mb-3 bg-white border border-[#E8E5E0]"
              />
            )}
            <div className="flex items-center justify-between mb-1">
              <p
                className="text-xs text-[#8A8A8A] uppercase tracking-widest"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {e.name}
              </p>
              {isAdmin && (
                <button
                  onClick={() => removeEntry(e.id)}
                  className="text-[10px] text-[#B5B0A8] hover:text-[#D14343] transition-colors"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  delete
                </button>
              )}
            </div>
            <p
              className="text-sm text-[#333333] leading-relaxed"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              {e.message}
            </p>
          </div>
        ))}
      </div>


      <PageNum n="11" />
    </section>
  );
}

// ─── Top navigation ───────────────────────────────────────────────────────────
function TopNav({
  onNavClick,
  onLogoClick,
}: {
  onNavClick: (id: string) => void;
  onLogoClick: () => void;
}) {
  const [gradeOpen, setGradeOpen] = useState(false);
  const [actOpen, setActOpen] = useState(false);

  return (
    <nav
      className="sticky top-0 z-50 flex items-stretch bg-[#F7F7F4] border-b border-[#D4D1CB]"
      style={{ fontFamily: "var(--font-sans)" }}
    >
      {/* Logo mark */}
      <button
        onClick={onLogoClick}
        className="px-8 py-4 border-r border-[#D4D1CB] flex items-center gap-3 shrink-0 hover:opacity-60 transition-opacity"
      >
        <span className="text-[10px] uppercase tracking-[0.25em] text-[#8A8A8A]">EWOO</span>
        <span className="text-[10px] text-[#D4D1CB]">22nd</span>
      </button>
      {/* 학년별 기록 */}
      <div
        className="relative"
        onMouseEnter={() => setGradeOpen(true)}
        onMouseLeave={() => setGradeOpen(false)}
      >
        <button
          className={`h-full px-7 py-4 text-[12px] tracking-wider border-r border-[#D4D1CB] transition-colors ${gradeOpen ? "text-[#3A7AFE]" : "text-[#444444]"} hover:text-[#3A7AFE]`}
        >
          학년별 기록
        </button>
        {gradeOpen && (
          <div className="absolute top-full left-0 bg-[#F7F7F4] border border-[#D4D1CB] shadow-sm min-w-[120px]">
            {["1학년", "2학년", "3학년"].map((item, i) => (
              <button
                key={item}
                onClick={() => { onNavClick(`grade${i + 1}`); setGradeOpen(false); }}
                className="w-full text-left px-5 py-3 text-[12px] text-[#444444] hover:text-[#3A7AFE] hover:bg-[#EEF3FF] border-b border-[#E8E5DF] last:border-0 transition-colors"
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 그 외 활동 */}
      <div
        className="relative"
        onMouseEnter={() => setActOpen(true)}
        onMouseLeave={() => setActOpen(false)}
      >
        <button
          className={`h-full px-7 py-4 text-[12px] tracking-wider border-r border-[#D4D1CB] transition-colors ${actOpen ? "text-[#3A7AFE]" : "text-[#444444]"} hover:text-[#3A7AFE]`}
        >
          그 외 활동
        </button>
        {actOpen && (
          <div className="absolute top-full left-0 bg-[#F7F7F4] border border-[#D4D1CB] shadow-sm min-w-[120px]">
            {[
              { label: "체육대회", id: "sports" },
              { label: "축제", id: "festival" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => { onNavClick(item.id); setActOpen(false); }}
                className="w-full text-left px-5 py-3 text-[12px] text-[#444444] hover:text-[#3A7AFE] hover:bg-[#EEF3FF] border-b border-[#E8E5DF] last:border-0 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Guest Book */}
      <button
        onClick={() => onNavClick("guestbook")}
        className="px-7 py-4 text-[12px] tracking-wider text-[#444444] hover:text-[#3A7AFE] transition-colors"
      >
        Guest Book
      </button>
    </nav>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState<"cover" | "prologue" | "records" | "guestbook">("cover");

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  // 표지 → 프롤로그
  const handleOpen = () => {
    setView("prologue");
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 100);
  };

  // 프롤로그 → 기록
  const goToRecords = () => {
    setView("records");
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 100);
  };

  // 기록 → 게스트북
  const goToGuestbook = () => {
    setView("guestbook");
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 100);
  };
  // 어디서든 → 표지
  const goToCover = () => {
    setView("cover");
    window.scrollTo({ top: 0 });
  };

  // 상단 INDEX 클릭 처리
  const handleNav = (id: string) => {
    if (id === "guestbook") {
      goToGuestbook();
      return;
    }
    if (view !== "records") {
      setView("records");
      setTimeout(() => scrollTo(id), 400);
    } else {
      scrollTo(id);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#DDDAD4" }}>
      {/* ── CLOSED BOOK COVER ─────────────────────────────────── */}
      {view === "cover" && (
        <div className="min-h-screen flex items-center justify-center">
          <div
            className="relative cursor-pointer select-none"
            style={{
              width: 420,
              boxShadow:
                "6px 8px 32px rgba(0,0,0,0.18), 2px 2px 8px rgba(0,0,0,0.08), inset -4px 0 12px rgba(0,0,0,0.06)",
            }}
            onClick={handleOpen}
          >
            {/* Spine shadow */}
            <div
              className="absolute left-0 top-0 bottom-0 w-8"
              style={{
                background:
                  "linear-gradient(to right, rgba(0,0,0,0.10) 0%, rgba(0,0,0,0.02) 100%)",
                borderRight: "1px solid rgba(0,0,0,0.07)",
              }}
            />
            {/* Cover */}
            <div
              className="bg-[#F7F7F4] px-16 py-20 flex flex-col"
              style={{
                minHeight: 580,
                borderLeft: "5px solid #E0DDD7",
              }}
            >
              {/* Top label */}
              <div className="mb-auto">
                <span
                  className="text-[10px] tracking-[0.3em] uppercase text-[#8A8A8A]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  Digital Graduation Archive
                </span>
              </div>

              {/* Main title */}
              <div className="mt-16 mb-16">
                <div
                  className="text-[44px] leading-[1.05] text-[#222222] mb-1"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  EWOO
                  <br />
                  MIDDLE
                  <br />
                  SCHOOL
                </div>
                <div
                  className="text-[15px] tracking-[0.2em] text-[#8A8A8A] mt-4"
                  style={{ fontFamily: "var(--font-sans)", fontWeight: 300 }}
                >
                  22nd ARCHIVE
                </div>
              </div>

              {/* Bottom */}
              <div className="mt-auto flex items-end justify-between">
                <span
                  className="text-xs text-[#B5B0A8]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  2024 — 2026
                </span>
                <span
                  className="flex items-center gap-2 text-[10px] tracking-widest uppercase text-[#C5C2BB]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  Click to open
                  <span className="text-[16px] leading-none">→</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── OPEN BOOK ─────────────────────────────────────────── */}

      {/* ── PROLOGUE PAGE ─────────────────────────────────────── */}
      {view === "prologue" && (
        <div
          className="bg-[#F7F7F4] min-h-screen"
          style={{ animation: "fadeIn 0.6s ease both" }}
        >
          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; transform: translateY(12px); }
              to   { opacity: 1; transform: translateY(0); }
            }
          `}</style>

          <TopNav onNavClick={handleNav} onLogoClick={goToCover} />

          <div className="max-w-4xl mx-auto bg-[#F7F7F4]" style={{ boxShadow: "0 0 60px rgba(0,0,0,0.08)" }}>

            {/* ── PROLOGUE ──────────────────────────────────────── */}
            <section className="px-16 py-24">
              <div className="mb-16">
                <span
                  className="text-[10px] uppercase tracking-[0.3em] text-[#8A8A8A]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  Prologue
                </span>
                <h1
                  className="text-5xl mt-3 text-[#222222] leading-tight"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  EWOO<br />MIDDLE SCHOOL
                </h1>
                <p
                  className="text-sm text-[#8A8A8A] mt-2 tracking-widest"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  22nd ARCHIVE · 2024 — 2026
                </p>
              </div>

              {/* Prologue text area */}
              <div className="grid grid-cols-2 gap-16">
                <div>
                  <p
                    className="text-[11px] uppercase tracking-[0.2em] text-[#8A8A8A] mb-5"
                    style={{ fontFamily: "var(--font-sans)" }}
                  >
                    다정함으로 바라본 우리 학교
                  </p>
                  <div
                    className="text-sm text-[#444444] leading-[1.9] space-y-5 break-keep"
                    style={{ fontFamily: "var(--font-sans)", fontWeight: 300 }}
                  >
                    <p>
                      이우중학교 22기로 보낸 3년을 돌아보면 특별한 행사보다 친구들과 함께했던 평범한 순간들이 먼저 떠오른다. 같은 공간에서 웃고 떠들던 시간, 서로 다른 생각을 맞춰 가던 과정, 힘든 활동이 끝난 뒤 함께 느꼈던 후련함까지. 그때는 당연하게 여겼던 일들이 시간이 지나면서 조금씩 다르게 보였다.
                    </p>
                    <p>
                      우리의 3년이 늘 즐겁기만 했던 것은 아니다. 바쁘고 지치는 날도 있었고, 함께 무언가를 준비하면서 부딪히기도 했다. 그래도 그 사이에는 서로의 이야기를 들어 주고, 다른 생각을 이해하려는 노력과 작은 배려가 있었다. 나는 그런 모습들이 모여 우리 기수의 다정함을 만들었다고 생각한다.
                    </p>
                    <p>
                      이 기록에는 우리가 무엇을 했는지만이 아니라 그 시간을 어떻게 함께 보냈는지도 남기고 싶었다. 언젠가 이 페이지를 다시 펼쳤을 때, 각자의 기억 속에 남아 있는 3년과 그 안에서 함께했던 친구들을 편하게 떠올릴 수 있었으면 한다.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-8">
                  <PhotoSlot src="/photos/ewooschool.jpg" caption="우리 학교, 어느 날 · 사진: 김경태 (@kyoungtae.eh.kim)" />
                </div>
              </div>
              <PageNum n="01" />
            </section>

            <div className="px-16 pb-24 flex justify-end">
              <button
                onClick={goToRecords}
                className="flex items-center gap-2 text-sm tracking-widest text-[#8A8A8A] hover:text-[#3A7AFE] transition-colors"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                기록 보기
                <span className="text-[16px] leading-none">→</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {view === "records" && (
        <div
          id="archive-top"
          className="bg-[#F7F7F4]"
          style={{
            animation: "fadeIn 0.6s ease both",
          }}
        >
          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; transform: translateY(12px); }
              to   { opacity: 1; transform: translateY(0); }
            }
          `}</style>

          {/* Sticky top nav */}
          <TopNav onNavClick={handleNav} onLogoClick={goToCover} />

          {/* Book content wrapper — centered column like a book */}
          <div className="max-w-4xl mx-auto bg-[#F7F7F4]" style={{ boxShadow: "0 0 60px rgba(0,0,0,0.08)" }}>

            {/* ── 학년별 기록 ──────────────────────────────────────── */}
            <section className="px-16 py-12">
              <div className="mb-16">
                <span
                  className="text-[11px] uppercase tracking-[0.25em] text-[#8A8A8A]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  — I
                </span>
                <h2
                  className="text-5xl mt-2 text-[#222222]"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  학년별 기록
                </h2>
                <p
                  className="text-xs text-[#8A8A8A] mt-1 tracking-widest uppercase"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  Grade Records
                </p>
              </div>
            </section>
            {/* ── 1학년 ───────────────────────────────────────────── */}
            <section id="grade1" className="px-16 pb-20">
              <ChapterHeading number="I — 01" korean="1학년" english="First Year · 2024" />

              {/* 공감캠프 */}
              <div className="mb-16">
                <EventHeading
                  title="공감캠프"
                  desc="처음으로 간 캠프"
                />
                <EventStory
                  src="/photos/googgam.jpeg"
                  caption="공감캠프"
                  paragraphs={[
                    "1학년 때 우리는 서울시립대학교 UOS 강촌유스호스텔로 공감캠프를 떠났다. 아직 서로를 알아 가던 시기였고, 처음으로 팀을 이루어 여러 활동을 함께했다. 각자 다른 생각과 방식으로 움직이던 친구들이 하나의 팀이 되어 호흡을 맞춰 보았다. 서로의 의견을 듣고 함께 움직이면서 평소에는 잘 몰랐던 친구들의 모습도 조금씩 알게 된 순간이었던 것 같다.",
                    "전체가 둥글게 둘러앉아 부모님들의 편지를 보고 듣는 시간도 있었다. 친구들과 함께 부모님의 이야기를 듣는 것은 평소 학교생활과는 다른 경험이었고, 많은 친구들이 울면서 서로의 마음을 조금 더 이해하게 되었다. 그 후 반별로 마음을 나누는 활동도 진행했다.",
                    "정해진 활동이 끝난 뒤에는 숙소에서 친구들과 이야기를 나누며 시간을 보냈다. 같은 방을 쓰고 함께 놀면서 조금씩 어색함이 줄어들었다. 공감캠프는 우리가 처음으로 함께 호흡을 맞춰 본 활동이자 서로를 알아 가고 가까워지는 과정이었다.",
                  ]}
                />
                <div className="mt-8">
                  <InterviewBlock
                    question="공감캠프에서 가장 기억에 남는 순간은 무엇인가요?"
                    answers={[
                      "친구들과 같이 했던 춤추기!",
                      "밤에 같은 방 친구들끼리 밤새 수다 떤 게 가장 재밌었어요.",
                    ]}
                  />
                </div>
              </div>
              <div className="w-12 border-t border-[#D4D1CB] my-12" />

              {/* 역사캠프 */}
              <div>
                <EventHeading
                  title="역사캠프"
                  desc="공주한옥마을에서 보낸 캠프"
                />
                <EventStory
                  tall
                  src="/photos/history.jpeg"
                  caption="역사캠프"
                  paragraphs={[
                    "1학년 역사캠프에서는 공주한옥마을에 머물며 공주 지역의 역사 유적을 방문했다. 무령왕릉을 비롯한 여러 장소를 둘러보고, 국립공주박물관에서는 백제의 역사와 유물을 살펴보았다. 특히 무령왕릉에서 발견된 상상의 동물인 진묘수와 화려한 금제 유물도 볼 수 있었다.",
                    "산길을 따라 걸어간 뒤 배를 타고 이동했던 활동도 있었다. 많은 활동을 했던 것 같은데, 그 모든 것을 다 담을 수 없고 기억도 명확하게 나지 않는 것 같아 아쉽다. 그래도 친구들과 함께 걸으며 여러 장소를 둘러보았던 시간은 기억에 남아 있다.",
                    "저녁에는 숙소에서 자유롭게 시간을 보냈다. 중간중간 친구들과 숙소에서 ‘무궁화꽃이 피었습니다’나 달리기 시합을 하면서 많은 추억이 생겼던 것 같다. 특별한 일이 없어도 친구들과 함께 놀던 시간이 기억에 남는다는 친구들도 많았다.",
                    "역사캠프는 단순히 역사를 보고 배우는 캠프라고 생각했는데, 다시 돌아보니 우리가 정말 많은 것을 함께 경험했던 시간이라는 생각이 들었다.",
                  ]}
                />
                <div className="mt-8">
                  <InterviewBlock
                    question="역사캠프에서 가장 기억에 남는 순간은 무엇인가요?"
                    answers={[
                      "숙소에서 했던 술래잡기가 제일 기억에 남아요",
                      "편의점 가려다 몰래 들킨 거요",
                    ]}
                  />
                </div>
              </div>
              <PageNum n="02" />
            </section>

            <Divider />

            {/* ── 2학년 ───────────────────────────────────────────── */}
            <section id="grade2" className="px-16 pb-20">
              <ChapterHeading number="I — 02" korean="2학년" english="Second Year · 2025" />

              {/* 명상캠프 */}
              <div className="mb-16">
                <EventHeading
                  title="명상캠프"
                  desc="정약용펀그라운드에서 보낸 캠프"
                />
                <EventStory
                  src="/photos/myeongsang.jpg"
                  caption="명상캠프"
                  paragraphs={[
                    "2학년 때 우리는 정약용펀그라운드 유스호스텔에서 명상캠프를 진행했다. 색을 통해 자신이 어떤 사람인지 탐구하는 시간을 가지기도 하고, 걷기 명상과 왁자지껄 명상도 했다. 평소에는 깊이 생각하지 않았던 자신의 모습이나 성향을 돌아보는 활동이었다. 자신에 대해 알아보는 동시에 같은 활동을 하는 친구들의 서로 다른 모습도 볼 수 있었다.",
                    "활동이 끝난 뒤에는 반끼리 시간을 보내기도 하고, 숙소에서 친구들과 함께 시간을 보내기도 했다. 학년 친구들끼리 음악을 짧게 듣고 맞히는 게임이나 공연을 하며 함께 놀던 시간이 가장 기억에 남는다는 친구들도 있었다. 명상 활동만큼이나 친구들과 편하게 웃고 어울렸던 시간도 캠프의 한 부분이었다.",
                  ]}
                />
                <div className="mt-8">
                  <InterviewBlock
                    question="명상캠프에서 기억에 남는 활동이나 경험은 무엇이었나요?"
                    answers={[
                      "몰래 자판기 이용하다 단체로 걸려서 반성문 쓴 게 기억에 남습니다.",
                      "친구들이랑 네잎클로버 20개 찾아서 친구들에게 나누어 준 것!",
                    ]}
                  />
                </div>
              </div>
              <div className="w-12 border-t border-[#D4D1CB] my-12" />

              {/* 나바시 */}
              <div>
                <EventHeading
                  title="나바시"
                  desc="나를 바라보는 시간"
                />
                <EventStory
                  tall
                  src="/photos/nabasi.jpeg"
                  caption="나바시"
                  paragraphs={[
                    "2학년 나바시는 '나를 바라보는 시간'의 줄임말이다. 우리는 자신의 관심사나 궁금했던 것을 주제로 정하고 학기 동안 탐구했다. 패션, 움직임, 창작, 창업, 내면 탐색, 사회 탐색 등 다양한 주제가 있었고, 탐구한 결과를 다른 사람들과 공유하는 시간도 가졌다.",
                    "각자 관심 있는 분야를 알아보는 과정이었지만, 친구들과 함께하는 일이 많아서인지 의견이 달라 부딪히거나 계획대로 진행되지 않는 경우도 있었다. 함께 결정하고 준비하는 과정에서 서로의 생각을 조율해야 했고, 혼자 하는 활동과는 다른 어려움이 있었다. 생각이 다를 때에도 서로의 의견을 듣고 하나씩 맞춰 가는 과정이 필요했다.",
                    "탐구를 마친 뒤에는 각자가 어떤 과정을 거쳤는지 돌아볼 수 있었다. 새로운 관심사를 발견하거나 자신의 성향을 알아 가기도 했고, 친구들과 협력하는 경험을 얻기도 했다. 같은 나바시였지만 각자에게 남은 경험은 달랐고, 그 과정에는 함께 고민하고 도전했던 친구들도 있었다.",
                  ]}
                />
                <div className="mt-8">
                  <InterviewBlock
                    question="나바시 과정에서 얻은 것은 무엇인가요?"
                    answers={[
                      "실제 전문가의 의견을 들어보며 쉬운 일은 없다는 걸 알게 되었다.",
                      "내가 혼자 하는 것보다는 같이 하는 것이 훨씬 더 좋다는 걸 알게 되었던 것 같다.",
                    ]}
                  />
                </div>
              </div>
              <PageNum n="04" />
            </section>

            <Divider />

            {/* ── 3학년 ───────────────────────────────────────────── */}
            <section id="grade3" className="px-16 pb-20">
              <ChapterHeading number="I — 03" korean="3학년" english="Third Year · 2026" />

              {/* 공동체활동 */}
              <div>
                <EventHeading
                  title="공동체활동"
                  desc="3학년 때 한 프로젝트"
                />
                <EventStory
                  tall
                  src="/photos/goondoncha.jpeg"
                  caption="공동체활동"
                  paragraphs={[
                    "3학년 공동체활동은 학교 밖으로 나가 직접 사회를 탐구하고 활동하는 프로젝트였다. 각자의 주제에 따라 자료를 조사하고, 관련된 장소를 방문하거나 프로그램을 기획했다. 조사한 내용을 바탕으로 실제 활동을 진행하면서 교실 안에서 정보를 알아보는 것과는 다른 경험을 했다.",
                    "프로젝트를 준비하는 과정에는 어려움도 있었다. 필요한 자료를 만들고 활동 내용을 구상해야 했으며, 팀원들과 의견을 맞추는 시간도 필요했다. 직접 현장에 나가 보니 조사했던 내용과 실제 상황이 다르게 느껴지기도 했다. 서로 다른 관점을 이해하고 조율하는 과정이 이어졌고, 각자의 생각을 하나의 활동으로 만들어 가기 위해 함께 고민했다.",
                    "마지막에는 각자의 프로젝트를 공유하는 시간을 가졌다. 주제도 활동 방식도 달랐지만, 모두 직접 계획하고 실행하는 과정을 거쳤다. 각자의 결과뿐 아니라 그 과정에서 친구들과 함께 노력했던 시간도 돌아볼 수 있었다.",
                  ]}
                />
                <div className="mt-8">
                  <InterviewBlock
                    question="공동체활동에서 가장 기억에 남는 순간은 무엇이었나요?"
                    answers={[
                      "발표회 전날 9시 넘어서까지 외부 활동하며 회의한 게 기억에 남는다.",
                      "마지막 공유회 때 서로가 얼마나 배웠고 성장했는지 알게 된 시간인 듯하다.",
                    ]}
                  />
                </div>
              </div>
              <PageNum n="06" />
            </section>

            <Divider />

            {/* ── 그 외 활동 ──────────────────────────────────────── */}
            <section className="px-16 py-12">
              <div className="mb-16">
                <span
                  className="text-[11px] uppercase tracking-[0.25em] text-[#8A8A8A]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  — II
                </span>
                <h2
                  className="text-5xl mt-2 text-[#222222]"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  그 외 활동
                </h2>
                <p
                  className="text-xs text-[#8A8A8A] mt-1 tracking-widest uppercase"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  Other Activities
                </p>
              </div>
            </section>

            {/* 체육대회 */}
            <section id="sports" className="px-16 pb-20">
              <ChapterHeading number="II — 01" korean="체육대회" english="Sports Day" />
              <EventStory
                src="/photos/jool.jpeg"
                caption="체육대회"
                paragraphs={[
                  "체육대회는 평소 교실에서 지내던 모습과는 다르게 고등학생들까지 함께 어울릴 수 있는 시간이었다. 직접 경기에 참여하는 친구도 있었고, 경기를 지켜보며 응원하는 친구도 있었다. 같은 경기를 보면서 함께 반응하고 결과를 기다리는 동안 평소보다 활기찬 분위기가 이어졌다.",
                  "경기에 참여할 때는 친구들과 호흡을 맞추는 것이 중요했다. 서로 힘을 모아 경기를 진행했고, 좋은 결과가 나오면 함께 기뻐했다. 특히 축구 경기에서는 중학생과 고등학생이 함께 응원하기도 했다. 경기에 직접 참여하지 않더라도 친구들의 경기를 지켜보고 응원하면서 체육대회를 즐길 수 있었다.",
                  "체육대회에서 기억에 남는 것은 경기 결과뿐만이 아니었다. 친구들과 함께 뛰고 응원하며 같은 순간을 즐겼다는 점도 컸다. 서로 다른 자리에서 참여했지만 함께 기뻐하고 응원하는 모습에서 평소와는 다른 학교의 분위기를 느낄 수 있었다.",
                ]}
              />
              <div className="mt-8">
                <InterviewBlock
                  question="체육대회에서 가장 기억에 남는 순간은 무엇인가요?"
                  answers={[
                    "이번 체육대회!! 중1부터 고3까지 다 함께? 한 추억이기에 뜻깊고 특히 새콤달콤 때가 가장 기억에 남는다. 그리고 역시 축구 경기는 중·고가 다 같이 응원하는 모습이 정말 우리 학교의 가치인 더불어 사는 삶과 연결이 잘 된다고 느꼈고 재밌었다!!",
                    "같이 단합하여 진행하는 것 / 뭔가 한마음 한 몸이 되는 느낌이 신기하다",
                  ]}
                />
              </div>
              <PageNum n="07" />
            </section>

            <div className="w-12 border-t border-[#D4D1CB] mx-16 my-4" />

            {/* 축제 */}
            <section id="festival" className="px-16 pb-20">
              <ChapterHeading number="II — 02" korean="축제" english="School Festival" />
              <EventStory
                tall
                src="/photos/chookjae.jpeg"
                caption="축제"
                paragraphs={[
                  "축제는 친구들이 직접 준비한 부스와 공연을 함께 즐기는 날이다. 그중 가장 특별한 순간을 뽑자면 대부분 만들자구나를 떠올릴 것 같다. 만들자구나는 반별로 축제준비위원회에서 제시한 주제를 바탕으로 이야기를 창작하거나 재구성해 10~15분 정도의 연극을 만드는 활동이다. 하나의 작품을 완성하기 위해 반 친구들이 함께 의견을 나누고, 한 달이 넘는 기간 동안 모두가 열심히 준비한다.",
                  "1학년 때 어떻게 해야 할지 감이 잡히지 않아 치고받고 하던 때부터 소품까지 알차게 준비했던 3학년 때까지, 우리가 성장한 모습이 보여서 준비하는 내내 신기하기도 했다. 의견이 달라 부딪히기도 했지만 결국 하나의 작품을 완성하기 위해 함께 노력했다는 점도 기억에 남는다.",
                  "축제에는 맛있는 음식 부스도 있고, 재미있는 활동과 마무리를 장식하는 멋진 공연까지 있어 모두가 가장 즐길 수 있는 날인 것 같다. 친구들이 준비한 것을 서로 구경하고 즐기며, 그동안의 노력을 함께 나눌 수 있는 시간이기도 했다.",
                ]}
              />
              <div className="mt-8">
                <InterviewBlock
                  question="축제나 체육대회 같은 활동에서 가장 좋았던 것 하나만 뽑자면 무엇이고, 그 이유는 뭔가요?"
                  answers={[
                    "만들자구나를 보면서 우리가 3년 동안 얼마나 많이 고생했고, 또 노력해 왔는지를 보는 시간이었다.",
                    "축제날 저녁에 밴드 공연할 때, 가장 신나고 벅차올라서 가장 좋았다.",
                  ]}
                />
              </div>
              <PageNum n="08" />
            </section>

            <Divider />

            {/* ── 게스트북으로 이동 ──────────────────────────────── */}
            <div className="px-16 pb-24 flex justify-end">
              <button
                onClick={goToGuestbook}
                className="text-sm tracking-widest text-[#8A8A8A] hover:text-[#3A7AFE] transition-colors"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                Guest Book →
              </button>
            </div>
            {/* ── COLOPHON ────────────────────────────────────────── */}
            <footer className="px-16 py-16 border-t border-[#D4D1CB] flex justify-between items-end">
              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.3em] text-[#B5B0A8]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  EWOO MIDDLE SCHOOL
                </p>
                <p
                  className="text-[10px] text-[#C5C2BB] mt-1"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  22nd ARCHIVE · 2024 — 2026
                </p>
              </div>
              <p
                className="text-[10px] text-[#C5C2BB]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                다정함으로 바라본 우리 학교
              </p>
            </footer>
          </div>
        </div>
      )}

      {/* ── GUEST BOOK PAGE ───────────────────────────────────── */}
      {view === "guestbook" && (
        <div
          className="bg-[#F7F7F4] min-h-screen"
          style={{ animation: "fadeIn 0.6s ease both" }}
        >
          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; transform: translateY(12px); }
              to   { opacity: 1; transform: translateY(0); }
            }
          `}</style>

          <TopNav onNavClick={handleNav} onLogoClick={goToCover} />

          <GuestBook />

          <div className="px-16 pb-24">
            <button
              onClick={() => {
                setView("records");
                setTimeout(() => {
                  document.getElementById("festival")?.scrollIntoView({ behavior: "smooth" });
                }, 400);
              }}
              className="text-sm tracking-widest text-[#8A8A8A] hover:text-[#3A7AFE] transition-colors"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              ← 기록으로 돌아가기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
