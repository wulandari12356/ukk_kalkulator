"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";

// dynamic import without ssr flag since this file is a client component
const Calculator = dynamic(() => import("./Calculator"));

export default function CalculatorClient() {
  return (
    <Suspense fallback={<div>Loading calculator...</div>}>
      <Calculator />
    </Suspense>
  );
}
