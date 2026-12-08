import { useState, useEffect, useMemo } from 'react';
import { Sliders, RotateCcw, Play, Pause, ClipboardCheck, Copy, AlertTriangle, Shield } from 'lucide-react';

interface RiskMigrationSimulatorProps {
  darkMode?: boolean;
  showFounderWorksheet?: boolean;
}

type SimulatorTab = 'MIGRATION' | 'WORKSHEET' | 'FOUNDER';

interface ScenarioPreset {
  id: string;
  label: string;
  context: string;
  initialTechRisk: number; // 0..100 conceptual scale
  techDecayRate: number;
  initialCommExposure: number; // 0..100 conceptual scale
  commSlope: number;
  decisionExpiryMonth: number;
  defaultDeferralMonths: number;
  defaultPosGain: number; // percentage points
  defaultCommErosion: number; // percentage points
  defaultEvidenceCost: number; // $M
  defaultOptionFee: number; // $M
}

const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'cmc-validation',
    label: 'CMC / Stability Delay',
    context: 'Manufacturing readiness & stability batches awaited while competitors advance.',
    initialTechRisk: 78,
    techDecayRate: 0.14,
    initialCommExposure: 18,
    commSlope: 1.55,
    decisionExpiryMonth: 9,
    defaultDeferralMonths: 12,
    defaultPosGain: 14,
    defaultCommErosion: 22,
    defaultEvidenceCost: 8,
    defaultOptionFee: 5,
  },
  {
    id: 'competitive-race',
    label: 'Crowded Launch Race',
    context: 'First-to-market advantage compresses rapidly once follow-on entrants file.',
    initialTechRisk: 66,
    techDecayRate: 0.11,
    initialCommExposure: 26,
    commSlope: 1.85,
    decisionExpiryMonth: 6,
    defaultDeferralMonths: 9,
    defaultPosGain: 10,
    defaultCommErosion: 28,
    defaultEvidenceCost: 6,
    defaultOptionFee: 7,
  },
  {
    id: 'tender-window',
    label: 'Reimbursement Window',
    context: 'Public tender or formulary listing window narrows after fixed review cycle.',
    initialTechRisk: 72,
    techDecayRate: 0.13,
    initialCommExposure: 22,
    commSlope: 1.68,
    decisionExpiryMonth: 8,
    defaultDeferralMonths: 10,
    defaultPosGain: 12,
    defaultCommErosion: 24,
    defaultEvidenceCost: 5,
    defaultOptionFee: 4,
  },
  {
    id: 'staged-option',
    label: 'Partner Leverage Shift',
    context: 'Originator negotiating leverage rises once Phase II/bioequivalence confirms.',
    initialTechRisk: 82,
    techDecayRate: 0.15,
    initialCommExposure: 20,
    commSlope: 1.72,
    decisionExpiryMonth: 7,
    defaultDeferralMonths: 12,
    defaultPosGain: 16,
    defaultCommErosion: 25,
    defaultEvidenceCost: 9,
    defaultOptionFee: 6,
  },
];

const FOUNDER_PROMPTS = [
  'One real/anonymized situation where this pattern appeared:',
  'What companies usually got wrong:',
  'What internal/external stakeholders cared about:',
  'How value was created, delayed, or destroyed:',
  'What decision should change next time:',
];

