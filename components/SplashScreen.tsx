"use client";

import { useEffect, useRef } from "react";
import { BlurredStagger } from "@/components/ui/blurred-stagger-text";

interface SplashScreenProps {
  onComplete?: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const completedRef = useRef(false);

  useEffect(() => {
    if (completedRef.current) return;

    const timer = setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete?.();
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="bg-black h-screen w-screen flex justify-center items-center">
      <div className="text-center">
        <BlurredStagger text="Cursora" className="text-8xl font-bold text-white" />
        <p className="text-sm text-gray-500 mt-8">Collaborative Real-time Editor</p>
      </div>
    </div>
  );
}

