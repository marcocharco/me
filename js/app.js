const { useState, useEffect, useRef, useCallback } = React;

// Click spark animation (adapted from reactbits.dev/animations/click-spark)
const ClickSpark = ({
  sparkColor = "#FF5E0E",
  sparkSize = 10,
  sparkRadius = 15,
  sparkCount = 8,
  duration = 400,
  easing = "ease-out",
  extraScale = 1.0,
  children,
}) => {
  const canvasRef = useRef(null);
  const sparksRef = useRef([]);
  const startTimeRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    let resizeTimeout;

    const resizeCanvas = () => {
      const { width, height } = parent.getBoundingClientRect();
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(resizeCanvas, 100);
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(parent);
    resizeCanvas();

    return () => {
      ro.disconnect();
      clearTimeout(resizeTimeout);
    };
  }, []);

  const easeFunc = useCallback(
    (t) => {
      switch (easing) {
        case "linear":
          return t;
        case "ease-in":
          return t * t;
        case "ease-in-out":
          return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        default:
          return t * (2 - t);
      }
    },
    [easing],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationId;

    const draw = (timestamp) => {
      if (!startTimeRef.current) {
        startTimeRef.current = timestamp;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      sparksRef.current = sparksRef.current.filter((spark) => {
        const elapsed = timestamp - spark.startTime;
        if (elapsed >= duration) return false;

        const progress = elapsed / duration;
        const eased = easeFunc(progress);

        const distance = eased * sparkRadius * extraScale;
        const lineLength = sparkSize * (1 - eased);

        const x1 = spark.x + distance * Math.cos(spark.angle);
        const y1 = spark.y + distance * Math.sin(spark.angle);
        const x2 = spark.x + (distance + lineLength) * Math.cos(spark.angle);
        const y2 = spark.y + (distance + lineLength) * Math.sin(spark.angle);

        ctx.strokeStyle = sparkColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        return true;
      });

      animationId = requestAnimationFrame(draw);
    };

    animationId = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(animationId);
  }, [
    sparkColor,
    sparkSize,
    sparkRadius,
    sparkCount,
    duration,
    easeFunc,
    extraScale,
  ]);

  const handleClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const now = performance.now();
    const newSparks = Array.from({ length: sparkCount }, (_, i) => ({
      x,
      y,
      angle: (2 * Math.PI * i) / sparkCount,
      startTime: now,
    }));

    sparksRef.current.push(...newSparks);
  };

  return (
    <div
      style={{ width: "100%", height: "100%", position: "relative" }}
      onClick={handleClick}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          userSelect: "none",
          position: "absolute",
          top: 0,
          left: 0,
          pointerEvents: "none",
          zIndex: 9999,
        }}
      />
      {children}
    </div>
  );
};

const Hero = () => {
  return (
    <section className="flex flex-col justify-center relative pt-24 md:pt-32 pb-10">
      <h1 className="text-xl md:text-2xl font-medium tracking-tight text-charcoal mb-4">
        Marco Chen
      </h1>

      <div className="max-w-2xl">
        <p className="text-base font-normal leading-relaxed tracking-normal mb-4 text-charcoal/70">
          I’m currently studying CS and Business at Western University, and I
          previously interned at Wealthsimple. I care about building software
          that delivers great user experiences, and lately I’ve been really interested
          in learning more about infrastructure, large-scale systems, and
          developer tools.{" "}
        </p>

        <div className="flex items-center gap-6 text-base font-normal">
          {/* Temporarily disabled
          <a
            href="assets/Marco_Chen_Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline underline-offset-2 text-charcoal"
          >
            Resume
          </a>
          */}
          <a
            href="https://linkedin.com/in/marcochen1"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline underline-offset-2 text-charcoal"
          >
            LinkedIn
          </a>
          <a
            href="https://github.com/marcocharco"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline underline-offset-2 text-charcoal"
          >
            GitHub
          </a>
          <a
            href="mailto:chenmarco16@gmail.com"
            className="hover:underline underline-offset-2 text-charcoal"
          >
            Email
          </a>
        </div>
      </div>
    </section>
  );
};