export default function RiskMigrationSimulator({
  darkMode = false,
  showFounderWorksheet = false,
}: RiskMigrationSimulatorProps) {
  const [activeTab, setActiveTab] = useState<SimulatorTab>('MIGRATION');
  const [presetId, setPresetId] = useState<string>(SCENARIO_PRESETS[0].id);
  const [deferralMonths, setDeferralMonths] = useState<number>(SCENARIO_PRESETS[0].defaultDeferralMonths);
  const [stagedOptionEnabled, setStagedOptionEnabled] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Worksheet illustrative parameters
  const [baseOpportunityValue, setBaseOpportunityValue] = useState<number>(240);
  const [basePosPercent, setBasePosPercent] = useState<number>(58);
  const [posGainPercent, setPosGainPercent] = useState<number>(SCENARIO_PRESETS[0].defaultPosGain);
  const [commErosionPercent, setCommErosionPercent] = useState<number>(SCENARIO_PRESETS[0].defaultCommErosion);
  const [evidenceCost, setEvidenceCost] = useState<number>(SCENARIO_PRESETS[0].defaultEvidenceCost);
  const [optionFee, setOptionFee] = useState<number>(SCENARIO_PRESETS[0].defaultOptionFee);

  // Founder review inputs (session-only)
  const [founderNotes, setFounderNotes] = useState<string[]>(() => FOUNDER_PROMPTS.map(() => ''));
  const [notesCopied, setNotesCopied] = useState<boolean>(false);

  const activePreset = useMemo(
    () => SCENARIO_PRESETS.find((p) => p.id === presetId) || SCENARIO_PRESETS[0],
    [presetId]
  );

  // Select a preset and sync illustrative defaults
  const handleSelectPreset = (preset: ScenarioPreset) => {
    setIsPlaying(false);
    setPresetId(preset.id);
    setDeferralMonths(preset.defaultDeferralMonths);
    setPosGainPercent(preset.defaultPosGain);
    setCommErosionPercent(preset.defaultCommErosion);
    setEvidenceCost(preset.defaultEvidenceCost);
    setOptionFee(preset.defaultOptionFee);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setPresetId(SCENARIO_PRESETS[0].id);
    setDeferralMonths(SCENARIO_PRESETS[0].defaultDeferralMonths);
    setStagedOptionEnabled(false);
    setBaseOpportunityValue(240);
    setBasePosPercent(58);
    setPosGainPercent(SCENARIO_PRESETS[0].defaultPosGain);
    setCommErosionPercent(SCENARIO_PRESETS[0].defaultCommErosion);
    setEvidenceCost(SCENARIO_PRESETS[0].defaultEvidenceCost);
    setOptionFee(SCENARIO_PRESETS[0].defaultOptionFee);
  };

  // Optional gentle sweep animation for timeline exploration
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setDeferralMonths((prev) => {
        if (prev >= 18) {
          setIsPlaying(false);
          return 18;
        }
        return prev + 1;
      });
    }, 380);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  // Conceptual exposure helpers (bounded strictly 5..95 for clear SVG coordinates)
  const calcTechRisk = (months: number, preset: ScenarioPreset) => {
    const val = preset.initialTechRisk * Math.exp(-preset.techDecayRate * months) + 10;
    return Math.max(8, Math.min(92, Math.round(val)));
  };

  const calcCommExposure = (months: number, preset: ScenarioPreset, staged: boolean) => {
    const base = preset.initialCommExposure + Math.pow(months, preset.commSlope) * 1.05;
    const adjusted = staged ? preset.initialCommExposure + (base - preset.initialCommExposure) * 0.56 : base;
    return Math.max(10, Math.min(94, Math.round(adjusted)));
  };

  const currentTechRisk = calcTechRisk(deferralMonths, activePreset);
  const currentCommExposure = calcCommExposure(deferralMonths, activePreset, stagedOptionEnabled);
  const unhedgedCommExposure = calcCommExposure(deferralMonths, activePreset, false);
  const pastExpiry = deferralMonths > activePreset.decisionExpiryMonth;
  const nearExpiry = deferralMonths >= activePreset.decisionExpiryMonth - 1 && deferralMonths <= activePreset.decisionExpiryMonth;

  // Map conceptual values into SVG chart coordinates:
  // Chart frame: x in [72, 620] for months 0..18, y in [42, 246] for 95..5
  const chartX = (m: number) => 72 + (m / 18) * (620 - 72);
  const chartY = (score: number) => 246 - ((score - 5) / 90) * (246 - 42);

  const techPath = useMemo(() => {
    const pts: string[] = [];
    for (let m = 0; m <= 18; m += 1) {
      const cmd = m === 0 ? 'M' : 'L';
      pts.push(`${cmd} ${chartX(m).toFixed(1)} ${chartY(calcTechRisk(m, activePreset)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [activePreset]);

  const commPath = useMemo(() => {
    const pts: string[] = [];
    for (let m = 0; m <= 18; m += 1) {
      const cmd = m === 0 ? 'M' : 'L';
      pts.push(`${cmd} ${chartX(m).toFixed(1)} ${chartY(calcCommExposure(m, activePreset, false)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [activePreset]);

  const stagedCommPath = useMemo(() => {
    const pts: string[] = [];
    for (let m = 0; m <= 18; m += 1) {
      const cmd = m === 0 ? 'M' : 'L';
      pts.push(`${cmd} ${chartX(m).toFixed(1)} ${chartY(calcCommExposure(m, activePreset, true)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [activePreset]);

  const markerX = chartX(deferralMonths);
  const expiryX = chartX(activePreset.decisionExpiryMonth);
  const techMarkerY = chartY(currentTechRisk);
  const commMarkerY = chartY(currentCommExposure);

  // Three-Scenario Decision Worksheet calculations (illustrative)
  const worksheet = useMemo(() => {
    const basePos = basePosPercent / 100;
    const deferredPos = Math.min(0.95, (basePosPercent + posGainPercent) / 100);
    const timeDiscountFactor = Math.pow(0.991, deferralMonths); // ~10% annualized discount proxy
    const commRetentionFactor = Math.max(0.35, 1 - commErosionPercent / 100);

    // Scenario A: Proceed Now
    const proceedGross = baseOpportunityValue * basePos;
    const proceedNet = Math.round(proceedGross);

    // Scenario B: Defer for Additional Evidence (Unhedged)
    const deferAdjustedGross = baseOpportunityValue * deferredPos * timeDiscountFactor * commRetentionFactor;
    const deferOpportunityLoss = Math.round(baseOpportunityValue * deferredPos - deferAdjustedGross);
    const deferNet = Math.round(deferAdjustedGross - evidenceCost);

    // Scenario C: Staged Option / Conditional Commitment vs Decline
    // Staged option preserves ~68% of commercial window erosion while allowing evidence confirmation
    const optionRetentionFactor = Math.max(0.55, 1 - (commErosionPercent * 0.32) / 100);
    const stagedAdjustedGross = baseOpportunityValue * deferredPos * Math.pow(0.994, deferralMonths) * optionRetentionFactor;
    const stagedNet = Math.round(stagedAdjustedGross - evidenceCost - optionFee);

    let recommendedAction: 'PROCEED NOW' | 'STAGED OPTION' | 'DEFER FOR EVIDENCE' | 'DECLINE / RE-PRICE' = 'PROCEED NOW';
    let rationale = 'Immediate execution preserves launch timing and commercial exclusivity ahead of competitors.';

    const bestNet = Math.max(proceedNet, deferNet, stagedNet);
    if (bestNet < 75) {
      recommendedAction = 'DECLINE / RE-PRICE';
      rationale = 'At these inputs, neither immediate commitment nor deferral justifies capital exposure without renegotiated economics.';
    } else if (stagedNet >= proceedNet && stagedNet >= deferNet) {
      recommendedAction = 'STAGED OPTION';
      rationale = 'An option or milestone-linked commitment preserves commercial window access at lower cost than full delay.';
    } else if (deferNet > proceedNet) {
      recommendedAction = 'DEFER FOR EVIDENCE';
      rationale = 'Technical PoS improvement materially outweighs both the direct cost of studies and commercial window decay.';
    }

    return {
      proceedNet,
      deferNet,
      deferOpportunityLoss,
      stagedNet,
      recommendedAction,
      rationale,
    };
  }, [baseOpportunityValue, basePosPercent, posGainPercent, commErosionPercent, deferralMonths, evidenceCost, optionFee]);

  const handleCopyFounderNotes = () => {
    const payload = FOUNDER_PROMPTS.map((q, i) => `${q}\n${founderNotes[i]?.trim() || '[Pending]'}`).join('\n\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload);
    } else {
      const area = document.createElement('textarea');
      area.value = payload;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setNotesCopied(true);
    setTimeout(() => setNotesCopied(false), 2200);
  };

  const borderFrame = darkMode ? 'border-white/15 bg-[#091829]' : 'border-[#D8CBB0] bg-[#FAF9F5]';
  const cardSurface = darkMode ? 'border-white/10 bg-[#0D1E33]' : 'border-slate-200 bg-white';
  const mutedText = darkMode ? 'text-slate-300' : 'text-slate-600';
  const primaryText = darkMode ? 'text-white' : 'text-[#061426]';
  const tealText = darkMode ? 'text-[#79C5BD]' : 'text-[#0F766E]';
  const tealStroke = darkMode ? '#79C5BD' : '#0F766E';
  const goldText = 'text-[#C5A059]';
  const goldStroke = '#C5A059';

  return (
    <section
      id="risk-migration-simulator"
      className={`my-10 border ${borderFrame} p-5 sm:p-7 rounded-none text-left`}
      aria-label="Interactive Risk Migration Simulation & Decision Worksheet"
    >
      {/* Top Instrument Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b ${
        darkMode ? 'border-white/10' : 'border-slate-200'
      }`}>
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] tracking-[0.14em] uppercase text-[#C5A059] font-bold">
            <Sliders size={13} />
            <span>INTERACTIVE DECISION MECHANISM</span>
            <span>·</span>
            <span>CONCEPTUAL SIMULATION</span>
          </div>
          <h3 className={`font-serif text-xl sm:text-2xl font-bold mt-1.5 ${primaryText}`}>
            Risk Migration &amp; Timing Explorer
          </h3>
          <p className={`font-sans text-xs sm:text-sm mt-1 ${mutedText}`}>
            Test how deferral duration shifts exposure from technical uncertainty toward commercial window loss.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 border text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors ${
            darkMode
              ? 'border-white/15 text-white/80 hover:border-[#C5A059] hover:text-[#C5A059]'
              : 'border-slate-300 text-[#061426] hover:border-[#061426] bg-white'
          }`}
        >
          <RotateCcw size={12} />
          Reset
        </button>
      </div>

      {/* Mode Navigation Tabs */}
      <div className={`flex flex-wrap border-b ${darkMode ? 'border-white/10' : 'border-slate-200'}`}>
        <button
          type="button"
          onClick={() => setActiveTab('MIGRATION')}
          className={`px-4 py-3 text-xs font-mono uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
            activeTab === 'MIGRATION'
              ? `border-[#C5A059] font-bold ${darkMode ? 'text-[#C5A059] bg-white/[0.03]' : 'text-[#061426] bg-white'}`
              : `border-transparent ${mutedText} hover:text-[#C5A059]`
          }`}
        >
          01 · Risk Migration Curve
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('WORKSHEET')}
          className={`px-4 py-3 text-xs font-mono uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
            activeTab === 'WORKSHEET'
              ? `border-[#C5A059] font-bold ${darkMode ? 'text-[#C5A059] bg-white/[0.03]' : 'text-[#061426] bg-white'}`
              : `border-transparent ${mutedText} hover:text-[#C5A059]`
          }`}
        >
          02 · Proceed / Defer / Decline Worksheet
        </button>
        {showFounderWorksheet && (
          <button
            type="button"
            onClick={() => setActiveTab('FOUNDER')}
            className={`px-4 py-3 text-xs font-mono uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
              activeTab === 'FOUNDER'
                ? `border-[#C5A059] font-bold ${darkMode ? 'text-[#C5A059] bg-white/[0.03]' : 'text-[#061426] bg-white'}`
                : `border-transparent ${mutedText} hover:text-[#C5A059]`
            }`}
          >
            03 · Founder Review Notes (5)
          </button>
        )}
      </div>

      {/* TAB 1: RISK MIGRATION CURVE & HORIZON SIMULATOR */}
      {activeTab === 'MIGRATION' && (
        <div className="pt-6 space-y-6">
          {/* Scenario Presets Row */}
          <div className="space-y-2">
            <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#C5A059] font-semibold">
              SELECT BD DILIGENCE SCENARIO
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {SCENARIO_PRESETS.map((preset) => {
                const selected = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-3 border text-left transition-all cursor-pointer ${
                      selected
                        ? darkMode
                          ? 'border-[#C5A059] bg-[#C5A059]/10 text-white'
                          : 'border-[#061426] bg-[#061426] text-white'
                        : darkMode
                          ? 'border-white/10 bg-[#0D1E33] text-white/80 hover:border-[#C5A059]/50'
                          : 'border-slate-200 bg-white text-[#061426] hover:border-slate-400'
                    }`}
                  >
                    <div className="font-sans text-xs font-bold leading-snug">{preset.label}</div>
                    <div className={`font-mono text-[10px] mt-1 tabular-nums ${
                      selected ? 'text-[#C5A059]' : mutedText
                    }`}>
                      Expiry: ~{preset.decisionExpiryMonth} mo
                    </div>
                  </button>
                );
              })}
            </div>
            <p className={`text-xs font-sans ${mutedText}`}>{activePreset.context}</p>
          </div>

          {/* Interactive SVG Conceptual Stage */}
          <div className={`border p-4 sm:p-5 ${cardSurface}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-dashed border-slate-300/40">
              <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#C5A059] font-bold">
                CONCEPTUAL MODEL — NOT EMPIRICAL DATA
              </span>
              <span className={`font-mono text-[10px] ${mutedText}`}>
                INTERSECTION DOES NOT DETERMINE OPTIMAL TIMING
              </span>
            </div>

            <div className="mt-4 w-full overflow-hidden">
              <svg
                viewBox="0 0 660 288"
                className="w-full h-auto block select-none"
                role="img"
                aria-label="Interactive conceptual curve of technical uncertainty vs commercial exposure over time"
              >
                {/* Horizontal conceptual gridlines */}
                {[75, 132, 189].map((y) => (
                  <line
                    key={y}
                    x1="72"
                    y1={y}
                    x2="620"
                    y2={y}
                    stroke={darkMode ? '#1E3553' : '#E2E8F0'}
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                ))}

                {/* Decision Expiry Boundary Vertical */}
                <line
                  x1={expiryX}
                  y1="38"
                  x2={expiryX}
                  y2="246"
                  stroke={darkMode ? 'rgba(197, 160, 89, 0.55)' : 'rgba(154, 116, 38, 0.55)'}
                  strokeDasharray="5 4"
                  strokeWidth="1.4"
                />
                <text
                  x={expiryX}
                  y="28"
                  textAnchor="middle"
                  fill={goldStroke}
                  fontSize="9.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  DECISION EXPIRY ({activePreset.decisionExpiryMonth} MO)
                </text>

                {/* Axes */}
                <path
                  d="M 72 38 V 246 H 624"
                  fill="none"
                  stroke={darkMode ? '#64748B' : '#94A3B8'}
                  strokeWidth="1.5"
                />
                <text
                  x="-142"
                  y="24"
                  transform="rotate(-90)"
                  textAnchor="middle"
                  fill={darkMode ? '#94A3B8' : '#64748B'}
                  fontSize="11"
                  fontFamily="system-ui, sans-serif"
                >
                  Relative exposure (conceptual)
                </text>

                {/* Unhedged Commercial Exposure Curve (faded when staged option is active) */}
                <path
                  d={commPath}
                  fill="none"
                  stroke={goldStroke}
                  strokeOpacity={stagedOptionEnabled ? 0.35 : 0.95}
                  strokeDasharray={stagedOptionEnabled ? '5 4' : undefined}
                  strokeWidth={stagedOptionEnabled ? 2.2 : 3.4}
                  strokeLinecap="round"
                />

                {/* Optional Staged Commitment Corridor Curve */}
                {stagedOptionEnabled && (
                  <path
                    d={stagedCommPath}
                    fill="none"
                    stroke={goldStroke}
                    strokeWidth="3.4"
                    strokeLinecap="round"
                  />
                )}

                {/* Technical / Regulatory Uncertainty Curve */}
                <path
                  d={techPath}
                  fill="none"
                  stroke={tealStroke}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />

                {/* Active Slider Scrubber Line */}
                <line
                  x1={markerX}
                  y1="40"
                  x2={markerX}
                  y2="246"
                  stroke={darkMode ? '#FFFFFF' : '#061426'}
                  strokeWidth="1.5"
                  strokeOpacity="0.7"
                />

                {/* Curve Markers at Current Deferral Month */}
                <circle
                  cx={markerX}
                  cy={techMarkerY}
                  r="5.5"
                  fill={tealStroke}
                  stroke={darkMode ? '#061426' : '#FFFFFF'}
                  strokeWidth="2"
                />
                <circle
                  cx={markerX}
                  cy={commMarkerY}
                  r="5.5"
                  fill={goldStroke}
                  stroke={darkMode ? '#061426' : '#FFFFFF'}
                  strokeWidth="2"
                />

                {/* Dynamic Hover Tags next to Scrub Line */}
                <text
                  x={markerX > 460 ? markerX - 10 : markerX + 10}
                  y={Math.max(54, techMarkerY - 8)}
                  textAnchor={markerX > 460 ? 'end' : 'start'}
                  fill={tealStroke}
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  Tech risk ~{currentTechRisk}
                </text>
                <text
                  x={markerX > 460 ? markerX - 10 : markerX + 10}
                  y={Math.min(238, commMarkerY + 14)}
                  textAnchor={markerX > 460 ? 'end' : 'start'}
                  fill={goldStroke}
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  Comm exposure ~{currentCommExposure}
                </text>

                {/* X-Axis Tick Marks */}
                {[0, 3, 6, 9, 12, 15, 18].map((m) => (
                  <g key={m} transform={`translate(${chartX(m)}, 246)`}>
                    <line y2="5" stroke={darkMode ? '#64748B' : '#94A3B8'} strokeWidth="1" />
                    <text
                      y="19"
                      textAnchor="middle"
                      fill={m === deferralMonths ? (darkMode ? '#FFFFFF' : '#061426') : (darkMode ? '#94A3B8' : '#64748B')}
                      fontWeight={m === deferralMonths ? '700' : '400'}
                      fontSize="10.5"
                      fontFamily="monospace"
                    >
                      {m}m
                    </text>
                  </g>
                ))}
                <text
                  x="346"
                  y="280"
                  textAnchor="middle"
                  fill={darkMode ? '#94A3B8' : '#64748B'}
                  fontSize="11"
                  fontFamily="system-ui, sans-serif"
                >
                  Deferral horizon / additional diligence duration (months)
                </text>
              </svg>
            </div>

            {/* Interactive Controls Bar */}
            <div className={`mt-4 pt-4 border-t grid grid-cols-1 lg:grid-cols-12 gap-4 items-center ${
              darkMode ? 'border-white/10' : 'border-slate-200'
            }`}>
              <div className="lg:col-span-7 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <label htmlFor="deferral-slider" className={`font-bold uppercase tracking-wider ${primaryText}`}>
                    Deferral Horizon: <span className="text-[#C5A059] tabular-nums">{deferralMonths} months</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isPlaying && deferralMonths >= 18) setDeferralMonths(0);
                      setIsPlaying((prev) => !prev);
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 border text-[11px] font-mono uppercase tracking-wider cursor-pointer ${
                      darkMode
                        ? 'border-white/15 text-white hover:border-[#C5A059]'
                        : 'border-slate-300 text-[#061426] hover:border-[#061426]'
                    }`}
                  >
                    {isPlaying ? <Pause size={11} /> : <Play size={11} />}
                    {isPlaying ? 'Pause' : 'Play Shift'}
                  </button>
                </div>
                <input
                  id="deferral-slider"
                  type="range"
                  min={0}
                  max={18}
                  step={1}
                  value={deferralMonths}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setDeferralMonths(Number(e.target.value));
                  }}
                  className="w-full accent-[#C5A059] cursor-pointer"
                />
              </div>

              <div className="lg:col-span-5 flex items-center justify-between lg:justify-end gap-3">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={stagedOptionEnabled}
                    onChange={(e) => setStagedOptionEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#C5A059] cursor-pointer"
                  />
                  <span className={`text-xs font-sans font-semibold ${primaryText}`}>
                    Test Staged Option / Conditional Bridge
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* 3-Metric Conceptual Readout Grid (tabular-nums) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className={`border p-4 ${cardSurface}`}>
              <div className={`font-mono text-[10px] tracking-[0.12em] uppercase font-bold ${tealText}`}>
                TECHNICAL / REG DOUBT
              </div>
              <div className={`font-serif text-2xl font-bold mt-1 tabular-nums ${primaryText}`}>
                {currentTechRisk}
                <span className={`text-xs font-mono font-normal ml-1.5 ${mutedText}`}>/ 100 idx</span>
              </div>
              <p className={`text-xs mt-1 ${mutedText}`}>
                {deferralMonths === 0
                  ? 'Baseline uncertainty at initial triage'
                  : `${Math.max(0, calcTechRisk(0, activePreset) - currentTechRisk)} pts lower than day zero`}
              </p>
            </div>

            <div className={`border p-4 ${cardSurface}`}>
              <div className={`font-mono text-[10px] tracking-[0.12em] uppercase font-bold ${goldText}`}>
                COMMERCIAL EXPOSURE
              </div>
              <div className={`font-serif text-2xl font-bold mt-1 tabular-nums ${primaryText}`}>
                {currentCommExposure}
                <span className={`text-xs font-mono font-normal ml-1.5 ${mutedText}`}>/ 100 idx</span>
              </div>
              <p className={`text-xs mt-1 ${mutedText}`}>
                {stagedOptionEnabled && unhedgedCommExposure > currentCommExposure
                  ? `Staged bridge offsets ~${unhedgedCommExposure - currentCommExposure} pts vs. full delay`
                  : `+${Math.max(0, currentCommExposure - calcCommExposure(0, activePreset, false))} pts accrued during wait`}
              </p>
            </div>

            <div className={`border p-4 ${cardSurface}`}>
              <div className={`font-mono text-[10px] tracking-[0.12em] uppercase font-bold ${
                pastExpiry ? 'text-amber-500' : nearExpiry ? goldText : mutedText
              }`}>
                DECISION EXPIRY WINDOW
              </div>
              <div className={`font-serif text-lg font-bold mt-1.5 flex items-center gap-1.5 ${primaryText}`}>
                {pastExpiry ? (
                  <>
                    <AlertTriangle size={16} className="text-amber-500 shrink-0" />
                    <span>Past Expiry ({deferralMonths - activePreset.decisionExpiryMonth}m over)</span>
                  </>
                ) : nearExpiry ? (
                  <span>Approaching Expiry</span>
                ) : (
                  <span>Inside Original Window</span>
                )}
              </div>
              <p className={`text-xs mt-1 ${mutedText}`}>
                {pastExpiry
                  ? 'Original commercial case requires full refresh.'
                  : `${activePreset.decisionExpiryMonth - deferralMonths} mo remaining before assumptions expire.`}
              </p>
            </div>
          </div>

          <p className={`text-[11px] font-mono leading-relaxed ${mutedText}`}>
            Conceptual illustration only. Curves represent structural direction, not measured empirical data. Mandatory safety, quality, and regulatory requirements must never be bypassed for speed.
          </p>
        </div>
      )}

      {/* TAB 2: THREE-SCENARIO DECISION WORKSHEET (Section 4 Future IP) */}
      {activeTab === 'WORKSHEET' && (
        <div className="pt-6 space-y-6">
          <div className={`border p-4 sm:p-5 ${cardSurface}`}>
            <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#C5A059] font-bold mb-3">
              ILLUSTRATIVE ASSUMPTIONS (NON-EMPIRICAL SENSITIVITY WORKSHEET)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <div className="flex justify-between text-xs font-sans mb-1">
                  <span className={mutedText}>Baseline Peak Opportunity ($M)</span>
                  <span className={`font-mono font-bold tabular-nums ${primaryText}`}>${baseOpportunityValue}M</span>
                </div>
                <input
                  type="range"
                  min={80}
                  max={600}
                  step={20}
                  value={baseOpportunityValue}
                  onChange={(e) => setBaseOpportunityValue(Number(e.target.value))}
                  className="w-full accent-[#C5A059] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-sans mb-1">
                  <span className={mutedText}>Deferral Horizon (months)</span>
                  <span className={`font-mono font-bold tabular-nums ${primaryText}`}>{deferralMonths} mo</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={18}
                  step={1}
                  value={Math.max(3, deferralMonths)}
                  onChange={(e) => setDeferralMonths(Number(e.target.value))}
                  className="w-full accent-[#C5A059] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-sans mb-1">
                  <span className={mutedText}>Technical PoS Gain from Waiting</span>
                  <span className={`font-mono font-bold tabular-nums ${tealText}`}>+{posGainPercent}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={30}
                  step={1}
                  value={posGainPercent}
                  onChange={(e) => setPosGainPercent(Number(e.target.value))}
                  className="w-full accent-[#0F766E] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-sans mb-1">
                  <span className={mutedText}>Commercial Window / Share Erosion</span>
                  <span className="font-mono font-bold tabular-nums text-amber-500">-{commErosionPercent}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={45}
                  step={1}
                  value={commErosionPercent}
                  onChange={(e) => setCommErosionPercent(Number(e.target.value))}
                  className="w-full accent-[#C5A059] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-sans mb-1">
                  <span className={mutedText}>Direct Cost of Evidence ($M)</span>
                  <span className={`font-mono font-bold tabular-nums ${primaryText}`}>${evidenceCost}M</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={25}
                  step={1}
                  value={evidenceCost}
                  onChange={(e) => setEvidenceCost(Number(e.target.value))}
                  className="w-full accent-[#C5A059] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-sans mb-1">
                  <span className={mutedText}>Staged Option / Reservation Fee ($M)</span>
                  <span className={`font-mono font-bold tabular-nums ${primaryText}`}>${optionFee}M</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={1}
                  value={optionFee}
                  onChange={(e) => setOptionFee(Number(e.target.value))}
                  className="w-full accent-[#C5A059] cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* 3-Column IC Decision Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Option 1: Proceed Now */}
            <div className={`border p-5 ${cardSurface} ${
              worksheet.recommendedAction === 'PROCEED NOW' ? 'ring-1 ring-[#C5A059]' : ''
            }`}>
              <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#C5A059] font-bold">
                OPTION 01 · PROCEED NOW
              </div>
              <div className={`font-serif text-2xl font-bold mt-2 tabular-nums ${primaryText}`}>
                ${worksheet.proceedNet}M
              </div>
              <div className={`text-[11px] font-mono ${mutedText}`}>Illustrative risk-adjusted index</div>
              <ul className={`mt-4 space-y-1.5 text-xs ${mutedText}`}>
                <li>Base PoS accepted: <strong className={primaryText}>{basePosPercent}%</strong></li>
                <li>Delay opportunity cost: <strong className={primaryText}>$0M</strong></li>
                <li>Preserves launch speed &amp; exclusivity</li>
              </ul>
            </div>

            {/* Option 2: Defer for Evidence */}
            <div className={`border p-5 ${cardSurface} ${
              worksheet.recommendedAction === 'DEFER FOR EVIDENCE' ? 'ring-1 ring-[#C5A059]' : ''
            }`}>
              <div className={`font-mono text-[10px] tracking-[0.14em] uppercase font-bold ${tealText}`}>
                OPTION 02 · DEFER FOR EVIDENCE
              </div>
              <div className={`font-serif text-2xl font-bold mt-2 tabular-nums ${primaryText}`}>
                ${worksheet.deferNet}M
              </div>
              <div className={`text-[11px] font-mono ${mutedText}`}>After evidence cost &amp; delay decay</div>
              <ul className={`mt-4 space-y-1.5 text-xs ${mutedText}`}>
                <li>Deferred PoS: <strong className={primaryText}>{Math.min(95, basePosPercent + posGainPercent)}%</strong></li>
                <li>Direct evidence cost: <strong className={primaryText}>-${evidenceCost}M</strong></li>
                <li>Opportunity cost of delay: <strong className="text-amber-500">-${worksheet.deferOpportunityLoss}M</strong></li>
              </ul>
            </div>

            {/* Option 3: Staged Option vs Decline */}
            <div className={`border p-5 ${cardSurface} ${
              worksheet.recommendedAction === 'STAGED OPTION' || worksheet.recommendedAction === 'DECLINE / RE-PRICE'
                ? 'ring-1 ring-[#C5A059]'
                : ''
            }`}>
              <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#C5A059] font-bold">
                OPTION 03 · STAGED OPTION / DECLINE
              </div>
              <div className={`font-serif text-2xl font-bold mt-2 tabular-nums ${primaryText}`}>
                ${worksheet.stagedNet}M
              </div>
              <div className={`text-[11px] font-mono ${mutedText}`}>Conditional milestone or walk-away</div>
              <ul className={`mt-4 space-y-1.5 text-xs ${mutedText}`}>
                <li>Option + evidence fee: <strong className={primaryText}>-${evidenceCost + optionFee}M</strong></li>
                <li>Commercial window: <strong className={primaryText}>Partially hedged</strong></li>
                <li>If below hurdle: <strong className={primaryText}>Decline / Re-price</strong></li>
              </ul>
            </div>
          </div>

          {/* Committee Synthesis Box */}
          <div className={`border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            darkMode ? 'border-[#C5A059]/40 bg-[#C5A059]/10' : 'border-[#D8CBB0] bg-white'
          }`}>
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] uppercase text-[#C5A059] font-bold">
                <Shield size={13} />
                <span>INDICATIVE STRUCTURAL OUTPUT · {worksheet.recommendedAction}</span>
              </div>
              <p className={`text-xs sm:text-sm mt-1 ${primaryText}`}>{worksheet.rationale}</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FOUNDER INPUT CAPTURE SHEET (Draft Only) */}
      {activeTab === 'FOUNDER' && showFounderWorksheet && (
        <div className="pt-6 space-y-4">
          <p className={`text-xs sm:text-sm leading-relaxed ${mutedText}`}>
            Add five anonymized, non-confidential BD observations corresponding to the <strong className={primaryText}>[FOUNDER INPUT]</strong> slots inside this draft. Inputs stay local to this browser session until copied.
          </p>

          <div className="space-y-4">
            {FOUNDER_PROMPTS.map((promptLabel, idx) => (
              <div key={promptLabel}>
                <label
                  htmlFor={`founder-input-${idx}`}
                  className={`block text-xs font-sans font-semibold mb-1.5 ${primaryText}`}
                >
                  {idx + 1}. {promptLabel}
                </label>
                <textarea
                  id={`founder-input-${idx}`}
                  value={founderNotes[idx]}
                  onChange={(e) => {
                    const next = [...founderNotes];
                    next[idx] = e.target.value;
                    setFounderNotes(next);
                  }}
                  rows={2}
                  placeholder="[Pending founder input — add anonymized situation or decision change]"
                  className={`w-full p-2.5 text-xs sm:text-sm border font-sans rounded-none focus:outline-none focus:border-[#C5A059] ${
                    darkMode
                      ? 'bg-[#061426] border-white/15 text-white placeholder:text-slate-500'
                      : 'bg-white border-slate-300 text-[#061426] placeholder:text-slate-400'
                  }`}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleCopyFounderNotes}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#061426] text-white hover:bg-[#C5A059] hover:text-[#061426] font-mono text-xs uppercase tracking-wider font-bold cursor-pointer transition-colors"
            >
              {notesCopied ? <ClipboardCheck size={14} /> : <Copy size={14} />}
              {notesCopied ? 'Founder Inputs Copied' : 'Copy Founder Inputs'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
