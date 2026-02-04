
import React, { useState, useCallback, useEffect } from 'react';
import { CalcState, Operator, HistoryItem } from './types';
import { getMathExplanation, solveWordProblem } from './services/geminiService';
import CalculatorButton from './components/CalculatorButton';

const App: React.FC = () => {
  const [state, setState] = useState<CalcState>({
    currentValue: '0',
    previousValue: null,
    operator: null,
    isNewEntry: true,
  });

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [wordProblem, setWordProblem] = useState("");

  const calculate = (a: number, b: number, op: Operator): number => {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b !== 0 ? a / b : NaN;
      default: return b;
    }
  };

  const handleDigit = (digit: string) => {
    setState(prev => {
      if (prev.isNewEntry) {
        return { ...prev, currentValue: digit, isNewEntry: false };
      }
      if (digit === '.' && prev.currentValue.includes('.')) return prev;
      return { ...prev, currentValue: prev.currentValue + digit };
    });
  };

  const handleOperator = (op: Operator) => {
    setState(prev => {
      const current = parseFloat(prev.currentValue);
      
      if (prev.previousValue !== null && !prev.isNewEntry && prev.operator) {
        const previous = parseFloat(prev.previousValue);
        const result = calculate(previous, current, prev.operator);
        return {
          previousValue: result.toString(),
          currentValue: result.toString(),
          operator: op,
          isNewEntry: true,
        };
      }

      return {
        ...prev,
        previousValue: prev.currentValue,
        operator: op,
        isNewEntry: true,
      };
    });
  };

  const handleEqual = async () => {
    if (!state.operator || !state.previousValue) return;

    const current = parseFloat(state.currentValue);
    const previous = parseFloat(state.previousValue);
    const result = calculate(previous, current, state.operator);
    const expression = `${previous} ${state.operator} ${current}`;
    const resultStr = result.toString();

    setHistory(prev => [{
      expression,
      result: resultStr,
      timestamp: Date.now()
    }, ...prev].slice(0, 10));

    setState({
      currentValue: resultStr,
      previousValue: null,
      operator: null,
      isNewEntry: true,
    });

    // Get AI Insight
    setIsAiLoading(true);
    const insight = await getMathExplanation(expression, resultStr);
    setAiInsight(insight);
    setIsAiLoading(false);
  };

  const handleClear = () => {
    setState({
      currentValue: '0',
      previousValue: null,
      operator: null,
      isNewEntry: true,
    });
    setAiInsight(null);
  };

  const handleBackspace = () => {
    setState(prev => {
      if (prev.isNewEntry) return prev;
      const newValue = prev.currentValue.slice(0, -1);
      return { ...prev, currentValue: newValue === "" ? "0" : newValue };
    });
  };

  const handleSolveProblem = async () => {
    if (!wordProblem.trim()) return;
    setIsAiLoading(true);
    const solution = await solveWordProblem(wordProblem);
    setAiInsight(solution);
    setIsAiLoading(false);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-center">
      {/* Header */}
      <div className="w-full max-w-4xl mb-8 text-center">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 mb-2">
          Gemini Calc-Pro
        </h1>
        <p className="text-slate-400">Advanced calculations powered by AI Insight</p>
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Calculator */}
        <div className="lg:col-span-5 glass p-6 rounded-3xl shadow-2xl overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl -z-10"></div>
          
          {/* Display */}
          <div className="mb-6 flex flex-col items-end p-4 rounded-2xl bg-slate-900/50 min-h-[120px] justify-center">
            <div className="text-slate-500 text-sm mb-1 h-5 mono overflow-hidden">
              {state.previousValue} {state.operator}
            </div>
            <div className="text-4xl sm:text-5xl font-semibold mono truncate w-full text-right">
              {state.currentValue}
            </div>
          </div>

          {/* Keypad */}
          <div className="grid grid-cols-4 gap-3">
            <CalculatorButton label="AC" variant="action" onClick={handleClear} />
            <CalculatorButton label="⌫" variant="action" onClick={handleBackspace} />
            <CalculatorButton label="/" variant="operator" onClick={() => handleOperator('/')} />
            <CalculatorButton label="*" variant="operator" onClick={() => handleOperator('*')} />

            {[7, 8, 9].map(n => (
              <CalculatorButton key={n} label={n.toString()} onClick={() => handleDigit(n.toString())} />
            ))}
            <CalculatorButton label="-" variant="operator" onClick={() => handleOperator('-')} />

            {[4, 5, 6].map(n => (
              <CalculatorButton key={n} label={n.toString()} onClick={() => handleDigit(n.toString())} />
            ))}
            <CalculatorButton label="+" variant="operator" onClick={() => handleOperator('+')} />

            {[1, 2, 3].map(n => (
              <CalculatorButton key={n} label={n.toString()} onClick={() => handleDigit(n.toString())} />
            ))}
            <CalculatorButton label="=" variant="equal" className="row-span-2" onClick={handleEqual} />

            <CalculatorButton label="0" className="col-span-2" onClick={() => handleDigit('0')} />
            <CalculatorButton label="." onClick={() => handleDigit('.')} />
          </div>
        </div>

        {/* Right Side: AI Assistant & History */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* AI Assistant Panel */}
          <div className="glass p-6 rounded-3xl flex-1 flex flex-col">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="p-1.5 bg-indigo-500/20 rounded-lg text-indigo-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </span>
              AI Math Assistant
            </h2>

            <div className="flex-1 mb-4 overflow-y-auto max-h-[250px] pr-2 custom-scrollbar">
              {isAiLoading ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
                  <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                  <p>Consulting Gemini models...</p>
                </div>
              ) : aiInsight ? (
                <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-700/50 animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{aiInsight}</p>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center">
                  <p>Perform a calculation or ask a word problem to see AI insights.</p>
                </div>
              )}
            </div>

            {/* Word Problem Input */}
            <div className="mt-auto">
              <div className="relative">
                <input 
                  type="text"
                  value={wordProblem}
                  onChange={(e) => setWordProblem(e.target.value)}
                  placeholder="Ask a math question..."
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl py-3 pl-4 pr-12 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  onKeyDown={(e) => e.key === 'Enter' && handleSolveProblem()}
                />
                <button 
                  onClick={handleSolveProblem}
                  className="absolute right-2 top-1.5 p-1.5 bg-indigo-600 rounded-xl hover:bg-indigo-500 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* History Panel */}
          <div className="glass p-6 rounded-3xl max-h-[250px] overflow-hidden flex flex-col">
            <h2 className="text-lg font-semibold mb-3">Recent History</h2>
            <div className="space-y-3 overflow-y-auto pr-2">
              {history.length > 0 ? (
                history.map((item) => (
                  <div 
                    key={item.timestamp} 
                    className="flex justify-between items-center bg-slate-800/30 p-3 rounded-xl hover:bg-slate-800/50 cursor-pointer transition-colors group"
                    onClick={() => setState({ currentValue: item.result, previousValue: null, operator: null, isNewEntry: true })}
                  >
                    <span className="text-slate-400 mono text-sm">{item.expression}</span>
                    <span className="text-slate-200 font-bold mono">= {item.result}</span>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 text-sm italic py-2">No history yet</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-auto pt-12 pb-4 text-slate-500 text-sm flex gap-6">
        <a href="https://ai.google.dev/gemini-api/docs/billing" className="hover:text-indigo-400 transition-colors" target="_blank" rel="noopener noreferrer">Gemini Billing Info</a>
        <span>&copy; 2024 Gemini Calc-Pro</span>
      </div>
    </div>
  );
};

export default App;
