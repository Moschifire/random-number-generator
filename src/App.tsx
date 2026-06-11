import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Dices, 
  Trash2, 
  Copy, 
  Check, 
  RefreshCw, 
  Hash, 
  Sparkles, 
  SlidersHorizontal,
  ChevronRight,
  TrendingUp,
  Percent,
  History,
  Info
} from 'lucide-react';

export default function App() {
  // Configuration State
  const [min, setMin] = useState<number>(1);
  const [max, setMax] = useState<number>(100);
  const [isDecimal, setIsDecimal] = useState<boolean>(false);
  const [decimalPlaces, setDecimalPlaces] = useState<number>(2);
  const [noDuplicates, setNoDuplicates] = useState<boolean>(false);

  // Core App State
  const [currentNumber, setCurrentNumber] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [tempNumber, setTempNumber] = useState<string | number>('?');
  const [copied, setCopied] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Stats derived from history
  const historyCount = history.length;
  const historyMin = historyCount > 0 ? Math.min(...history) : 0;
  const historyMax = historyCount > 0 ? Math.max(...history) : 0;
  const historyAvg = historyCount > 0 
    ? parseFloat((history.reduce((a, b) => a + b, 0) / historyCount).toFixed(isDecimal ? decimalPlaces : 2))
    : 0;

  // Sound and Tactile Rolling Simulation Reference
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Reset function
  const clearSession = () => {
    setHistory([]);
    setCurrentNumber(null);
    setTempNumber('?');
    setError(null);
  };

  // Range Validation
  useEffect(() => {
    if (isNaN(min) || isNaN(max)) {
      setError('Please enter valid numeric boundaries.');
    } else if (min >= max) {
      setError('Minimum value must be strictly less than the maximum value.');
    } else if (noDuplicates && !isDecimal && (max - min + 1) <= history.length) {
      setError('All unique integers in this range have been generated. Clear history or disable unique mode.');
    } else {
      setError(null);
    }
  }, [min, max, noDuplicates, isDecimal, history.length]);

  // Generate Number Logic
  const handleGenerate = () => {
    if (error && (!noDuplicates || isDecimal || (max - min + 1) > history.length)) {
      return; 
    }
    
    // Additional validation check
    if (min >= max) {
      setError('Minimum value must be strictly less than the maximum value.');
      return;
    }

    setIsGenerating(true);
    setCopied(false);

    // Roll/Flicker simulation
    let counter = 0;
    const totalFlips = 12;
    const intervalTime = 40;

    const performRoll = () => {
      let tempVal: number;
      if (isDecimal) {
        tempVal = Math.random() * (max - min) + min;
        setTempNumber(tempVal.toFixed(decimalPlaces));
      } else {
        tempVal = Math.floor(Math.random() * (max - min + 1)) + min;
        setTempNumber(tempVal);
      }

      counter++;
      if (counter < totalFlips) {
        timerRef.current = setTimeout(performRoll, intervalTime);
      } else {
        finalizeNumber();
      }
    };

    performRoll();
  };

  const finalizeNumber = () => {
    let finalVal: number = 0;
    let attempts = 0;
    const maxAttempts = 1000;

    // Retry block for duplicate prevention
    while (attempts < maxAttempts) {
      if (isDecimal) {
        const raw = Math.random() * (max - min) + min;
        finalVal = parseFloat(raw.toFixed(decimalPlaces));
      } else {
        finalVal = Math.floor(Math.random() * (max - min + 1)) + min;
      }

      if (!noDuplicates || !history.includes(finalVal)) {
        break;
      }
      attempts++;
    }

    if (noDuplicates && attempts >= maxAttempts) {
      setError('Could not generate a unique number easily. Try broadening the range.');
      setIsGenerating(false);
      setTempNumber(currentNumber !== null ? currentNumber.toString() : '?');
      return;
    }

    setCurrentNumber(finalVal);
    setTempNumber(finalVal);
    setHistory(prev => [finalVal, ...prev]);
    setIsGenerating(false);
  };

  // Copy to Clipboard
  const handleCopy = () => {
    if (tempNumber === '?') return;
    navigator.clipboard.writeText(tempNumber.toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Clean elements on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans flex flex-col justify-between py-12 px-4 selection:bg-stone-900 selection:text-white">
      
      {/* Top Header / Branding */}
      <header className="max-w-4xl w-full mx-auto text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-white px-4 py-1.5 rounded-full border border-stone-200 shadow-xs mb-3">
          <Dices className="w-4 h-4 text-stone-600 animate-pulse" />
          <span className="text-xs font-mono font-medium tracking-tight text-stone-600">Pure Randomizer</span>
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
          Random Number Generator
        </h1>
        <p className="mt-2 text-stone-500 max-w-md mx-auto text-sm sm:text-base">
          An elegant, clean application to generate stochastic integers or decimal figures with precision settings.
        </p>
      </header>

      {/* Main Dashboard Panel */}
      <main className="max-w-4xl w-full mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start my-auto">
        
        {/* Left column: Setup & Settings (5 columns) */}
        <section id="config-panel" className="md:col-span-5 bg-white border border-stone-200 rounded-3xl p-6 shadow-xs flex flex-col gap-6">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-4">
            <SlidersHorizontal className="w-4 h-4 text-stone-500" />
            <h2 className="font-semibold text-stone-800 tracking-tight">Configuration Settings</h2>
          </div>

          <div className="flex flex-col gap-4">
            {/* Minimum Boundary */}
            <div>
              <label htmlFor="min-input" className="block text-xs font-mono font-medium text-stone-500 mb-1.5 uppercase tracking-wider">
                Minimum Value
              </label>
              <div className="relative">
                <input
                  id="min-input"
                  type="number"
                  value={min}
                  onChange={(e) => setMin(parseInt(e.target.value) || 0)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl py-2 px-3 text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400 focus:border-stone-400 font-medium"
                />
              </div>
            </div>

            {/* Maximum Boundary */}
            <div>
              <label htmlFor="max-input" className="block text-xs font-mono font-medium text-stone-500 mb-1.5 uppercase tracking-wider">
                Maximum Value
              </label>
              <input
                id="max-input"
                type="number"
                value={max}
                onChange={(e) => setMax(parseInt(e.target.value) || 0)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-2 px-3 text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400 focus:border-stone-400 font-medium"
              />
            </div>

            {/* Toggle Integer vs Decimal */}
            <div className="border-t border-stone-100 pt-4 mt-2">
              <label className="flex items-center justify-between cursor-pointer group">
                <div>
                  <span className="block text-sm font-medium text-stone-800">Decimal Support</span>
                  <span className="block text-xs text-stone-400">Generate fractions rather than integers</span>
                </div>
                <input
                  id="decimal-toggle"
                  type="checkbox"
                  checked={isDecimal}
                  onChange={(e) => setIsDecimal(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="relative w-11 h-6 bg-stone-200 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-stone-900"></div>
              </label>
            </div>

            {/* Decimal Houses input, only visible if Decimal Mode is True */}
            <AnimatePresence initial={false}>
              {isDecimal && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 mt-1 flex items-center justify-between">
                    <div>
                      <span className="block text-xs font-medium text-stone-700">Precision Count</span>
                      <span className="text-[10px] text-stone-400 font-mono">Decimal places (1-6)</span>
                    </div>
                    <input
                      id="precision-input"
                      type="number"
                      min={1}
                      max={6}
                      value={decimalPlaces}
                      onChange={(e) => setDecimalPlaces(Math.max(1, Math.min(6, parseInt(e.target.value) || 2)))}
                      className="w-16 bg-white border border-stone-200 rounded-lg py-1 px-1.5 text-center text-sm font-mono font-semibold focus:outline-none text-stone-850"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Unique Only Option (No Duplicates) */}
            <div className="border-t border-stone-100 pt-4">
              <label className="flex items-center justify-between cursor-pointer group">
                <div>
                  <span className="block text-sm font-medium text-stone-800">Prevent Duplicates</span>
                  <span className="block text-xs text-stone-400">Never generate same number twice</span>
                </div>
                <input
                  id="unique-toggle"
                  type="checkbox"
                  checked={noDuplicates}
                  onChange={(e) => setNoDuplicates(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="relative w-11 h-6 bg-stone-200 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-stone-900"></div>
              </label>
            </div>
          </div>

          {/* Quick Stats Panel */}
          {history.length > 0 && (
            <div className="border-t border-stone-100 pt-4 mt-2">
              <span className="block text-xs font-mono font-medium text-stone-400 mb-2 uppercase tracking-wider">
                Current Batch Stats
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-stone-50 p-2 rounded-lg border border-stone-200/50">
                  <span className="text-stone-400 block text-[10px]">TOTAL ITEMS</span>
                  <span className="font-semibold text-stone-800 text-sm">{historyCount}</span>
                </div>
                <div className="bg-stone-50 p-2 rounded-lg border border-stone-200/50">
                  <span className="text-stone-400 block text-[10px]">AVERAGE</span>
                  <span className="font-semibold text-stone-800 text-sm">{historyAvg}</span>
                </div>
                <div className="bg-stone-50 p-2 rounded-lg border border-stone-200/50">
                  <span className="text-stone-400 block text-[10px]">BATCH MIN</span>
                  <span className="font-semibold text-stone-800 text-sm">{historyMin}</span>
                </div>
                <div className="bg-stone-50 p-2 rounded-lg border border-stone-200/50">
                  <span className="text-stone-400 block text-[10px]">BATCH MAX</span>
                  <span className="font-semibold text-stone-800 text-sm">{historyMax}</span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right column: Primary Generator & Live History (7 columns) */}
        <section id="display-panel" className="md:col-span-7 flex flex-col gap-6">
          
          {/* Main Visual Display Shield */}
          <div className="bg-white border border-stone-200 rounded-3xl p-8 shadow-xs flex flex-col items-center justify-center text-center relative overflow-hidden group">
            
            {/* Visual background ripple on hover */}
            <div className="absolute inset-0 bg-radial from-stone-50/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            {/* Interactive display node */}
            <button 
              id="flicker-display-btn"
              onClick={handleGenerate}
              disabled={isGenerating || !!error}
              className={`w-48 h-48 sm:w-56 sm:h-56 rounded-full bg-stone-50 border border-stone-200 flex flex-col items-center justify-center relative cursor-pointer outline-none transition-all duration-300 hover:scale-105 hover:bg-stone-100 hover:border-stone-300 disabled:cursor-not-allowed`}
            >
              <div className="absolute top-6 flex items-center gap-1.5 text-stone-400 font-mono text-[10px] tracking-wider uppercase">
                <Sparkles className="w-3 h-3" />
                <span>Trigger</span>
              </div>

              {/* Number display state */}
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={tempNumber}
                  initial={{ opacity: 0, scale: 0.82, rotate: -2 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.9, rotate: 2 }}
                  transition={{ duration: 0.12 }}
                  className="text-5xl sm:text-6xl font-bold tracking-tighter text-stone-900 font-mono"
                >
                  {tempNumber}
                </motion.div>
              </AnimatePresence>

              {isGenerating && (
                <div className="absolute inset-2 border-2 border-stone-950/10 border-t-stone-900 rounded-full animate-spin pointer-events-none" />
              )}
            </button>

            {/* Primary Action Button */}
            <div className="w-full max-w-sm mt-8 flex flex-col gap-2">
              <button
                id="generate-btn"
                onClick={handleGenerate}
                disabled={isGenerating || !!error}
                className="w-full bg-stone-900 text-stone-50 rounded-2xl py-4 px-6 font-medium text-base tracking-tight cursor-pointer hover:bg-stone-800 active:scale-98 transition disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-stone-900 disabled:active:scale-100 flex items-center justify-center gap-2 shadow-xs"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Spinning up...</span>
                  </>
                ) : (
                  <>
                    <Dices className="w-5 h-5" />
                    <span>Generate Number</span>
                  </>
                )}
              </button>

              {/* Quick actions row */}
              {tempNumber !== '?' && !isGenerating && (
                <div className="flex items-center justify-center gap-3 mt-1 text-sm text-stone-500">
                  <button 
                    id="copy-btn"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 hover:text-stone-900 cursor-pointer transition font-medium"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 animate-scale" />
                        <span className="text-emerald-600 font-medium">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy output</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Error Message notification bubble */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute bottom-6 left-6 right-6 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs flex items-start gap-2.5 text-left"
                >
                  <Info className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block">Invalid Range Configuration</span>
                    <span className="text-red-650 mt-0.5 block">{error}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* History Feed Log */}
          <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-stone-500" />
                <h3 className="font-semibold text-stone-800 tracking-tight">Generation History</h3>
              </div>
              
              {history.length > 0 && (
                <button
                  id="clear-all-btn"
                  onClick={clearSession}
                  className="text-xs text-stone-400 hover:text-stone-900 cursor-pointer font-medium transition flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Wipe Log</span>
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="py-8 text-center text-stone-400 flex flex-col items-center justify-center gap-2">
                <div className="w-10 h-10 bg-stone-50 border border-stone-100 rounded-full flex items-center justify-center text-stone-300">
                  <Hash className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold">No numbers generated yet</p>
                  <p className="text-[10px] text-stone-300 mt-0.5">Click trigger above or customize boundaries to begin</p>
                </div>
              </div>
            ) : (
              <div className="max-h-52 overflow-y-auto pr-1 flex flex-col gap-2 scrollbar-thin scrollbar-thumb-stone-200">
                <AnimatePresence initial={false}>
                  {history.map((num, idx) => (
                    <motion.div
                      key={`${num}-${history.length - idx}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="border border-stone-150 rounded-xl px-4 py-2 bg-stone-50/50 flex items-center justify-between text-sm group/item"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[10px] font-bold text-stone-300">
                          #{history.length - idx}
                        </span>
                        <span className="font-mono text-stone-800 font-semibold">{num}</span>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] text-stone-400 font-mono">
                          {isDecimal ? 'Decimal' : 'Integer'}
                        </span>
                        <button
                          id={`item-delete-btn-${idx}`}
                          onClick={() => {
                            setHistory(prev => prev.filter((_, i) => i !== idx));
                          }}
                          className="opacity-0 group-hover/item:opacity-100 hover:text-red-650 text-stone-400 transition cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

        </section>

      </main>

      {/* Footer System Credits */}
      <footer className="mt-12 text-center text-xs text-stone-400">
        <p className="font-mono text-[10px] tracking-wider uppercase">Stochastic Engine Active</p>
      </footer>
    </div>
  );
}
