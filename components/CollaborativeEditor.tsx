'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { createLowlight } from 'lowlight';
import js from 'highlight.js/lib/languages/javascript';
import ts from 'highlight.js/lib/languages/typescript';
import html from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import python from 'highlight.js/lib/languages/python';
import java from 'highlight.js/lib/languages/java';
import cpp from 'highlight.js/lib/languages/cpp';
import c from 'highlight.js/lib/languages/c';
import csharp from 'highlight.js/lib/languages/csharp';
import sql from 'highlight.js/lib/languages/sql';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import yaml from 'highlight.js/lib/languages/yaml';
import markdown from 'highlight.js/lib/languages/markdown';
import { Toolbar } from './EditorToolbar';
import { PresencePanel } from './PresencePanel';
import { AIRewriteToolbar } from './AIRewriteToolbar';
import { Card } from '@/components/ui/card';
import { AiCompletion } from '@/lib/extensions/AiCompletion';

// Create lowlight instance with specific languages
const lowlight = createLowlight();
lowlight.register('js', js);
lowlight.register('javascript', js);
lowlight.register('ts', ts);
lowlight.register('typescript', ts);
lowlight.register('html', html);
lowlight.register('xml', html);
lowlight.register('css', css);
lowlight.register('python', python);
lowlight.register('java', java);
lowlight.register('cpp', cpp);
lowlight.register('c', c);
lowlight.register('csharp', csharp);
lowlight.register('sql', sql);
lowlight.register('bash', bash);
lowlight.register('json', json);
lowlight.register('yaml', yaml);
lowlight.register('markdown', markdown);

interface CollaborativeEditorProps {
  docId: string;
  userName?: string;
  userId?: string;
}

export function CollaborativeEditor({ docId, userName = 'Anonymous', userId = 'anon' }: CollaborativeEditorProps) {
  const [connectedUsers, setConnectedUsers] = useState<any[]>([]);
  const userColor = useRef(`hsl(${Math.random() * 360}, 100%, 50%)`);
  const lastInteractionTime = useRef(Date.now());

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        history: false,
        codeBlock: false,
      }),
      Underline,
      Placeholder.configure({
        placeholder: 'Start writing…',
        showOnlyCurrent: true,
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
        defaultAlignment: 'left',
      }),
      CodeBlockLowlight.configure({
        lowlight,
        HTMLAttributes: {
          class: 'hljs',
          spellcheck: 'false',
        },
      }),      AiCompletion.configure({
        debounceTime: 1500,
        getCompletion: async (context: string) => {
          try {
            const res = await fetch('/api/ai/complete', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ context }),
            });
            if (res.ok) {
              const data = await res.json();
              return data.result;
            }
          } catch (e) {
            console.error('Completion Error', e);
          }
          return null;
        }
      })    ],
    content: '',
    onUpdate: () => {
      lastInteractionTime.current = Date.now();
    },
    onSelectionUpdate: () => {
      lastInteractionTime.current = Date.now();
    }
  });

  // Track simple user interactions globally
  useEffect(() => {
    const handleInteraction = () => {
      lastInteractionTime.current = Date.now();
    };
    window.addEventListener('mousemove', handleInteraction);
    window.addEventListener('keydown', handleInteraction);
    return () => {
      window.removeEventListener('mousemove', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, []);

  useEffect(() => {
    const fetchPresence = async () => {
      try {
        const response = await fetch(`/api/documents/${docId}/presence`);
        if (response.ok) {
          const presences = await response.json();
          // Map backend presences to what PresencePanel expects
          const mappedUsers = presences.map((p: any) => {
            const lastActiveMs = new Date(p.lastActive).getTime();
            const timeSinceActive = Date.now() - lastActiveMs;
            
            let currentUserStatus = p.status;
            
            // If they haven't pinged the server in 90 seconds (to account for background tab throttling),
            // mark as offline
            if (timeSinceActive > 90000) {
              currentUserStatus = 'offline';
            }


            return {
              user: {
                name: p.userName,
                color: p.color,
                status: currentUserStatus,
                lastActive: p.lastActive,
              },
            };
          });
          
          setConnectedUsers(mappedUsers);
        }
      } catch (err) {
        console.error('Failed to fetch presence', err);
      }
    };

    const pingPresence = async () => {
      const timeSinceInteraction = Date.now() - lastInteractionTime.current;
      // 5 minutes = 300000 ms
      const currentStatus = timeSinceInteraction > 300000 ? 'idle' : 'online';
      
      try {
        await fetch(`/api/documents/${docId}/presence`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            userName,
            color: userColor.current,
            status: currentStatus,
          }),
        });
      } catch (err) {
        console.error('Failed to update presence', err);
      }
    };

    pingPresence();
    fetchPresence();
    
    // Heartbeat & refresh every 10 seconds
    const interval = setInterval(() => {
      pingPresence();
      fetchPresence();
    }, 10000);

    return () => clearInterval(interval);
  }, [docId, userName, userId]);

  const handleSave = useCallback(async () => {
    if (!editor) return;
    
    try {
      const response = await fetch(`/api/documents/${docId}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: editor.getHTML(),
        }),
      });
      
      if (response.ok) {
        console.log('Document saved');
      }
    } catch (error) {
      console.error('Failed to save document:', error);
    }
  }, [editor, docId]);

  return (
    <div className="flex h-screen bg-background">
      {/* Main Editor */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-20 p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-xl font-semibold text-foreground truncate">
                {docId}
              </h1>
            </div>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200 font-medium shadow-sm hover:shadow-md"
            >
              Save Document
            </button>
          </div>
          {editor && (
            <div className="bg-background rounded-lg p-1">
              <Toolbar editor={editor} />
            </div>
          )}
        </div>

        {/* Editor Content */}
        <div className="flex-1 overflow-auto p-8 bg-gradient-to-br from-background via-background to-secondary/5">
          <Card className="max-w-4xl mx-auto min-h-full bg-card shadow-lg">
            {editor && (
              <>
                <AIRewriteToolbar editor={editor} />
                <EditorContent
                  editor={editor}
                  className="editor-content p-8"
                />
              </>
            )}
          </Card>
        </div>
      </div>

      {/* Presence Panel */}
      <div className="w-72 border-l border-border bg-card/50 backdrop-blur-sm overflow-hidden flex flex-col">
        <PresencePanel users={connectedUsers} />
      </div>
    </div>
  );
}
