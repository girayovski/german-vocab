import { QuizEngine } from "@/components/QuizEngine";
import { getWords } from "@/app/actions";
import { BookOpen } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Home() {
  // Fetch 1000 words for a robust session, getting total count for display
  const { words, totalCount } = await getWords(1000);

  return (
    <main className="min-h-screen bg-[#0f172a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0f172a] to-[#0f172a]">
      {/* Header */}
      <header className="p-6 flex justify-between items-center glass-panel border-b border-white/5 sticky top-0 z-50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="bg-primary-600 p-2 rounded-lg">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            German<span className="text-primary-400">Vocab</span>Trainer
          </h1>
        </div>
        <div className="flex gap-4 text-sm text-slate-400">
          <span>{totalCount.toLocaleString()} Words Available</span>
        </div>
      </header>

      {/* Hero Section */}
      <div className="py-12 px-4 text-center">
        <h2 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400 pb-2">
          Master German Vocabulary
        </h2>
        <p className="text-slate-400 mt-4 max-w-lg mx-auto">
          Learn common German words with context, example sentences, and spaced repetition concepts.
        </p>
      </div>

      {/* Main Game Area */}
      <div className="container mx-auto px-4 pb-20">
        <QuizEngine words={words} />
      </div>
    </main>
  );
}
