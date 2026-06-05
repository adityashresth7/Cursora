'use client';

import { useEffect, useState, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GlowCard } from '@/components/ui/spotlight-card';
import { GlassCard } from '@/components/ui/glass-card';
import { ThemeContext } from '@/components/ThemeProvider';
import { FileText, Trash2, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Document {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

interface DocumentListProps {
  userName: string;
  userId: string;
  onSelectDocument: (docId: string) => void;
}

export function DocumentList({ userName, userId, onSelectDocument }: DocumentListProps) {
  const router = useRouter();
  const themeContext = useContext(ThemeContext);
  const isDarkMode = themeContext?.theme === 'dark';
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    
    const loadDocuments = async () => {
      try {
        const response = await fetch(`/api/documents?userId=${userId}`);
        if (response.ok) {
          const docs = await response.json();
          setDocuments(docs);
        }
      } catch (error) {
        // Silently fail if server is down during dev restarts rather than flooding the console
        if (error instanceof TypeError && error.message === 'Failed to fetch') {
          return;
        }
        console.error('Failed to load documents:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDocuments();
    
    // Poll for updates every 5 seconds
    const interval = setInterval(loadDocuments, 5000);
    return () => clearInterval(interval);
  }, [userId]);

  const handleOpenDocument = (docId: string) => {
    onSelectDocument(docId);
    router.push(`?docId=${docId}`);
  };

  const handleDeleteDocument = async (docId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      const response = await fetch(`/api/documents/${docId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setDocuments(documents.filter((doc) => doc.id !== docId));
      }
    } catch (error) {
      console.error('Failed to delete document:', error);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Loading documents...</p>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <GlassCard
        blur={4}
        distortion={40}
        flexibility={0}
        borderColor="#ffffff"
        borderSize={1}
        borderRadius={30}
        borderOpacity={0.4}
        backgroundColor={isDarkMode ? "#000000" : "#ffffff"}
        backgroundOpacity={isDarkMode ? 0.6 : 0.4}
        innerLightColor="#ffffff"
        innerLightSpread={1}
        innerLightBlur={10}
        innerLightOpacity={0}
        outerLightColor="#ffffff"
        outerLightSpread={1}
        outerLightBlur={10}
        outerLightOpacity={0}
        color="#ffffff"
        chromaticAberration={0}
        onHoverScale={1}
        saturation={100}
        brightness={isDarkMode ? 30 : 100}
        className="py-24 px-12"
      >
        <div className="text-center space-y-6">
          <div className="flex justify-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30">
              <FileText size={40} className="text-blue-400" />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">No documents yet</h3>
            <p className="text-base text-slate-500 dark:text-gray-300 max-w-md mx-auto leading-relaxed">
              Create your first document above to start collaborating with your team in real-time
            </p>
          </div>
          <div className="pt-4">
            <p className="inline-block text-sm text-blue-400 font-medium">✨ Begin your journey now</p>
          </div>
        </div>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {documents.map((doc, index) => (
          <GlowCard 
            key={doc.id}
            glowColor={['yellow', 'pink', 'purple', 'blue'][index % 4] as any}
            customSize={true}
            className="w-full h-80 p-0"
          >
            <Card
              className="hover:shadow-2xl hover:border-primary transition-all duration-300 cursor-pointer h-full group bg-gradient-to-br from-white via-white to-slate-50 dark:from-slate-900 dark:via-black dark:to-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
              onClick={() => handleOpenDocument(doc.id)}
            >
              <CardHeader className="pb-4 space-y-4 flex-1">
                <div className="flex items-start justify-between">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 dark:from-blue-500/20 dark:to-purple-500/20 group-hover:from-blue-500/20 group-hover:to-purple-500/20 dark:group-hover:from-blue-500/30 dark:group-hover:to-purple-500/30 transition-colors">
                    <FileText size={28} className="text-blue-600 dark:text-blue-400" />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => handleDeleteDocument(doc.id, e)}
                    className="h-8 w-8 p-0 bg-black text-white hover:bg-black/80 transition-colors"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
                <div className="space-y-2 flex-1">
                  <CardTitle className="text-lg font-bold break-words line-clamp-3 text-slate-800 dark:text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {doc.name}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-muted-foreground">
                  <Calendar size={14} className="flex-shrink-0 text-blue-600/70 dark:text-blue-400/70" />
                  <span className="truncate">
                    {formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}
                  </span>
                </div>
              </CardContent>
            </Card>
          </GlowCard>
        ))}
      </div>
    </div>
  );
}
