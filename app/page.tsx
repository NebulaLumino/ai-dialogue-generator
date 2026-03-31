"use client";

import { useState } from "react";

const SYSTEM_PROMPT = `You are an expert dialogue writer and voice consistency specialist. Based on the character's traits and existing dialogue samples provided, generate new dialogue that authentically matches the character's voice. Also flag any voice inconsistencies in the provided samples and explain why they deviate from the established voice.`;

export default function DialogueGeneratorPage() {
  const [traits, setTraits] = useState("");
  const [samples, setSamples] = useState("");
  const [scenario, setScenario] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!traits.trim()) {
      setError("Please describe your character's traits.");
      return;
    }
    setLoading(true);
    setError("");
    setOutput("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `Character Traits: ${traits}\n\nExisting Dialogue Samples (for voice matching):\n${samples || "(none provided)"}\n\nScenario for New Dialogue: ${scenario || "(generate general character dialogue)"}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setOutput(data.output);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white flex flex-col">
      <div className="flex-1 max-w-3xl mx-auto w-full px-6 py-12">
        <div className="mb-8">
          <h1
            className="text-4xl font-bold mb-2"
            style={{ color: "hsl(90, 70%, 50%)" }}
          >
            Dialogue Generator & Voice Checker
          </h1>
          <p className="text-gray-400">
            Generate authentic dialogue matching your character's voice and identify inconsistencies in existing samples.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Character Traits
            </label>
            <textarea
              value={traits}
              onChange={(e) => setTraits(e.target.value)}
              placeholder="Describe your character's personality, background, speech patterns, vocabulary, and any verbal tics or quirks..."
              rows={4}
              className="w-full px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-lime-500 transition-colors resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Existing Dialogue Samples (optional)
            </label>
            <textarea
              value={samples}
              onChange={(e) => setSamples(e.target.value)}
              placeholder="Paste lines of dialogue your character has already spoken. The AI will use these to match voice and flag inconsistencies..."
              rows={4}
              className="w-full px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-lime-500 transition-colors resize-none font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Dialogue Scenario (optional)
            </label>
            <input
              type="text"
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              placeholder="e.g., Character confronts their rival, confesses love, lies to authority..."
              className="w-full px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-lime-500 transition-colors"
            />
          </div>
          {error && (
            <p className="text-sm" style={{ color: "hsl(90, 70%, 50%)" }}>{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-6 rounded-lg font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50 cursor-pointer"
            style={{ backgroundColor: "hsl(90, 70%, 50%)", color: "#1a1a1a" }}
          >
            {loading ? "Generating Dialogue..." : "Generate Dialogue & Check Voice"}
          </button>
        </form>

        {output && (
          <div className="mt-8">
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
              <div className="prose prose-invert prose-sm max-w-none text-gray-200 whitespace-pre-wrap">
                {output}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