const Projects = () => {
  const [hoveredImage, setHoveredImage] = useState(null);
  const previewRef = useRef(null);

  const projects = [
    {
      id: "01",
      title: "ArcherFish",
      summary:
        "A QA agent that turns coding agent chats into browser tests, catching unexpected bugs before they merge.",
      tech: "TypeScript, PostgreSQL",
      url: "https://github.com/marcocharco/archerfish",
      image: "assets/archerfish.mp4",
    },
    {
      id: "02",
      title: "Contify",
      summary:
        "Pull request visualization tool leveraging LSPs and Tree-sitter, providing better context during code reviews.",
      tech: "Go, Tree-sitter",
      url: "https://github.com/marcocharco/contify",
      image: "assets/contify.mp4",
    },
    {
      id: "03",
      title: "SplitTheX",
      summary:
        "Expense splitter with custom expense splitting, multi-item expenses, and easy balance settlements.",
      tech: "Next.js, PostgreSQL",
      url: "https://github.com/marcocharco/split-the-x",
      image: "assets/splitthex.mp4",
    },
    {
      id: "04",
      title: "Ribbit",
      summary:
        "Decentralized social media protocol on Starknet using Cairo smart contracts.",
      tech: "Cairo, Starknet",
      url: "https://github.com/ribbit-forum",
      image: "assets/ribbit.png",
    },
  ];

  const MARGIN = 15;

  const pointerRef = useRef({ x: 0, y: 0 });

  // Runs again once the media loads, since its height is unknown until then.
  const positionPreview = () => {
    const el = previewRef.current;
    if (!el) return;
    const W = el.offsetWidth;
    const H = el.offsetHeight;
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;

    // horizontal: preview left edge in [MARGIN, vw - MARGIN - W]
    let left = pointerRef.current.x + MARGIN;
    left = Math.min(left, vw - MARGIN - W);
    left = Math.max(left, MARGIN);

    // vertical: `top` is the bottom edge (translate -100%)
    // top edge (top - H) >= MARGIN  -> top >= MARGIN + H
    // bottom edge (top)  <= vh - MARGIN
    let top = pointerRef.current.y - MARGIN;
    top = Math.max(top, MARGIN + H);
    top = Math.min(top, vh - MARGIN);

    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  };

  // Mouse only: on touch screens a tap would leave the preview stuck open.
  const trackPointer = (e) => {
    if (e.pointerType !== "mouse") return false;
    pointerRef.current = { x: e.clientX, y: e.clientY };
    positionPreview();
    return true;
  };

  return (
    <section className="py-10 relative">
      <h2 className="text-base font-medium text-charcoal mb-6">Projects</h2>

      <div className="flex flex-col gap-1">
        {projects.map((project) => (
          <a
            key={project.id}
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            onPointerEnter={(e) => {
              if (trackPointer(e)) setHoveredImage(project.image);
            }}
            onPointerMove={trackPointer}
            onPointerLeave={() => setHoveredImage(null)}
            className="group grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 p-4 -mx-4 rounded-xl transition-colors hover:bg-black/5 items-start cursor-pointer"
          >
            <div className="md:col-span-4 flex flex-col justify-start pointer-events-none">
              <h3 className="text-base font-normal text-charcoal">
                {project.title}
              </h3>
              <span className="text-base font-normal text-charcoal/70 mt-1">
                {project.tech}
              </span>
            </div>

            <div className="md:col-span-8 flex items-start pointer-events-none">
              <p className="text-base font-normal leading-relaxed text-charcoal/70">
                {project.summary}
              </p>
            </div>
          </a>
        ))}
      </div>

      {/* Floating Hover Image Preview */}
      <div
        ref={previewRef}
        className={`fixed z-50 pointer-events-none w-96 md:w-[30rem] max-w-[calc(100vw-30px)] shadow-[0_20px_40px_rgba(26,29,32,0.15)] rounded-xl overflow-hidden border border-black/5 transition-opacity duration-200 ${hoveredImage ? "opacity-100" : "opacity-0"}`}
        style={{
          transform: "translate(0, -100%)", // Anchors to bottom-left
          willChange: "top, left",
          top: 0,
          left: 0,
        }}
      >
        {hoveredImage && hoveredImage.endsWith(".mp4") ? (
          <video
            key={hoveredImage}
            src={hoveredImage}
            autoPlay
            loop
            muted
            playsInline
            onLoadedMetadata={positionPreview}
            aria-label="Project Preview"
            className="w-full h-auto block"
          />
        ) : (
          hoveredImage && (
            <img
              src={hoveredImage}
              alt="Project Preview"
              onLoad={positionPreview}
              className="w-full h-auto block"
            />
          )
        )}
      </div>
    </section>
  );
};

const Experience = () => {
  const history = [
    {
      years: "May 2026 - Aug 2026",
      org: "Wealthsimple",
      role: "Software Developer Intern",
      url: "https://wealthsimple.com/",
    },
    {
      years: "Sep 2025 - Apr 2026",
      org: "Tethos",
      orgSuffix: "(Plan International)",
      role: "Lead Software Engineer",
      url: "https://www.tethos.ca/",
    },
    {
      years: "May 2025 - Aug 2025",
      org: "IDI Consulting Group",
      role: "Software Developer Intern",
    },
  ];

  return (
    <section className="py-10 relative">
      <h2 className="text-base font-medium text-charcoal mb-6">Experience</h2>

      <div className="flex flex-col gap-1">
        {history.map((item, i) => (
          <div
            key={i}
            className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 p-4 -mx-4 rounded-xl hover:bg-black/5 transition-colors items-center"
          >
            <div className="md:col-span-4 text-base font-normal text-charcoal">
              {item.url ? (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline underline-offset-2"
                >
                  {item.org}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="inline-block align-middle ml-0.5 text-charcoal"
                  >
                    <path d="M13 5H19V11" />
                    <path d="M19 5L5 19" />
                  </svg>
                </a>
              ) : (
                item.org
              )}
              {item.orgSuffix && (
                <span className="text-charcoal/70"> {item.orgSuffix}</span>
              )}
            </div>
            <div className="md:col-span-5 text-base font-normal text-charcoal/70">
              {item.role}
            </div>
            <div className="md:col-span-3 text-base font-normal text-charcoal/70 md:text-right">
              {item.years}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

const App = () => {
  return (
    <ClickSpark>
      <div className="relative min-h-screen selection:bg-accent selection:text-paper font-sans">
        <main className="max-w-3xl mx-auto px-6 md:px-8 relative z-10">
          <Hero />
          <Projects />
          <Experience />

          <footer className="py-12 mt-8 flex justify-center items-center">
            <button
              className="text-base font-normal text-charcoal/70 hover:text-charcoal transition-colors"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Back to top ↑
            </button>
          </footer>
        </main>
      </div>
    </ClickSpark>
  );
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
