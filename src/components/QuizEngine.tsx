"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Word } from "@/lib/types";
import { cn, shuffleArray } from "@/lib/utils";
import { Trophy, Flame, CheckCircle, XCircle, ArrowRight, BookOpen, Info } from "lucide-react";

interface QuizEngineProps {
    words: Word[];
}

export function QuizEngine({ words: initialWords }: QuizEngineProps) {
    // Shuffle words once on mount to ensure random order
    const words = useMemo(() => shuffleArray([...initialWords]), [initialWords]);

    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [options, setOptions] = useState<Word[]>([]);
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [hasAnswered, setHasAnswered] = useState(false);
    const [showContext, setShowContext] = useState(false);

    // Initialize or reset round
    const generateOptions = useCallback(() => {
        if (!words || words.length === 0) return;

        // Safety check just in case
        const safeIndex = currentWordIndex % words.length;
        const currentWord = words[safeIndex];

        const otherWords = words.filter((w) => w.id !== currentWord.id);
        const distractors = shuffleArray(otherWords).slice(0, 3);
        const roundOptions = shuffleArray([currentWord, ...distractors]);

        setOptions(roundOptions);
        setSelectedOptionId(null);
        setIsCorrect(null);
        setHasAnswered(false);
        setShowContext(false);
    }, [words, currentWordIndex]);

    useEffect(() => {
        generateOptions();
    }, [generateOptions]);

    const handleOptionClick = (optionId: string) => {
        if (hasAnswered) return;

        setSelectedOptionId(optionId);
        setHasAnswered(true);

        const isAnswerCorrect = optionId === words[currentWordIndex % words.length].id;
        setIsCorrect(isAnswerCorrect);

        if (isAnswerCorrect) {
            setScore((prev) => prev + 100 + streak * 10);
            setStreak((prev) => prev + 1);
        } else {
            setStreak(0);
        }
    };

    const nextQuestion = () => {
        setCurrentWordIndex((prev) => prev + 1);
    };

    const currentWord = words[currentWordIndex % words.length];

    if (!currentWord) return <div>Loading...</div>;

    return (
        <div className="w-full max-w-2xl mx-auto p-4 space-y-6">
            {/* HUD */}
            <div className="flex justify-between items-center glass-panel p-4 rounded-xl text-white mb-8">
                <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    <span className="font-bold text-lg">{score} pts</span>
                </div>
                <div className="flex items-center gap-2">
                    <Flame className={cn("w-5 h-5", streak > 2 ? "text-orange-500 animate-pulse" : "text-gray-400")} />
                    <span className="font-bold text-lg">{streak} Streak</span>
                </div>
            </div>

            {/* Question Card */}
            <div className="bg-slate-800/50 backdrop-blur-md rounded-2xl p-8 border border-white/10 shadow-xl text-center min-h-[220px] flex flex-col justify-center items-center relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <BookOpen className="w-5 h-5 text-slate-500" />
                </div>
                <h2 className="text-sm uppercase tracking-widest text-primary-200 mb-4 font-bold">
                    Define this word
                </h2>
                <h1 className="text-5xl font-bold mb-2 font-serif text-white tracking-tight">
                    {currentWord.article && <span className="text-slate-400 text-3xl mr-3 font-sans font-light">{currentWord.article}</span>}
                    {currentWord.word}
                </h1>
                <p className="text-slate-400 italic mt-2">{currentWord.partOfSpeech}</p>
            </div>

            {/* Options Grid */}
            <div className="grid grid-cols-1 gap-3 mt-8">
                {options.map((option) => (
                    <button
                        key={option.id}
                        onClick={() => handleOptionClick(option.id)}
                        disabled={hasAnswered}
                        className={cn(
                            "p-4 rounded-xl text-left transition-all duration-200 border-2",
                            "hover:scale-[1.01] active:scale-[0.99]",
                            hasAnswered && option.id === currentWord.id
                                ? "bg-green-500/20 border-green-500 text-green-100"
                                : hasAnswered && option.id === selectedOptionId && !isCorrect
                                    ? "bg-red-500/20 border-red-500 text-red-100"
                                    : "bg-slate-700/30 border-white/5 hover:bg-slate-700/50 hover:border-primary-500/50 text-slate-200"
                        )}
                    >
                        <span className="font-medium text-lg">{option.definition}</span>
                    </button>
                ))}
            </div>

            {/* Feedback & Next Button */}
            {hasAnswered && (
                <div className={cn(
                    "fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-2xl p-6 rounded-2xl shadow-2xl border backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4 duration-300 flex flex-col gap-4",
                    isCorrect ? "bg-green-950/90 border-green-500/30" : "bg-red-950/90 border-red-500/30"
                )}>
                    <div className="flex items-start justify-between w-full">
                        <div className="flex items-center gap-3">
                            {isCorrect ? (
                                <CheckCircle className="w-8 h-8 text-green-400 shrink-0" />
                            ) : (
                                <XCircle className="w-8 h-8 text-red-400 shrink-0" />
                            )}
                            <div className="text-left">
                                <p className="font-bold text-white text-lg">
                                    {isCorrect ? "Correct!" : "Not quite..."}
                                </p>
                                {currentWord.exampleSentence && (
                                    <>
                                        <p className="text-sm text-white/90 italic mt-1">
                                            "{currentWord.exampleSentence.de}"
                                        </p>
                                        <p className="text-xs text-white/50">
                                            {currentWord.exampleSentence.en}
                                        </p>
                                    </>
                                )}
                                {!currentWord.exampleSentence && (
                                    <p className="text-sm text-white/50 italic mt-1">
                                        Correct! (No example available)
                                    </p>
                                )}
                            </div>
                        </div>

                        <button
                            onClick={nextQuestion}
                            className="bg-white/10 hover:bg-white/20 text-white p-3 rounded-full transition-colors shrink-0 ml-4"
                        >
                            <ArrowRight className="w-6 h-6" />
                        </button>
                    </div>

                    {currentWord.context && (
                        <div className="mt-2 pt-4 border-t border-white/10">
                            <button
                                onClick={() => setShowContext(!showContext)}
                                className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-white/70 hover:text-white mb-2"
                            >
                                <Info className="w-4 h-4" />
                                {showContext ? "Hide Context" : "Did you know?"}
                            </button>
                            {showContext && (
                                <p className="text-sm text-slate-300 leading-relaxed animate-in fade-in slide-in-from-top-2">
                                    {currentWord.context}
                                </p>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
