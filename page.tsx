import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { BoardFrame, MathBoard, PhysicsBoard, ChemBoard, HomeworkBoard } from "@/components/Boards";
import { getCurrentUser } from "@/lib/session";
import type { Mode } from "@/lib/content";

type SubjectPage = {
  eyebrow: string;
  title: [string, string];
  lede: string;
  mode: Mode;
  Board: () => React.ReactElement;
  examples: string[];
  points: [string, string][];
};

const PAGES: Record<string, SubjectPage> = {
  "ai-homework-helper": {
    eyebrow: "AI homework helper",
    title: ["Homework help that", "makes you better at homework."],
    lede: "Snap the problem. ahaboard gives one hint at a time, draws the working on a whiteboard and checks your thinking, so the next one you do alone.",
    mode: "homework",
    Board: HomeworkBoard,
    examples: ["Solve x² − 5x + 6 = 0 and explain each step", "Balance Fe + O₂ → Fe₂O₃", "What's the chance two dice add up to 7?"],
    points: [
      ["Hints, not answers", "It asks what to move first, then checks your next line."],
      ["Every step drawn", "Working, graphs and diagrams appear on the board as it talks."],
      ["Any subject", "Math, physics, chemistry, biology, history, economics and more."],
    ],
  },
  "ai-math-tutor": {
    eyebrow: "AI math tutor",
    title: ["Math that finally", "clicks, on the board."],
    lede: "From early algebra to calculus and statistics. Graphs are computed, not eyeballed, and every step is drawn while the tutor talks it through.",
    mode: "topic",
    Board: MathBoard,
    examples: ["What is a derivative, really?", "Where do y = x² and y = 2x + 3 meet?", "The unit circle and trig identities"],
    points: [
      ["Graphs you can trust", "Curves and intersections are computed before they're drawn."],
      ["Algebra to calculus", "Linear equations, quadratics, trig, limits, derivatives, integrals, stats."],
      ["Talk it through", "Ask why as many times as you like; it tries another way."],
    ],
  },
  "math-homework-help": {
    eyebrow: "Math homework help",
    title: ["Stuck on tonight's", "math homework?"],
    lede: "Photograph the problem. The tutor nudges you one hint at a time and draws each line on the whiteboard, until you can finish it yourself.",
    mode: "homework",
    Board: MathBoard,
    examples: ["Find the area between y = x² and y = 2x", "Prove the angles of a triangle add up to 180°", "Solve 2x + 5 = 17"],
    points: [
      ["Built so you learn it", "It won't hand over the answer; it checks each step you try."],
      ["Shows the working", "Every line is written out on the board, so it's easy to copy into your notes."],
      ["Recap and quiz", "Finish with notes and three quick questions."],
    ],
  },
  "physics-ai": {
    eyebrow: "Physics AI tutor",
    title: ["Physics, drawn", "one arrow at a time."],
    lede: "Free-body diagrams, projectile arcs, circuits and waves, sketched step by step while the tutor explains what each arrow means.",
    mode: "topic",
    Board: PhysicsBoard,
    examples: ["A ball is thrown up at 20 m/s. How high does it go?", "Newton's laws with free-body diagrams", "Why is the sky blue but sunsets red?"],
    points: [
      ["Diagrams first", "Forces, vectors and motion are drawn before any formula."],
      ["Units checked", "Each answer gets a size, sign and units sanity check."],
      ["Exam ready", "Run through a topic list and get quizzed on the shaky bits."],
    ],
  },
  "chemistry-ai": {
    eyebrow: "Chemistry AI tutor",
    title: ["Chemistry that", "makes sense, at a glance."],
    lede: "Balancing equations, moles, rates, equilibrium and enzymes, with graphs and particle pictures drawn on the whiteboard as you go.",
    mode: "topic",
    Board: ChemBoard,
    examples: ["Balance Fe + O₂ → Fe₂O₃", "Moles and balancing equations", "Why does ice float on water?"],
    points: [
      ["Pictures of particles", "See what's happening at the molecular level, not just the symbols."],
      ["Graphs that mean something", "Rate curves and titration graphs computed and labelled."],
      ["Step-by-step balancing", "One element at a time, with the trap flagged in red."],
    ],
  },
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ subject: string }> }): Promise<Metadata> {
  const { subject } = await params;
  const p = PAGES[subject];
  if (!p) return {};
  return { title: `${p.eyebrow} · ahaboard`, description: p.lede };
}

export default async function SubjectLanding({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  const p = PAGES[subject];
  if (!p) notFound();
  const user = await getCurrentUser();
  const { Board } = p;

  return (
    <div className="lb-paper min-h-screen">
      <SiteHeader userEmail={user?.email} />
      <main>
        <section className="lb-wrap grid items-center gap-10 py-12 md:grid-cols-2 md:py-20">
          <div>
            <p className="lb-hand text-2xl text-marker-blue-deep">{p.eyebrow}</p>
            <h1 className="lb-hand mt-1 text-5xl font-bold leading-[1.05] sm:text-7xl">
              {p.title[0]}
              <br />
              <mark className="lb-hl lb-hl--static bg-transparent">{p.title[1]}</mark>
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">{p.lede}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/#ask" className="lb-btn lb-btn--hl">
                Start free
              </Link>
              <Link href="/pricing" className="lb-btn lb-btn--ghost">
                Pricing
              </Link>
            </div>
            <p className="mt-6 text-sm text-ink-soft">Try asking:</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {p.examples.map((e) => (
                <li key={e}>
                  <Link href={`/?ask=${encodeURIComponent(e)}&mode=${p.mode}#ask`} className="lb-chip">
                    {e}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <BoardFrame>
            <Board />
          </BoardFrame>
        </section>

        <section className="bg-paper-deep/50 py-16">
          <div className="lb-wrap grid gap-5 sm:grid-cols-3">
            {p.points.map(([h, t]) => (
              <div key={h} className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <p className="lb-hand text-2xl font-bold">{h}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
