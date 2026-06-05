'use client';

import { useState } from 'react';
import { BubbleMenu, Editor } from '@tiptap/react';
import { Sparkles, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface AIRewriteToolbarProps {
  editor: Editor | null;
}

export function AIRewriteToolbar({ editor }: AIRewriteToolbarProps) {
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  if (!editor) return null;

  const handleRewrite = async (mode: string) => {
    if (loading) return;

    try {
      setLoading(true);
      setMenuOpen(false);

      // Get current selection correctly handling ranges
      const { from, to } = editor.state.selection;
      const text = editor.state.doc.textBetween(from, to, " ");
      
      if (!text || text.trim() === '') {
        setLoading(false);
        return;
      }

      const response = await fetch('/api/ai/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, mode }),
      });

      if (!response.ok) {
        throw new Error('Failed to rewrite text');
      }

      const data = await response.json();
      const newText = data.result;

      if (newText) {
        editor.chain().focus().insertContentAt({ from, to }, newText).run();
      }
    } catch (error) {
      console.error('Rewrite Error:', error);
      alert('Failed to rewrite text. Ensure GEMINI_API_KEY is configured.');
    } finally {
      setLoading(false);
    }
  };

  const modes = [
    'Make Professional',
    'Make Shorter',
    'Simplify',
    'Make Creative',
  ];

  return (
    <>
      <BubbleMenu 
        editor={editor} 
        tippyOptions={{ 
          duration: 100, 
          zIndex: 9999,
          maxWidth: 350,
          placement: 'top'
        }} 
        className="flex items-center shadow-md bg-background border border-border rounded-md overflow-hidden"
      >
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 rounded-none font-medium text-xs text-primary px-3 hover:bg-muted"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              {loading ? 'Rewriting...' : 'AI Rewrite'}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="center" className="w-48 p-1 animate-in slide-in-from-top-1 fadeIn">
            {modes.map((mode) => (
              <DropdownMenuItem
                key={mode}
                onClick={(e) => {
                  e.preventDefault();
                  handleRewrite(mode);
                }}
                className="text-sm cursor-pointer"
                disabled={loading}
              >
                {mode}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* If loading is active but user somehow clicks off the dropdown, show an explicit cancel button next to it */}
        {loading && (
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.preventDefault();
              setLoading(false);
            }}
            className="w-8 h-8 rounded-none text-muted-foreground hover:text-destructive"
            title="Cancel"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </BubbleMenu>
    </>
  );
}