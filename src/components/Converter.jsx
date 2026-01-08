"use client";

import { useState, useEffect } from "react";
import styles from "./Converter.module.css";

export default function Converter() {
  const [type, setType] = useState("temperature");
  const [value, setValue] = useState("");
  const [results, setResults] = useState({});
  const [fxRates, setFxRates] = useState({ USD: 1, IDR: 15500, JPY: 150 });

  // Conversion functions
  const converters = {
    temperature: {
      label: "Suhu",
      units: ["Celsius", "Fahrenheit", "Kelvin"],
      convert: (val, from, to) => {
        if (isNaN(val)) return null;
        let celsius = val;

        // Convert to Celsius first
        if (from === "Fahrenheit") celsius = (val - 32) * (5 / 9);
        if (from === "Kelvin") celsius = val - 273.15;

        // Convert from Celsius to target
        if (to === "Fahrenheit") return (celsius * 9) / 5 + 32;
        if (to === "Kelvin") return celsius + 273.15;
        return celsius;
      }
    },
    length: {
      label: "Panjang",
      units: ["Meter", "Centimeter", "Kilometer", "Inci", "Kaki"],
      convert: (val, from, to) => {
        if (isNaN(val)) return null;
        
        // Convert to meters first
        const toMeters = {
          "Meter": 1,
          "Centimeter": 0.01,
          "Kilometer": 1000,
          "Inci": 0.0254,
          "Kaki": 0.3048
        };

        const meters = val * toMeters[from];
        return meters / toMeters[to];
      }
    },
    weight: {
      label: "Berat",
      units: ["Kilogram", "Gram", "Pon"],
      convert: (val, from, to) => {
        if (isNaN(val)) return null;

        // Convert to grams first
        const toGrams = {
          "Kilogram": 1000,
          "Gram": 1,
          "Pon": 453.592
        };

        const grams = val * toGrams[from];
        return grams / toGrams[to];
      }
    },
    currency: {
      label: "Mata Uang",
      units: ["Rupiah", "Dollar", "Yen"],
      convert: (val, from, to) => {
        if (isNaN(val)) return null;

        // map unit name to fxRates key
        const codeMap = { Rupiah: "IDR", Dollar: "USD", Yen: "JPY" };
        const fromCode = codeMap[from];
        const toCode = codeMap[to];

        // convert from 'from' unit to USD
        const usd = fromCode === "USD" ? val : val / (fxRates[fromCode] || 1);

        // convert USD to target unit
        const result = toCode === "USD" ? usd : usd * (fxRates[toCode] || 1);
        return result;
      }
    }
  };

  // fetch latest fx rates (USD -> IDR, JPY) on mount
  useEffect(() => {
    let mounted = true;
    const url = "https://api.exchangerate.host/latest?base=USD&symbols=IDR,JPY";
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (!mounted) return;
        if (data && data.rates) {
          setFxRates((prev) => ({
            USD: 1,
            IDR: data.rates.IDR || prev.IDR,
            JPY: data.rates.JPY || prev.JPY
          }));
        }
      })
      .catch(() => {
        // keep defaults on error
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleConvert = () => {
    if (!value || isNaN(value)) {
      setResults({});
      return;
    }

    const converter = converters[type];
    const newResults = {};

    converter.units.forEach((unit) => {
      if (unit !== converter.units[0]) {
        const result = converter.convert(
          parseFloat(value),
          converter.units[0],
          unit
        );
        newResults[unit] = result !== null ? result.toFixed(6) : "Error";
      }
    });

    setResults(newResults);
  };

  const typeButtons = [
    { id: "temperature", label: "Suhu" },
    { id: "length", label: "Panjang" },
    { id: "weight", label: "Berat" },
    { id: "currency", label: "Mata Uang" }
  ];

  const converter = converters[type];
  const baseUnit = converter.units[0];

  return (
    <div className={styles.converter}>
      {/* Type selector tabs */}
      <div className={styles.typeTabs}>
        {typeButtons.map((btn) => (
          <button
            key={btn.id}
            className={`${styles.tab} ${type === btn.id ? styles.active : ""}`}
            onClick={() => {
              setType(btn.id);
              setValue("");
              setResults({});
            }}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Input section */}
      <div className={styles.section}>
        <div className={styles.sectionLabel}>
          Masukkan nilai dalam {baseUnit}
        </div>
        <div className={styles.row}>
          <input
            type="number"
            className={styles.input}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (e.target.value === "") {
                setResults({});
              }
            }}
            placeholder="0"
            step="any"
          />
          <span className={styles.small}>{baseUnit}</span>
        </div>
        <button className={styles.button} onClick={handleConvert}>
          Konversi
        </button>
      </div>

      {/* Results section */}
      <div className={styles.resultsContainer}>
        {Object.keys(results).length > 0 ? (
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Hasil Konversi</div>
            {Object.entries(results).map(([unit, result]) => (
              <div key={unit} className={styles.result}>
                <div className={styles.resultLabel}>{unit}</div>
                <div>{result}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.placeholderResults}>
            <div className={styles.placeholderText}>Hasil konversi akan ditampilkan di sini</div>
          </div>
        )}
      </div>
    </div>
  );
}
