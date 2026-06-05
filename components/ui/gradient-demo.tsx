"use client";

import { useContext, useEffect, useState } from "react";
import AnimatedGradientBackground from "@/components/ui/animated-gradient-background";
import { ThemeContext } from "@/components/ThemeProvider";

export const GradientBackgroundDemo = () => {
  const themeContext = useContext(ThemeContext);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !themeContext) return;
    setIsDarkMode(themeContext.theme === "dark");
  }, [themeContext?.theme, mounted]);

  if (!mounted) return null;

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-white dark:bg-black transition-colors duration-300">
      {/* Animated Gradient Background */}
      <AnimatedGradientBackground
        startingGap={125}
        breathing={true}
        animationSpeed={0.02}
        breathingRange={5}
        topOffset={0}
        isDarkMode={isDarkMode}
        containerClassName="blur-3xl opacity-40 dark:opacity-30"
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        <div className="text-center space-y-6 max-w-2xl">
          <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
            Animated Gradient
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-700 dark:text-gray-300">
            A customizable animated radial gradient background with a subtle breathing effect.
          </p>

          <p className="text-base md:text-lg text-gray-600 dark:text-gray-400">
            Seamlessly adapts to your light or dark mode preference with beautiful color transitions.
          </p>

          <div className="pt-6">
            <button
              onClick={() => {
                if (themeContext) {
                  themeContext.toggleTheme();
                }
              }}
              className="px-8 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-semibold transition-colors"
            >
              Toggle Dark Mode
            </button>
          </div>
        </div>
      </div>

      {/* Floating shapes for additional visual interest */}
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-300 dark:bg-blue-800 rounded-full mix-blend-multiply filter blur-3xl opacity-20 dark:opacity-10 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-300 dark:bg-purple-800 rounded-full mix-blend-multiply filter blur-3xl opacity-20 dark:opacity-10 animate-blob animation-delay-2000"></div>
    </div>
  );
};
