'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface RewriteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  selectedText: string;
  onRewriteComplete: (rewrittenText: string) => void;
}

const TONE_OPTIONS = [
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual' },
  { value: 'formal', label: 'Formal' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'concise', label: 'Concise' },
  { value: 'detailed', label: 'Detailed' },
  { value: 'academic', label: 'Academic' },
  { value: 'none', label: 'Improve (Auto)' },
];

export default function RewriteDialog({
  isOpen,
  onClose,
  selectedText,
  onRewriteComplete,
}: RewriteDialogProps) {
  const [tone, setTone] = useState<string>('none');
  const [loading, setLoading] = useState(false);
  const [rewrittenText, setRewrittenText] = useState('');
  const [error, setError] = useState('');

  const handleRewrite = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: selectedText,
          tone: tone !== 'none' ? tone : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to rewrite text');
      }

      const data = await response.json();
      setRewrittenText(data.text);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to rewrite text'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = () => {
    if (rewrittenText) {
      onRewriteComplete(rewrittenText);
      onClose();
      setRewrittenText('');
      setTone('none');
    }
  };

  const handleCancel = () => {
    onClose();
    setRewrittenText('');
    setTone('none');
    setError('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>✨ AI Rewrite with Gemini</DialogTitle>
          <DialogDescription>
            Rewrite your selected text using Google's Gemini AI
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Original Text */}
          <div>
            <label className="text-sm font-medium">Original Text</label>
            <Textarea
              value={selectedText}
              disabled
              className="mt-1 min-h-24 bg-muted"
            />
          </div>

          {/* Tone Selection */}
          <div>
            <label className="text-sm font-medium">Rewrite Tone</label>
            <Select value={tone} onValueChange={setTone} disabled={loading}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TONE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Rewritten Text */}
          {rewrittenText && (
            <div>
              <label className="text-sm font-medium">Rewritten Text</label>
              <Textarea
                value={rewrittenText}
                onChange={(e) => setRewrittenText(e.target.value)}
                className="mt-1 min-h-24"
              />
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center gap-2 rounded-md bg-secondary/50 p-3">
              <Loader2 className="animate-spin" size={18} />
              <span className="text-sm">Rewriting with Gemini AI...</span>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} disabled={loading}>
            Cancel
          </Button>
          {!rewrittenText ? (
            <Button onClick={handleRewrite} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Rewriting...
                </>
              ) : (
                '✨ Rewrite'
              )}
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => setRewrittenText('')}
                disabled={loading}
              >
                Try Again
              </Button>
              <Button onClick={handleAccept} disabled={loading}>
                Accept & Replace
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
