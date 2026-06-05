'use client';

import { useState, useEffect } from 'react';
import { Users } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface User {
  user: {
    name: string;
    color: string;
    status?: 'online' | 'offline' | 'idle';
  };
  cursor?: {
    anchor: number;
    head: number;
  };
}

interface PresencePanelProps {
  users: User[];
}

export function PresencePanel({ users }: PresencePanelProps) {
  const [displayUsers, setDisplayUsers] = useState<any[]>([]);

  useEffect(() => {
    // Remove duplicates and maintain order
    const seen = new Set<string>();
    const uniqueUsers = users.filter((user) => {
      if (!user.user?.name) return false;
      if (seen.has(user.user.name)) return false;
      seen.add(user.user.name);
      return true;
    });
    setDisplayUsers(uniqueUsers);
  }, [users]);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-border p-4 bg-gradient-to-r from-card to-card/50">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <Users size={16} className="text-primary" />
          </div>
          <h2 className="font-semibold text-foreground">Collaborators</h2>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground">
            {displayUsers.filter(u => u.user?.status !== 'offline').length} online
          </p>
          <div className="flex gap-1">
            {displayUsers.slice(0, 3).map((user, i) => (
              <div
                key={i}
                className="w-5 h-5 rounded-full border-2 border-card"
                style={{ backgroundColor: user.user?.color }}
                title={user.user?.name}
              />
            ))}
            {displayUsers.length > 3 && (
              <div className="w-5 h-5 rounded-full border-2 border-card bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                +{displayUsers.length - 3}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Users List */}
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {displayUsers.length === 0 ? (
            <div className="text-center py-12 px-2">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-secondary mb-2">
                <Users size={18} className="text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground">Waiting for collaborators...</p>
            </div>
          ) : (
            displayUsers.map((userState, index) => (
              <div
                key={`${userState.user.name}-${index}`}
                className="flex items-center gap-2.5 p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 transition-colors duration-150"
              >
                {/* Color Indicator */}
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0 ring-2 ring-offset-2 ring-offset-card ring-opacity-30"
                  style={{ 
                    backgroundColor: userState.user.color,
                    '--tw-ring-color': userState.user.color
                  } as React.CSSProperties}
                  title={`Color: ${userState.user.color}`}
                />

                {/* User Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {userState.user.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {userState.user.status === 'offline' 
                      ? 'Offline' 
                      : userState.user.status === 'idle'
                      ? 'Idle'
                      : userState.cursor
                      ? 'Editing'
                      : 'Active'}
                  </p>
                </div>

                {/* Status Indicator */}
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  userState.user.status === 'offline'
                    ? 'bg-gray-500' // offline color
                    : userState.user.status === 'idle'
                    ? 'bg-yellow-500' // idle color
                    : 'bg-green-500 animate-pulse' // active color
                }`} />
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="border-t border-border p-3 bg-secondary/20 text-center">
        <p className="text-xs text-muted-foreground">
          Cursor colors sync in real-time
        </p>
      </div>
    </div>
  );
}
