import React, { useState, useCallback, useEffect } from 'react';
import './App.css';

const BUTTONS = [
  { label: 'RAD', type: 'mode', id: 'rad' },
  { label: 'DEG', type: 'mode', id: 'deg' },
  { label: 'INV', type: 'inv', id: 'inv' },
  { label: 'AC', type: 'clear', id: 'ac' },
  { label: '⌫', type: 'backspace', id: 'backspace' },

  { label: 'sin', invLabel: 'sin⁻¹', type: 'fn', id: 'sin' },
  { label: 'cos', invLabel: 'cos⁻¹', type: 'fn', id: 'cos' },
  { label: 'tan', invLabel: 'tan⁻¹', type: 'fn', id: 'tan' },
  { label: 'π', type: 'const', id: 'pi' },
  { label: 'e', type: 'const', id: 'e' },

  { label: 'x²', invLabel: '√x', type: 'fn', id: 'sq' },
  { label: 'xʸ', type: 'op', id: 'pow' },
  { label: 'log', invLabel: '10ˣ', type: 'fn', id: 'log' },
  { label: 'ln', invLabel: 'eˣ', type: 'fn', id: 'ln' },
  { label: '√', type: 'fn', id: 'sqrt' },

  { label: '(', type: 'bracket', id: 'open' },
  { label: ')', type: 'bracket', id: 'close' },
  { label: 'n!', type: 'fn', id: 'fact' },
  { label: '%', type: 'fn', id: 'pct' },
  { label: '÷', type: 'op', id: 'div' },

  { label: '7', type: 'num', id: '7' },
  { label: '8', type: 'num', id: '8' },
  { label: '9', type: 'num', id: '9' },
  { label: 'EXP', type: 'fn', id: 'exp' },
  { label: '×', type: 'op', id: 'mul' },

  { label: '4', type: 'num', id: '4' },
  { label: '5', type: 'num', id: '5' },
  { label: '6', type: 'num', id: '6' },
  { label: '1/x', type: 'fn', id: 'inv_x' },
  { label: '−', type: 'op', id: 'sub' },

  { label: '1', type: 'num', id: '1' },
  { label: '2', type: 'num', id: '2' },
  { label: '3', type: 'num', id: '3' },
  { label: '±', type: 'fn', id: 'neg' },
  { label: '+', type: 'op', id: 'add' },

  { label: '0', type: 'num', id: '0' },
  { label: '00', type: 'num', id: '00' },
  { label: '.', type: 'num', id: 'dot' },
  { label: 'ANS', type: 'fn', id: 'ans' },
  { label: '=', type: 'equals', id: 'equals' },
];

