"use client";

import { useState } from "react";
import CalculatorClient from "./CalculatorClient";
import ConverterClient from "./ConverterClient";
import styles from "./TabSwitcher.module.css";

export default function TabSwitcher() {
  const [activeTab, setActiveTab] = useState("calculator");

  return (
    <div className={styles.container}>
      {/* Tab buttons */}
      <div className={styles.tabBar}>
        <button
          className={`${styles.tab} ${activeTab === "calculator" ? styles.active : ""}`}
          onClick={() => setActiveTab("calculator")}
        >
          Kalkulator
        </button>
        <button
          className={`${styles.tab} ${activeTab === "converter" ? styles.active : ""}`}
          onClick={() => setActiveTab("converter")}
        >
          Konverter
        </button>
      </div>

      {/* Content area */}
      <div className={styles.content}>
        {activeTab === "calculator" && <CalculatorClient />}
        {activeTab === "converter" && <ConverterClient />}
      </div>
    </div>
  );
}
