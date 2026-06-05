'use client';

import { useState } from 'react';
import { Editor } from '@tiptap/react';
import { Button } from '@/components/ui/button';
import RewriteDialog from './RewriteDialog';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  Code,
  Undo2,
  Redo2,
  Eraser,
  AlignLeft,
  AlignCenter,
  AlignRight,
  CodeSquare,
  ChevronDown,
  Sparkles,
} from 'lucide-react';

interface ToolbarProps {
  editor: Editor | null;
}

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
  { value: 'csharp', label: 'C#' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'sql', label: 'SQL' },
  { value: 'bash', label: 'Bash' },
  { value: 'json', label: 'JSON' },
  { value: 'xml', label: 'XML' },
  { value: 'yaml', label: 'YAML' },
  { value: 'markdown', label: 'Markdown' },
];

export function Toolbar({ editor }: ToolbarProps) {
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [showRewriteDialog, setShowRewriteDialog] = useState(false);
  const [selectedText, setSelectedText] = useState('');

  if (!editor) return null;

  const insertCodeBlock = (language: string) => {
    setSelectedLanguage(language);
    editor
      .chain()
      .focus()
      .setCodeBlock({ language })
      .run();
    setShowLanguageDropdown(false);
  };

  const handleRewriteClick = () => {
    const { from, to } = editor.state.selection;
    const text = editor.state.doc.textBetween(from, to, ' ');
    
    if (!text.trim()) {
      alert('Please select some text to rewrite');
      return;
    }
    
    setSelectedText(text);
    setShowRewriteDialog(true);
  };

  const handleRewriteComplete = (rewrittenText: string) => {
    const { from, to } = editor.state.selection;
    editor
      .chain()
      .focus()
      .deleteRange({ from, to })
      .insertContent(rewrittenText)
      .run();
    setShowRewriteDialog(false);
    setSelectedText('');
  };

  const toolbarItems = [
    // Basic Formatting
    {
      icon: Bold,
      action: () => editor.chain().focus().toggleBold().run(),
      isActive: editor.isActive('bold'),
      label: 'Bold (Ctrl+B)',
      key: 'bold',
      shortcut: 'Ctrl+B',
    },
    {
      icon: Italic,
      action: () => editor.chain().focus().toggleItalic().run(),
      isActive: editor.isActive('italic'),
      label: 'Italic (Ctrl+I)',
      key: 'italic',
      shortcut: 'Ctrl+I',
    },
    {
      icon: UnderlineIcon,
      action: () => editor.chain().focus().toggleUnderline().run(),
      isActive: editor.isActive('underline'),
      label: 'Underline (Ctrl+U)',
      key: 'underline',
      shortcut: 'Ctrl+U',
    },
    { key: 'divider1' },
    
    // Headings
    {
      icon: Heading1,
      action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      isActive: editor.isActive('heading', { level: 1 }),
      label: 'Heading 1',
      key: 'h1',
    },
    {
      icon: Heading2,
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      isActive: editor.isActive('heading', { level: 2 }),
      label: 'Heading 2',
      key: 'h2',
    },
    {
      icon: Heading3,
      action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      isActive: editor.isActive('heading', { level: 3 }),
      label: 'Heading 3',
      key: 'h3',
    },
    { key: 'divider2' },
    
    // Lists
    {
      icon: List,
      action: () => editor.chain().focus().toggleBulletList().run(),
      isActive: editor.isActive('bulletList'),
      label: 'Bullet List',
      key: 'bullet',
    },
    {
      icon: ListOrdered,
      action: () => editor.chain().focus().toggleOrderedList().run(),
      isActive: editor.isActive('orderedList'),
      label: 'Ordered List',
      key: 'ordered',
    },
    { key: 'divider3' },
    
    // Block Elements
    {
      icon: Quote,
      action: () => editor.chain().focus().toggleBlockquote().run(),
      isActive: editor.isActive('blockquote'),
      label: 'Blockquote',
      key: 'quote',
    },
    {
      icon: CodeSquare,
      action: () => setShowLanguageDropdown(!showLanguageDropdown),
      isActive: editor.isActive('codeBlock'),
      label: 'Code Block with Language Selection',
      key: 'codeblock',
      isDropdown: true,
    },
    {
      icon: Code,
      action: () => editor.chain().focus().toggleCode().run(),
      isActive: editor.isActive('code'),
      label: 'Inline Code',
      key: 'code',
    },
    { key: 'divider4' },
    
    // Text Alignment
    {
      icon: AlignLeft,
      action: () => editor.chain().focus().setTextAlign('left').run(),
      isActive: editor.isActive({ textAlign: 'left' }),
      label: 'Align Left',
      key: 'align-left',
    },
    {
      icon: AlignCenter,
      action: () => editor.chain().focus().setTextAlign('center').run(),
      isActive: editor.isActive({ textAlign: 'center' }),
      label: 'Align Center',
      key: 'align-center',
    },
    {
      icon: AlignRight,
      action: () => editor.chain().focus().setTextAlign('right').run(),
      isActive: editor.isActive({ textAlign: 'right' }),
      label: 'Align Right',
      key: 'align-right',
    },
    { key: 'divider5' },
    
    // Clear Formatting
    {
      icon: Eraser,
      action: () => editor.chain().focus().clearNodes().run(),
      label: 'Clear Formatting',
      key: 'clear',
    },
    { key: 'divider6' },
    
    // AI Rewrite
    {
      icon: Sparkles,
      action: handleRewriteClick,
      label: 'Rewrite with AI',
      key: 'rewrite',
    },
    { key: 'divider7' },
    
    // Undo / Redo
    {
      icon: Undo2,
      action: () => editor.chain().focus().undo().run(),
      label: 'Undo (Ctrl+Z)',
      key: 'undo',
      shortcut: 'Ctrl+Z',
    },
    {
      icon: Redo2,
      action: () => editor.chain().focus().redo().run(),
      label: 'Redo (Ctrl+Y)',
      key: 'redo',
      shortcut: 'Ctrl+Y',
    },
  ];

  return (
    <>
      <div className="flex flex-wrap gap-1.5 p-2 items-center bg-gradient-to-r from-background to-secondary/10 rounded-lg relative">
        {toolbarItems.map((item) => {
          if (item.key.startsWith('divider')) {
            return (
              <div
                key={item.key}
                className="w-px bg-border/50 mx-0.5 h-6"
              />
            );
          }

          if (item.key === 'codeblock') {
            const IconComponent = item.icon;
            const isActive = item.isActive || false;
            
            return (
              <div key={item.key} className="relative">
                <button
                  onClick={item.action}
                  className={`p-2 rounded-md transition-all duration-150 flex items-center justify-center gap-1 relative group ${
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-foreground hover:bg-secondary/50 hover:shadow-sm'
                  }`}
                  title={item.label}
                  type="button"
                >
                  {IconComponent && <IconComponent size={18} strokeWidth={2} />}
                  <ChevronDown size={14} strokeWidth={2.5} />
                  <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-foreground text-background text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    {item.label}
                  </span>
                </button>
                
                {/* Language Dropdown */}
                {showLanguageDropdown && (
                  <div className="absolute top-full left-0 mt-1 bg-background border border-border rounded-lg shadow-lg z-50 min-w-max">
                    <div className="p-2 max-h-64 overflow-y-auto">
                      {LANGUAGES.map((lang) => (
                        <button
                          key={lang.value}
                          onClick={() => insertCodeBlock(lang.value)}
                          className={`w-full text-left px-3 py-2 rounded-md text-sm transition-all duration-150 ${
                            selectedLanguage === lang.value
                              ? 'bg-primary text-primary-foreground'
                              : 'text-foreground hover:bg-secondary/50'
                          }`}
                          type="button"
                        >
                          {lang.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          }

          const IconComponent = item.icon;
          const isActive = item.isActive || false;
          
          return (
            <button
              key={item.key}
              onClick={item.action}
              className={`p-2 rounded-md transition-all duration-150 flex items-center justify-center relative group ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-foreground hover:bg-secondary/50 hover:shadow-sm'
              }`}
              title={item.label}
              type="button"
            >
              {IconComponent && <IconComponent size={18} strokeWidth={2} />}
              <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-foreground text-background text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
      
      {/* Rewrite Dialog */}
      <RewriteDialog
        isOpen={showRewriteDialog}
        onClose={() => setShowRewriteDialog(false)}
        selectedText={selectedText}
        onRewriteComplete={handleRewriteComplete}
      />
    </>
  );
}
