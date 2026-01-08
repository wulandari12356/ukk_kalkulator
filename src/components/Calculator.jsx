"use client";

import { useState } from "react";
import styles from "./Calculator.module.css";

export default function Calculator() {
  const [display, setDisplay] = useState("0");
  const [resetNext, setResetNext] = useState(false);

  const input = (value) => {
    if (resetNext) {
      setDisplay(value === "." ? "0." : value);
      setResetNext(false);
      return;
    }

    if (display === "0" && value !== ".") {
      setDisplay(value);
    } else if (value === ".") {
      if (!display.includes(".")) setDisplay(display + value);
    } else {
      setDisplay(display + value);
    }
  };

  const clear = () => {
    setDisplay("0");
    setResetNext(false);
  };

  const del = () => {
    if (display.length === 1) return clear();
    setDisplay(display.slice(0, -1));
  };

  const evaluate = () => {
    try {
      // sanitize then transform to JS-friendly expression
      let expr = display.replace(/×/g, "*").replace(/÷/g, "/");
      // Replace unicode pi and e placeholders
      expr = expr.replace(/π/g, String(Math.PI)).replace(/e/g, String(Math.E));
      // Replace ^ with ** for exponent
      expr = expr.replace(/\^/g, "**");
      // allow only safe chars now
      const sanitized = expr.replace(/[^0-9.+\-*/()%^*]/g, "");
      // eslint-disable-next-line no-eval
      const result = eval(sanitized);
      setDisplay(String(result));
      setResetNext(true);
    } catch (e) {
      setDisplay("Error");
      setResetNext(true);
    }
  };

  const applyOperator = (op) => {
    if (resetNext) setResetNext(false);
    const last = display[display.length - 1];
    if (/[+\-×\*\/\.\^%]/.test(last)) {
      setDisplay(display.slice(0, -1) + op);
    } else {
      setDisplay(display + op);
    }
  };

  const toggleSign = () => {
    if (display === "0") return;
    if (display.startsWith("-")) setDisplay(display.slice(1));
    else setDisplay("-" + display);
  };

  const percent = () => {
    try {
      const val = parseFloat(display);
      const res = val / 100;
      setDisplay(String(res));
      setResetNext(true);
    } catch {
      setDisplay("Error");
      setResetNext(true);
    }
  };

  const buttons = [
    // top scientific rows to resemble screenshot
    ["INV", "RAD", "x!", "C"],
  ["sin", "cos", "tan", "+"],
  ["ln", "log", "xy", "×"],
    ["π", "e", "√", "-"],
    ["%", "(", ")", "x²"],
    ["7", "8", "9", "DEL"],
    ["4", "5", "6", "+"],
    ["1", "2", "3", "-"],
    ["00", "0", ".", "="]
  ];

  // helper states and funcs
  const [angleMode, setAngleMode] = useState("deg");
  const [inv, setInv] = useState(false);

  const handleClick = (label) => {
    // core controls
    if (label === "C") return clear();
    if (label === "DEL") return del();
    if (label === "=") return evaluate();
    if (label === "±") return toggleSign();
    if (label === "%") return percent();

    // special toggles
    if (label === "RAD") {
      // toggle rad/deg
      setAngleMode((m) => (m === "rad" ? "deg" : "rad"));
      return;
    }
    if (label === "INV") {
      setInv((v) => !v);
      return;
    }

    // factorial
    if (label === "x!") {
      try {
        const val = Number(eval(display.replace(/\^/g, "**")));
        const n = Math.floor(val);
        if (n < 0) throw new Error("neg");
        const fact = factorial(n);
        setDisplay(String(fact));
        setResetNext(true);
      } catch {
        setDisplay("Error");
        setResetNext(true);
      }
      return;
    }

    // sqrt
    if (label === "√") {
      try {
        const val = Number(eval(display.replace(/\^/g, "**")));
        const res = Math.sqrt(val);
        setDisplay(String(res));
        setResetNext(true);
      } catch {
        setDisplay("Error");
        setResetNext(true);
      }
      return;
    }

    // x^y -> insert caret for later evaluation
    if (label === "xy") {
      input("^");
      return;
    }

    // square
    if (label === "x²") {
      try {
        const val = Number(eval(display.replace(/\^/g, "**")));
        const res = val * val;
        setDisplay(String(res));
        setResetNext(true);
      } catch {
        setDisplay("Error");
        setResetNext(true);
      }
      return;
    }

    // constants
    if (label === "π") return setDisplay(String(Math.PI));
    if (label === "e") return setDisplay(String(Math.E));

    // trig and logs (operate immediately on current display)
    if (["sin", "cos", "tan", "ln", "log"].includes(label)) {
      try {
        const val = Number(eval(display.replace(/\^/g, "**")));
        let res;
        const angleToRad = (v) => (angleMode === "deg" ? (v * Math.PI) / 180 : v);
        if (label === "sin") res = inv ? Math.asin(val) : Math.sin(angleToRad(val));
        if (label === "cos") res = inv ? Math.acos(val) : Math.cos(angleToRad(val));
        if (label === "tan") res = inv ? Math.atan(val) : Math.tan(angleToRad(val));
        if (label === "ln") res = Math.log(val);
        if (label === "log") res = Math.log10 ? Math.log10(val) : Math.log(val) / Math.LN10;
        setDisplay(String(res));
        setResetNext(true);
      } catch {
        setDisplay("Error");
        setResetNext(true);
      }
      return;
    }

    // parentheses
    if (label === "(") {
      const last = display[display.length - 1];
      if (display === "0") setDisplay("(");
      else if (/[+\-×\/^(]/.test(last)) setDisplay(display + "(");
      else setDisplay(display + "×(");
      return;
    }
    if (label === ")") {
      const open = (display.match(/\(/g) || []).length;
      const close = (display.match(/\)/g) || []).length;
      const last = display[display.length - 1];
      if (open > close && !/[+\-×\/.(]/.test(last)) {
        setDisplay(display + ")");
      }
      return;
    }

    // fallback: operators and digits
  if (["+", "-", "×", "/", "^", ".", "%"].includes(label)) return applyOperator(label);
    if (label === " ") return; // placeholder cell
    input(label);
  };

  const factorial = (n) => {
    if (n === 0 || n === 1) return 1;
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  };

  const renderLabel = (b) => {
    if (b === "DEL") return "⌫";
    return b;
  };

  const btnClass = (b) => {
    const classes = [styles.button];
    if (b === "=") classes.push(styles.equal);
  if (/[+\-×\*\/\^]/.test(b)) classes.push(styles.operator);
    if (b === "C") classes.push(styles.clear);
    if (b === "RAD" && angleMode === "rad") classes.push(styles.active);
    if (b === "INV" && inv) classes.push(styles.active);
    if (b === " " ) classes.push(styles.empty);
    return classes.join(" ");
  };

  return (
    <div className={styles.calcWrap}>
      <div className={styles.display} aria-live="polite">
        <div className={styles.displayTop}>
          <span className={styles.circle}>◐</span>
          <span style={{marginLeft:8}}>{angleMode.toUpperCase()}</span>
        </div>
        <div className={styles.displayValue}>{display}</div>
      </div>
      <div className={styles.grid}>
        {buttons.flat().map((b, i) => (
          <button
            key={`${b}-${i}`}
            className={btnClass(b)}
            onClick={() => handleClick(b)}
            type="button"
            aria-label={typeof b === 'string' ? b : 'button'}
          >
            {renderLabel(b)}
          </button>
        ))}
      </div>
    </div>
  );
}
