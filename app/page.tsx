"use client";
import { useState } from "react";

export default function GoalVisualizationPage() {
  const [goal, setGoal] = useState("");
  const [context, setContext] = useState("");
  const [motivation, setMotivation] = useState("");
  const [obstacles, setObstacles] = useState("");
  const [mode, setMode] = useState<"visualization" | "microSteps" | "motivation" | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [progressLog, setProgressLog] = useState<string[]>([]);

  const callGenerate = async (action: string) => {
    if (!goal.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, goal, context, motivation, obstacles }),
      });
      const data = await res.json();
      setResult(data.result || data.error);
    } catch {
      setResult("Something went wrong. Please try again.");
    }
    setLoading(false);
  };

  const saveToLog = () => {
    if (result) setProgressLog(prev => [...prev, `[${new Date().toLocaleDateString()}] ${result?.slice(0, 100)}...`]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="text-5xl mb-4">🎯</div>
          <h1 className="text-3xl font-bold text-white mb-2">Goal Visualization & Motivation Architect</h1>
          <p className="text-gray-400">Define your goals, visualize success, and stay motivated</p>
        </div>

        {/* Goal Input */}
        <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-emerald-300 mb-4">🎯 Define Your Goal</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Your Goal</label>
              <input
                value={goal}
                onChange={e => setGoal(e.target.value)}
                placeholder="e.g., Run my first 5K, Write a novel, Get promoted..."
                className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white placeholder-gray-500"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Context</label>
                <input
                  value={context}
                  onChange={e => setContext(e.target.value)}
                  placeholder="Why is this goal important?"
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white placeholder-gray-500 text-sm"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Motivation</label>
                <input
                  value={motivation}
                  onChange={e => setMotivation(e.target.value)}
                  placeholder="What drives you toward this?"
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white placeholder-gray-500 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Obstacles</label>
              <input
                value={obstacles}
                onChange={e => setObstacles(e.target.value)}
                placeholder="What challenges stand in your way?"
                className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white placeholder-gray-500 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Action Modes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {[
            { key: "visualization", label: "🔮 Visualization Script", color: "from-purple-600 to-pink-600", desc: "Vivid guided imagery of success" },
            { key: "microSteps", label: "🪜 Micro-Step Breakdown", color: "from-cyan-600 to-blue-600", desc: "Break goal into tiny actions" },
            { key: "motivation", label: "💪 Motivation Coaching", color: "from-amber-600 to-orange-600", desc: "Reframe obstacles, reignite drive" },
          ].map(action => (
            <button
              key={action.key}
              onClick={() => { setMode(action.key as "visualization" | "microSteps" | "motivation"); setResult(null); }}
              className={`bg-gradient-to-r ${action.color} p-5 rounded-2xl text-left hover:opacity-90 transition-opacity border border-white/10`}
            >
              <div className="text-lg font-bold text-white mb-1">{action.label}</div>
              <div className="text-sm text-white/80">{action.desc}</div>
            </button>
          ))}
        </div>

        {/* Generate Button */}
        {mode && (
          <div className="mb-6">
            <button
              onClick={() => callGenerate(mode)}
              disabled={loading || !goal.trim()}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-900 text-white px-8 py-3 rounded-xl font-medium transition-colors"
            >
              {loading ? "✨ Generating..." : "✨ Generate"}
            </button>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="mb-6">
            <div className="bg-gray-800/80 border border-emerald-500/30 rounded-2xl p-6">
              <div className="text-sm text-emerald-400 font-semibold mb-3">Your Generated Content</div>
              <div className="text-gray-200 whitespace-pre-wrap leading-relaxed">{result}</div>
            </div>
            <button
              onClick={saveToLog}
              className="mt-3 text-sm text-gray-400 hover:text-white border border-gray-700 px-4 py-2 rounded-lg transition-colors"
            >
              📝 Save to Progress Log
            </button>
          </div>
        )}

        {/* Progress Log */}
        {progressLog.length > 0 && (
          <div className="bg-gray-800/40 border border-gray-700 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-3">📊 Progress Log</h3>
            <div className="space-y-2">
              {progressLog.map((entry, i) => (
                <div key={i} className="text-gray-300 text-sm border-b border-gray-700 pb-2">{entry}</div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
