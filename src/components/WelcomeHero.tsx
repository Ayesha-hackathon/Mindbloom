/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Heart, Sparkles, BookOpen, Brain, Activity, ArrowRight, ShieldCheck, Star } from 'lucide-react';

interface WelcomeHeroProps {
  onGetStarted: () => void;
  onTalkToAI: () => void;
}

export default function WelcomeHero({ onGetStarted, onTalkToAI }: WelcomeHeroProps) {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const testimonials = [
    {
      quote: "MindBloom completely reshaped how I structure my morning stress relief. Reaching out to Bloom assistant is like talking to a quiet, supportive diary.",
      author: "Sarah J.",
      role: "Graduate Student"
    },
    {
      quote: "The Focus Flow maze and Pattern Recall games are unexpectedly calming during hectic work days. Having local trackers that work green and free is awesome.",
      author: "Marcus K.",
      role: "Software Designer"
    },
    {
      quote: "I love tracking my daily mood scores. Seeing weekly wellness spikes gives me actionable metrics on what physical activities actually bring me true serenity.",
      author: "Elena L.",
      role: "Wellness Advocate"
    }
  ];

  return (
    <div className="w-full bg-[#FDFCF9] py-8 px-4 font-sans text-[#2D3A2C]">
      <div className="max-w-6xl mx-auto space-y-16">
        
        {/* HERO HEADER SECTION */}
        <section className="text-center pt-8 pb-12 space-y-6 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-[#F5F2ED] text-[#5F7C5D] rounded-full text-xs font-semibold tracking-wide uppercase border border-[#E5E2D9]">
            <Sparkles className="w-3.5 h-3.5" /> Introducing Startup-Quality Calm
          </div>
          <h1 className="text-4xl md:text-6.5xl font-serif text-[#2D3A2C] tracking-tight leading-tight">
            Unlock Your <span className="text-[#5F7C5D] italic font-medium">Inner Calm</span>
          </h1>
          <p className="text-base text-gray-550 max-w-2xl mx-auto leading-relaxed">
            Nurture your mental gardens with MindBloom. Track emotional trends, maintain private journals, converse with Bloom—our AI companion, and play interactive games designed to sharpen focus and dissolve anxiety.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
            <button
              onClick={onGetStarted}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#5F7C5D] hover:bg-[#4E674C] text-white font-medium text-sm rounded-full shadow-xs transition duration-200 flex items-center justify-center gap-2 cursor-pointer font-serif italic"
            >
              Get Started Free <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onTalkToAI}
              className="w-full sm:w-auto px-8 py-3.5 bg-white border border-[#E5E2D9] hover:bg-[#F5F2ED] text-[#2D3A2C] font-medium text-sm rounded-full transition duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              Talk to Bloom AI 💬
            </button>
          </div>
        </section>

        {/* CORE FEATURES SECTION (GRID) */}
        <section className="space-y-8">
          <div className="text-center">
            <h2 className="text-2xl md:text-3.5xl font-serif font-medium text-[#2D3A2C] tracking-tight">Engineered for Mental Harmony</h2>
            <p className="text-sm text-gray-500 mt-1.5 max-w-lg mx-auto">A comprehensive wellness sanctuary addressing attention, reflection, and cognitive healing.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
            {/* feature 1 */}
            <div className="bg-[#F5F2ED]/60 border border-[#E5E2D9] rounded-2xl p-6 shadow-2xs hover:bg-[#F5F2ED]/95 transition duration-250">
              <div className="w-10 h-10 rounded-full bg-white text-[#5F7C5D] border border-[#E5E2D9] flex items-center justify-center mb-4">
                <Activity className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-semibold text-[#2D3A2C] text-lg">Daily Mood Mapping</h3>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                Log emotional ranges, specify active variables, and observe longitudinal trends via clean visual heatmaps and charts.
              </p>
            </div>

            {/* feature 2 */}
            <div className="bg-[#F5F2ED]/60 border border-[#E5E2D9] rounded-2xl p-6 shadow-2xs hover:bg-[#F5F2ED]/95 transition duration-250">
              <div className="w-10 h-10 rounded-full bg-white text-[#5F7C5D] border border-[#E5E2D9] flex items-center justify-center mb-4">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-semibold text-[#2D3A2C] text-lg">Reflective AI Journal</h3>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                Express daily diaries. Enable automatic server-side AI evaluation to extract healing bullet summaries, sentiment variables, and prompts.
              </p>
            </div>

            {/* feature 3 */}
            <div className="bg-[#F5F2ED]/60 border border-[#E5E2D9] rounded-2xl p-6 shadow-2xs hover:bg-[#F5F2ED]/95 transition duration-250">
              <div className="w-10 h-10 rounded-full bg-white text-[#5F7C5D] border border-[#E5E2D9] flex items-center justify-center mb-4">
                <Brain className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-semibold text-[#2D3A2C] text-lg">Brain Training Suite</h3>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                Strengthen concentration and working memory with interactive mental fitness games. Refresh your focus loops seamlessly.
              </p>
            </div>
          </div>
        </section>

        {/* CLINICAL BENEFITS SECTION */}
        <section className="bg-[#F5F2ED] border border-[#E5E2D9] rounded-2xl p-8 md:p-12 text-[#2D3A2C] grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <span className="text-[10px] text-[#5F7C5D] font-bold uppercase tracking-widest bg-white border border-[#E5E2D9] px-3.5 py-1 rounded-full">Methodology</span>
            <h2 className="text-3xl font-serif text-[#2D3A2C] tracking-tight">Why MindBloom is your Daily Anchor</h2>
            
            <div className="space-y-5">
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-[#5F7C5D] text-white flex items-center justify-center shrink-0 text-xs">✓</div>
                <div>
                  <h4 className="font-medium text-[#2D3A2C] text-sm">Emotion Literacy</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Tracking daily emotions builds internal clarity and helps identify ambient stress triggers.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-[#5F7C5D] text-white flex items-center justify-center shrink-0 text-xs">✓</div>
                <div>
                  <h4 className="font-medium text-[#2D3A2C] text-sm">Gentle Stress Alleviation</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Interactive focus intervals alongside Bloom assistant dissolve psychological weights gracefully.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-[#5F7C5D] text-white flex items-center justify-center shrink-0 text-xs">✓</div>
                <div>
                  <h4 className="font-medium text-[#2D3A2C] text-sm">100% Free & Secure</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Your entries and data analytics are safely retained locally and processed inside secure servers.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-[#E5E2D9] p-6 space-y-4">
            <h4 className="text-base font-serif font-semibold text-[#2D3A2C] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#5F7C5D]" /> Ethical Foundations
            </h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              MindBloom operates in harmony with evidence-informed mental health concepts. We utilize supportive journaling loops, cognitive-spatial memory workouts, and emergency service anchors to prioritize safety and serene personal progress.
            </p>
            <div className="text-[10px] text-gray-450 italic pt-2 border-t border-[#E5E2D9]">
              Disclaimer: This platform delivers daily well-being guidance and is not a replacement for licensed clinical therapeutic intervention.
            </div>
          </div>
        </section>

        {/* TESTIMONIALS SLIDER SECTION */}
        <section className="bg-[#F5F2ED]/40 rounded-2xl p-8 border border-[#E5E2D9] space-y-6 text-center max-w-4xl mx-auto">
          <div className="flex justify-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 text-[#5F7C5D] fill-[#5F7C5D]" />
            ))}
          </div>
          
          <p className="text-base md:text-lg font-serif italic text-[#2D3A2C] max-w-2xl mx-auto leading-relaxed">
            "{testimonials[activeTestimonial].quote}"
          </p>
          
          <div>
            <h5 className="font-serif font-medium text-[#2D3A2C]">{testimonials[activeTestimonial].author}</h5>
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">{testimonials[activeTestimonial].role}</span>
          </div>

          <div className="flex justify-center gap-2 pt-2">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveTestimonial(i)}
                className={`w-2 h-2 rounded-full transition-colors cursor-pointer ${activeTestimonial === i ? 'bg-[#5F7C5D]' : 'bg-[#E5E2D9]'}`}
              />
            ))}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="border-t border-[#E5E2D9] pt-8 pb-4 text-center space-y-4">
          <div className="flex justify-center gap-6 text-xs text-gray-500 font-medium font-serif italic">
            <a href="#privacy" className="hover:text-[#5F7C5D]">Privacy Policy</a>
            <a href="#terms" className="hover:text-[#5F7C5D]">Terms of Service</a>
            <a href="#contact" className="hover:text-[#5F7C5D]">Sanctuary Support</a>
          </div>
          <p className="text-[11px] text-gray-450">
            © 2026 MindBloom Inc. Cultivated in harmony with cognitive-behavioral wellness.
          </p>
        </footer>

      </div>
    </div>
  );
}
