'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Mail, Calendar, LogOut, Edit2, X } from 'lucide-react';

interface Account {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

interface AccountCenterProps {
  account: Account;
  onLogout: () => void;
  onUpdateName?: (newName: string) => void;
}

export function AccountCenter({ account, onLogout, onUpdateName }: AccountCenterProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(account.name);

  const handleSaveName = () => {
    if (newName.trim() && newName !== account.name) {
      onUpdateName?.(newName);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setNewName(account.name);
    setIsEditing(false);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Account Center</h1>
        <p className="text-muted-foreground">Manage your account settings and information</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User size={20} />
            Profile Information
          </CardTitle>
          <CardDescription>Your account details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Name Field */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Full Name</label>
            {isEditing ? (
              <div className="flex gap-2">
                <Input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Enter your name"
                  className="flex-1"
                  autoFocus
                />
                <Button
                  onClick={handleSaveName}
                  size="sm"
                  disabled={!newName.trim() || newName === account.name}
                >
                  Save
                </Button>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  size="sm"
                >
                  <X size={16} />
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <span className="text-foreground font-medium">{account.name}</span>
                <Button
                  onClick={() => setIsEditing(true)}
                  variant="ghost"
                  size="sm"
                  className="gap-2"
                >
                  <Edit2 size={16} />
                  Edit
                </Button>
              </div>
            )}
          </div>

          {/* Email Field */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
              <Mail size={16} />
              Email Address
            </label>
            <div className="p-3 rounded-lg bg-secondary/50">
              <p className="text-foreground">{account.email}</p>
              <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
            </div>
          </div>

          {/* Account Created */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
              <Calendar size={16} />
              Account Created
            </label>
            <div className="p-3 rounded-lg bg-secondary/50">
              <p className="text-foreground">{formatDate(account.createdAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription>Account actions</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={onLogout}
            variant="outline"
            className="gap-2 border-destructive text-destructive hover:bg-destructive/10"
          >
            <LogOut size={18} />
            Sign Out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
