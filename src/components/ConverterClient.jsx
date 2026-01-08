"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";

// dynamic import without ssr flag since this file is a client component
const Converter = dynamic(() => import("./Converter"));

export default function ConverterClient() {
  return (
    <Suspense fallback={<div>Loading converter...</div>}>
      <Converter />
    </Suspense>
  );
}
