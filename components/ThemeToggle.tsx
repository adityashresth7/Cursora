'use client';

import { useContext } from 'react';
import { ThemeContext } from './ThemeProvider';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const context = useContext(ThemeContext);

  if (!context) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className="rounded-lg"
        disabled
      >
        <Sun size={20} className="text-foreground" />
      </Button>
    );
  }

  const { theme, toggleTheme } = context;

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className="rounded-lg"
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? (
        <Moon size={20} className="text-foreground" />
      ) : (
        <Sun size={20} className="text-foreground" />
      )}
    </Button>
  );
}