function factorial(n) {
  if (n < 0) return NaN;
  if (n === 0 || n === 1) return 1;
  if (n > 170) return Infinity;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

function formatNumber(num) {
  if (!isFinite(num)) return num > 0 ? 'Infinity' : '-Infinity';
  if (isNaN(num)) return 'Error';
  const str = num.toPrecision(12);
  return parseFloat(str).toString();
}

export default function App() {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [isInv, setIsInv] = useState(false);
  const [isDeg, setIsDeg] = useState(true);
  const [lastAns, setLastAns] = useState(0);
  const [justCalculated, setJustCalculated] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const toRad = useCallback((val) => isDeg ? (val * Math.PI / 180) : val, [isDeg]);
  const fromRad = useCallback((val) => isDeg ? (val * 180 / Math.PI) : val, [isDeg]);

  const handleButton = useCallback((btn) => {
    if (btn.id === 'inv') { setIsInv(p => !p); return; }
    if (btn.id === 'rad') { setIsDeg(false); return; }
    if (btn.id === 'deg') { setIsDeg(true); return; }

    if (btn.id === 'ac') {
      setDisplay('0');
      setExpression('');
      setJustCalculated(false);
      return;
    }

    if (btn.id === 'backspace') {
      if (justCalculated) { setDisplay('0'); setExpression(''); setJustCalculated(false); return; }
      setDisplay(p => p.length <= 1 ? '0' : p.slice(0, -1));
      return;
    }

    if (btn.type === 'num') {
      const val = btn.label;
      if (justCalculated) {
        setJustCalculated(false);
        setDisplay(val === '.' ? '0.' : val === '00' ? '0' : val);
        return;
      }
      setDisplay(p => {
        if (p === '0' && val !== '.' && val !== '00') return val;
        if (val === '.' && p.includes('.')) return p;
        if (val === '00' && p === '0') return p;
        return p + val;
      });
      return;
    }

    if (btn.type === 'op' || btn.id === 'pow') {
      const opMap = { div: '/', mul: '*', sub: '-', add: '+', pow: '**' };
      const op = opMap[btn.id];
      setExpression(display + ' ' + op + ' ');
      setDisplay('0');
      setJustCalculated(false);
      return;
    }

    if (btn.type === 'bracket') {
      if (justCalculated) {
        setDisplay(btn.label);
        setJustCalculated(false);
      } else {
        setDisplay(p => p === '0' ? btn.label : p + btn.label);
      }
      return;
    }

    if (btn.type === 'const') {
      const val = btn.id === 'pi' ? String(Math.PI) : String(Math.E);
      if (justCalculated) { setDisplay(val); setJustCalculated(false); }
      else setDisplay(p => p === '0' ? val : p + val);
      return;
    }

    if (btn.id === 'ans') {
      setDisplay(String(lastAns));
      setJustCalculated(false);
      return;
    }

    if (btn.id === 'exp') {
      setExpression(display + ' * 10 ** ');
      setDisplay('0');
      setJustCalculated(false);
      return;
    }

    const num = parseFloat(display);
    let result;

    if (btn.id === 'sin') result = isInv ? fromRad(Math.asin(num)) : Math.sin(toRad(num));
    else if (btn.id === 'cos') result = isInv ? fromRad(Math.acos(num)) : Math.cos(toRad(num));
    else if (btn.id === 'tan') result = isInv ? fromRad(Math.atan(num)) : Math.tan(toRad(num));
    else if (btn.id === 'sq') result = isInv ? Math.sqrt(num) : num * num;
    else if (btn.id === 'log') result = isInv ? Math.pow(10, num) : Math.log10(num);
    else if (btn.id === 'ln') result = isInv ? Math.exp(num) : Math.log(num);
    else if (btn.id === 'sqrt') result = Math.sqrt(num);
    else if (btn.id === 'fact') result = factorial(Math.round(num));
    else if (btn.id === 'pct') result = num / 100;
    else if (btn.id === 'inv_x') result = 1 / num;
    else if (btn.id === 'neg') result = -num;

    if (result !== undefined) {
      const formatted = isNaN(result) ? 'Error' : formatNumber(result);
      setDisplay(formatted);
      setExpression('');
      setJustCalculated(true);
      return;
    }

    if (btn.id === 'equals') {
      try {
        const fullExpr = expression + display;
        // eslint-disable-next-line no-new-func
        const res = Function('"use strict"; return (' + fullExpr + ')')();
        const formatted = formatNumber(res);
        setHistory(h => [{ expr: fullExpr, result: formatted }, ...h.slice(0, 9)]);
        setLastAns(res);
        setDisplay(formatted);
        setExpression(fullExpr + ' =');
        setJustCalculated(true);
      } catch {
        setDisplay('Error');
        setExpression('');
        setJustCalculated(true);
      }
    }
  }, [display, expression, isInv, justCalculated, lastAns, toRad, fromRad]);

  useEffect(() => {
    const keyMap = {
      '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
      '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
      '.': 'dot', '+': 'add', '-': 'sub', '*': 'mul', '/': 'div',
      'Enter': 'equals', '=': 'equals', 'Backspace': 'backspace',
      'Escape': 'ac', '%': 'pct',
    };
    const handler = (e) => {
      const id = keyMap[e.key];
      if (id) {
        const btn = BUTTONS.find(b => b.id === id);
        if (btn) handleButton(btn);
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleButton]);

  const displayLen = display.length;
  const fontSize = displayLen > 14 ? '1.3rem' : displayLen > 10 ? '1.8rem' : displayLen > 7 ? '2.2rem' : '2.8rem';

  return (
    <div className="app-bg">
      <div className="calculator">
        <div className="calc-header">
          <div className="calc-title">
            <span className="title-icon">⚛</span>
            <span>Scientific Calculator</span>
          </div>
          <button className="history-btn" onClick={() => setShowHistory(p => !p)}>
            {showHistory ? '✕' : '⧖'} History
          </button>
        </div>

        {showHistory && (
          <div className="history-panel">
            {history.length === 0
              ? <div className="history-empty">No calculations yet</div>
              : history.map((h, i) => (
                <div key={i} className="history-item">
                  <span className="history-expr">{h.expr}</span>
                  <span className="history-result">= {h.result}</span>
                </div>
              ))
            }
          </div>
        )}

        <div className="display">
          <div className="display-info">
            <span className={`mode-badge ${isDeg ? 'active' : ''}`}>DEG</span>
            <span className={`mode-badge ${!isDeg ? 'active' : ''}`}>RAD</span>
            {isInv && <span className="mode-badge inv-badge active">INV</span>}
          </div>
          <div className="expression-line">{expression || '\u00A0'}</div>
          <div className="main-display" style={{ fontSize }}>{display}</div>
        </div>

        <div className="buttons-grid">
          {BUTTONS.map((btn) => {
            const label = (isInv && btn.invLabel) ? btn.invLabel : btn.label;
            return (
              <button
                key={btn.id}
                className={`btn btn-${btn.type}`}
                onClick={() => handleButton(btn)}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
