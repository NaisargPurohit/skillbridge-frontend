import React, { useState, useRef } from 'react';
import { ScrollSequence } from '../components/story/ScrollSequence.jsx';
import { LoopVideo } from '../components/story/LoopVideo.jsx';
import { SceneMedia } from '../components/story/SceneMedia.jsx';
import { useSceneMedia } from '../lib/assets/useSceneMedia.js';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Sliders, Video, Film, Eye, Sparkles } from 'lucide-react';

export function MediaDevPage() {
  const [sliderProgress, setSliderProgress] = useState(0);
  const [selectedScene, setSelectedScene] = useState('s0');
  const [activeTab, setActiveTab] = useState('sequence');
  const sequenceRef = useRef(null);
  const sceneMediaRef = useRef(null);

  const media = useSceneMedia(selectedScene);

  const handleSliderChange = (e) => {
    const val = parseFloat(e.target.value);
    setSliderProgress(val);
    if (sequenceRef.current) {
      sequenceRef.current.setProgress(val);
    }
    if (sceneMediaRef.current) {
      sceneMediaRef.current.setProgress(val);
    }
  };

  const jumpTo = (progressVal) => {
    setSliderProgress(progressVal);
    if (sequenceRef.current) {
      sequenceRef.current.setProgress(progressVal);
    }
    if (sceneMediaRef.current) {
      sceneMediaRef.current.setProgress(progressVal);
    }
  };

  return (
    <div className="min-h-screen bg-surface-page text-surface-heading py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <header className="border-b border-ink/10 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-brand-text font-semibold">
                  Developer Showcase
                </span>
                <Badge variant="outline">Prompt F4</Badge>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-surface-heading mt-1">
                Asset Manifest & Media Engine
              </h1>
              <p className="text-muted text-sm mt-1 max-w-2xl">
                Demonstrates procedural canvas sequences, LRU cache memory bounding,
                cover-fit with focal points, off-screen video pausing, and robust placeholder fallbacks.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={activeTab === 'sequence' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveTab('sequence')}
              >
                <Film className="w-4 h-4 mr-1.5" />
                Canvas Sequence
              </Button>
              <Button
                variant={activeTab === 'loop' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveTab('loop')}
              >
                <Video className="w-4 h-4 mr-1.5" />
                Video Loop
              </Button>
              <Button
                variant={activeTab === 'unified' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveTab('unified')}
              >
                <Eye className="w-4 h-4 mr-1.5" />
                SceneMedia Container
              </Button>
            </div>
          </div>
        </header>

        {/* Tab 1: ScrollSequence Interactive Scrubbing */}
        {activeTab === 'sequence' && (
          <section className="space-y-6">
            <div className="bg-surface-card rounded-2xl p-6 shadow-sm border border-ink/5 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-surface-heading flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-brand-text" />
                    Interactive Frame Scrubbing
                  </h2>
                  <p className="text-xs text-muted mt-0.5">
                    Drag the slider to scrub the procedural gradient frame canvas in real-time.
                  </p>
                </div>

                {/* Scene Selector */}
                <div className="flex items-center gap-1.5 bg-surface-page p-1 rounded-lg border border-ink/10">
                  {['s0', 's1', 's3', 's4', 's5', 's7', 's9'].map((id) => (
                    <button
                      key={id}
                      onClick={() => {
                        setSelectedScene(id);
                        setSliderProgress(0);
                        if (sequenceRef.current) sequenceRef.current.setProgress(0);
                      }}
                      className={`px-2.5 py-1 text-xs font-mono rounded font-medium transition-colors ${
                        selectedScene === id
                          ? 'bg-teal text-white shadow-sm'
                          : 'text-surface-text hover:text-ink hover:bg-white'
                      }`}
                    >
                      {id.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Canvas Viewport */}
              <div className="relative w-full aspect-video sm:aspect-[21/9] rounded-xl overflow-hidden shadow-inner border border-ink/10 bg-ink">
                <ScrollSequence
                  ref={sequenceRef}
                  sceneId={selectedScene}
                  frameCount={60}
                  isPlaceholder={true}
                  focal={[0.5, 0.5]}
                  bg={['s1', 's3', 's5', 's7', 's9'].includes(selectedScene) ? '#FAF7F2' : '#0B1F1D'}
                  alt={`Scrub preview for scene ${selectedScene}`}
                />
              </div>

              {/* Scrub Controls */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-muted">Progress: {(sliderProgress * 100).toFixed(1)}%</span>
                  <span className="text-brand-text font-semibold">
                    Frame {Math.round(sliderProgress * 59) + 1} / 60
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.005"
                  value={sliderProgress}
                  onChange={handleSliderChange}
                  className="w-full accent-teal cursor-pointer h-2 bg-surface-page rounded-lg border border-ink/10"
                  aria-label="Frame scrub position"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <div className="flex items-center gap-1.5">
                    {[0, 0.25, 0.5, 0.75, 1].map((p) => (
                      <Button
                        key={p}
                        variant="outline"
                        size="sm"
                        onClick={() => jumpTo(p)}
                        className="font-mono text-xs"
                      >
                        {Math.round(p * 100)}%
                      </Button>
                    ))}
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (sequenceRef.current) sequenceRef.current.preload();
                    }}
                    className="text-xs font-mono"
                  >
                    <Sparkles className="w-3.5 h-3.5 mr-1 text-amber" />
                    Trigger preload()
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Tab 2: Loop Video */}
        {activeTab === 'loop' && (
          <section className="space-y-6">
            <div className="bg-surface-card rounded-2xl p-6 shadow-sm border border-ink/5 space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-surface-heading flex items-center gap-2">
                  <Video className="w-5 h-5 text-brand-text" />
                  Loop Video Component (Scene S2)
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Demonstrates ambient looping video container with off-screen pause via IntersectionObserver,
                  webm/mp4 source cascading, and poster fallback under reduced-motion.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Loop Video Card */}
                <div className="space-y-3">
                  <span className="text-xs font-mono text-muted uppercase">Scene S2 (SkillCoins Loop)</span>
                  <div className="w-full aspect-video rounded-xl overflow-hidden shadow-inner border border-ink/10 bg-ink">
                    <LoopVideo
                      sceneId="s2"
                      webm="/story/s2/loop.webm"
                      mp4="/story/s2/loop.mp4"
                      poster="/story/s2/poster.webp"
                      alt="100 SkillCoins rotating balance loop"
                      isPlaceholder={true}
                    />
                  </div>
                </div>

                {/* Features & Telemetry */}
                <div className="bg-surface-mutedBg rounded-xl p-5 border border-ink/5 space-y-4">
                  <h3 className="font-medium text-sm text-surface-heading">Playback Constraints & Guardrails</h3>
                  <ul className="text-xs text-muted space-y-2.5">
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal mt-1 shrink-0" />
                      <span><strong>Off-Screen Auto Pause:</strong> Pauses decoding and playback when outside the viewport to preserve CPU/battery.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal mt-1 shrink-0" />
                      <span><strong>Save-Data & Reduced Motion:</strong> Suppresses video tag completely, rendering only high-contrast poster gradients.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal mt-1 shrink-0" />
                      <span><strong>Cascading Codecs:</strong> Prioritises modern WebM VP9 with MP4 H.264 fallback.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal mt-1 shrink-0" />
                      <span><strong>Zero Unhandled Errors:</strong> Missing video files gracefully fallback to placeholder CSS gradient.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Tab 3: Unified SceneMedia Container */}
        {activeTab === 'unified' && (
          <section className="space-y-6">
            <div className="bg-surface-card rounded-2xl p-6 shadow-sm border border-ink/5 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-surface-heading flex items-center gap-2">
                    <Eye className="w-5 h-5 text-brand-text" />
                    Unified SceneMedia Component
                  </h2>
                  <p className="text-xs text-muted mt-0.5">
                    Automatically selects between ScrollSequence, LoopVideo, or static Poster based on manifest type and motion prefs.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-muted">Active Scene:</span>
                  <select
                    value={selectedScene}
                    onChange={(e) => setSelectedScene(e.target.value)}
                    className="text-xs font-mono bg-surface-page border border-ink/15 rounded-lg px-2.5 py-1.5 font-medium text-surface-heading focus:outline-none focus:ring-1 focus:ring-teal"
                  >
                    <option value="s0">S0: Bridge Hero (Sequence)</option>
                    <option value="s1">S1: The Gap (Sequence)</option>
                    <option value="s2">S2: 100 SkillCoins (Loop)</option>
                    <option value="s3">S3: Match Radar (Sequence)</option>
                    <option value="s4">S4: Scope Clarity Card (Sequence)</option>
                    <option value="s5">S5: Milestone Streak (Sequence)</option>
                    <option value="s6">S6: Double Review (Sequence)</option>
                    <option value="s7">S7: Impact Passport (Sequence)</option>
                  </select>
                </div>
              </div>

              {/* Unified Media Render */}
              <div className="w-full aspect-video sm:aspect-[21/9] rounded-xl overflow-hidden shadow-inner border border-ink/10 bg-ink">
                <SceneMedia
                  ref={sceneMediaRef}
                  sceneId={selectedScene}
                  progress={sliderProgress}
                />
              </div>

              {/* Resolved Metadata Footer */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-surface-mutedBg border border-ink/5 font-mono text-xs">
                <div>
                  <span className="text-muted block">Resolved Type</span>
                  <span className="font-semibold text-brand-text">{media.type}</span>
                </div>
                <div>
                  <span className="text-muted block">Frame Count</span>
                  <span className="font-semibold text-surface-heading">{media.frameCount}</span>
                </div>
                <div>
                  <span className="text-muted block">Placeholder Mode</span>
                  <span className="font-semibold text-amber">
                    {media.isPlaceholder ? 'Active' : 'Live'}
                  </span>
                </div>
                <div>
                  <span className="text-muted block">Focal Point</span>
                  <span className="font-semibold text-surface-heading">
                    [{media.focal.join(', ')}]
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default MediaDevPage;
