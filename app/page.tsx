'use client';

import { useEffect, useState, useCallback, useRef, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { CollaborativeEditor } from '@/components/CollaborativeEditor';
import { DocumentList } from '@/components/DocumentList';
import { SignInPage, Testimonial } from '@/components/ui/sign-in';
import { AccountCenter } from '@/components/AccountCenter';
import { SignupForm } from '@/components/SignupForm';
import { SplashScreen } from '@/components/SplashScreen';
import { AnimatedThemeToggle } from '@/components/ui/animated-theme-toggle';
import { BackgroundPaths } from '@/components/ui/background-paths';
import AnimatedGradientBackground from '@/components/ui/animated-gradient-background';
import AnimatedGlowingSearchBar from '@/components/ui/animated-glowing-search-bar';
import { GlassCard } from '@/components/ui/glass-card';
import { ThemeContext } from '@/components/ThemeProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Plus, Settings } from 'lucide-react';
import { createAccount, loginAccount, getAccount, updateAccount } from '@/lib/auth';

interface Account {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

export default function Home() {
  const router = useRouter();
  const themeContext = useContext(ThemeContext);
  const splashInitialized = useRef(false);
  const [showSplash, setShowSplash] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);
  const [currentDocId, setCurrentDocId] = useState<string | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [showAccountCenter, setShowAccountCenter] = useState(false);
  const [newDocName, setNewDocName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [joinDocId, setJoinDocId] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showJoinDialog, setShowJoinDialog] = useState(false);
  const [signInError, setSignInError] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [signupError, setSignupError] = useState('');
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Only initialize splash once per page load
    if (!splashInitialized.current) {
      splashInitialized.current = true;
      // Splash is shown by default, no additional setup needed
    }
    
    // Get docId from URL query parameters on client side only
    const params = new URLSearchParams(window.location.search);
    const docId = params.get('docId');
    if (docId) {
      setCurrentDocId(docId);
    }

    // Load saved account from localStorage
    const savedAccountId = localStorage.getItem('accountId');
    if (savedAccountId) {
      getAccount(savedAccountId).then(savedAccount => {
        if (savedAccount) {
          setAccount(savedAccount as Account);
        } else {
          localStorage.removeItem('accountId');
        }
      });
    }
    
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
  }, [mounted]);

  useEffect(() => {
    if (!themeContext) return;
    setIsDarkMode(themeContext.theme === 'dark');
  }, [themeContext?.theme]);

  const handleSignInSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSignInError('');
    setIsSigningIn(true);
    
    try {
      const formData = new FormData(event.currentTarget);
      const email = formData.get('email') as string;
      const password = formData.get('password') as string;

      if (!email || !password) {
        setSignInError('Please enter both email and password');
        setIsSigningIn(false);
        return;
      }

      const loggedInAccount = await loginAccount(email, password);
      
      if (!loggedInAccount) {
        setSignInError('Account not found or invalid credentials');
        setIsSigningIn(false);
        return;
      }

      setAccount(loggedInAccount as Account);
      setShowWelcome(true);
      localStorage.setItem('accountId', loggedInAccount.id);
    } catch (error: any) {
      console.error('Sign in error:', error);
      setSignInError(error?.message || 'An error occurred during sign in');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleSignIn = async () => {
    // Prevent multiple simultaneous requests
    if (isGoogleSigningIn) {
      return;
    }

    setIsGoogleSigningIn(true);
    setSignInError('');

    try {
      const { auth, googleProvider } = await import('@/lib/firebase');
      
      if (!auth || !googleProvider) {
        setSignInError("Firebase configuration is missing in .env.local.");
        setIsGoogleSigningIn(false);
        return;
      }

      const { signInWithPopup } = await import('firebase/auth');
      
      try {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;
        
        // Check if user exists in our DB, if not create one
        let account = await getAccount(user.uid);
        if (!account) {
          // Creating account with google UID as password placeholder since we rely on Firebase
          const email = user.email || `${user.uid}@google.com`;
          const name = user.displayName || email.split('@')[0];
          account = await createAccount(email, user.uid, name);
        }
        
        if (account) {
          setAccount(account as Account);
          setShowWelcome(true);
          localStorage.setItem('accountId', account.id);
        }
      } catch (authError: any) {
        // Handle specific Firebase auth errors
        if (authError?.code === 'auth/cancelled-popup-request') {
          console.log("Sign-in popup was cancelled by user or another popup is already open");
          setSignInError("Sign-in was cancelled. Please try again.");
        } else if (authError?.code === 'auth/popup-blocked') {
          setSignInError("Popup was blocked by browser. Please allow popups and try again.");
        } else if (authError?.code === 'auth/popup-closed-by-user') {
          console.log("User closed the sign-in popup");
          setSignInError("Sign-in popup was closed.");
        } else {
          console.error("Google Sign In Error:", authError);
          setSignInError(authError?.message || "Google sign-in failed. Please try again.");
        }
      }
    } catch (error: any) {
      console.error("Firebase import error:", error);
      setSignInError("Failed to initialize sign-in. Please try again.");
    } finally {
      setIsGoogleSigningIn(false);
    }
  };

  const handleResetPassword = () => {
    console.log("Reset Password clicked");
    // TODO: Implement password reset flow
  };

  const handleCreateAccount = () => {
    setSignupError('');
    setShowSignup(true);
  };

  const handleSignupSubmit = async (email: string, password: string, name: string) => {
    setIsSigningUp(true);
    setSignupError('');
    
    try {
      const newAccount = await createAccount(email, password, name);
      if (!newAccount) {
        setSignupError('An account with this email already exists.');
        setIsSigningUp(false);
        return;
      }
      
      setAccount(newAccount as Account);
      setShowWelcome(true);
      localStorage.setItem('accountId', newAccount.id);
    } catch (error) {
      console.error('Signup error:', error);
      setSignupError('Failed to create account. Please try again.');
    } finally {
      setIsSigningUp(false);
    }
  };

  const handleLogout = () => {
    setAccount(null);
    setShowAccountCenter(false);
    localStorage.removeItem('accountId');
  };

  const handleUpdateName = async (newName: string) => {
    if (account) {
      const updated = await updateAccount(account.id, { name: newName });
      if (updated) {
        setAccount(updated as Account);
      }
    }
  };

  const handleCreateDocument = async () => {
    const trimmedName = newDocName.trim();
    if (!trimmedName) {
      alert('Please enter a document name');
      return;
    }
    
    setIsCreating(true);
    try {
      const response = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmedName, userId: account?.id }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        alert(`Error: ${error.error}`);
        setIsCreating(false);
        return;
      }
      
      const doc = await response.json();
      setNewDocName('');
      setCurrentDocId(doc.id);
      router.push(`?docId=${doc.id}`);
    } catch (error) {
      console.error('Failed to create document:', error);
      alert('Failed to create document. Please try again.');
      setIsCreating(false);
    }
  };

  const handleSearchDocument = async () => {
    const trimmedQuery = searchQuery.trim();
    if (!trimmedQuery) {
      alert('Please enter a document name or ID to search');
      return;
    }
    
    setIsSearching(true);
    try {
      const response = await fetch(`/api/documents?search=${encodeURIComponent(trimmedQuery)}`);
      
      if (!response.ok) {
        alert('Document not found');
        setIsSearching(false);
        return;
      }
      
      const doc = await response.json();
      setSearchQuery('');
      setCurrentDocId(doc.id);
      router.push(`?docId=${doc.id}`);
    } catch (error) {
      console.error('Failed to search document:', error);
      alert('Failed to search document. Please try again.');
      setIsSearching(false);
    }
  };

  const handleJoinDocument = async () => {
    const trimmedId = joinDocId.trim();
    if (!trimmedId) {
      alert('Please enter a document ID');
      return;
    }

    try {
      const response = await fetch(`/api/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ joinId: trimmedId, userId: account?.id }),
      });
      
      if (!response.ok) {
        alert('Document not found');
        return;
      }
      
      const doc = await response.json();
      setJoinDocId('');
      setShowJoinDialog(false);
      setCurrentDocId(trimmedId);
      router.push(`?docId=${trimmedId}`);
    } catch (error) {
      console.error('Failed to join document:', error);
      alert('Failed to join document. Please try again.');
    }
  };

  const handleGoBack = () => {
    setCurrentDocId(null);
    router.push('/');
  };

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  // Splash screen
  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  // Authentication screen
  if (!account) {
    if (showSignup) {
      return (
        <div className="min-h-screen bg-background flex text-foreground items-center justify-center p-8 font-geist">
          <div className="w-full max-w-md bg-card/40 dark:bg-zinc-800/40 backdrop-blur-xl border border-border p-8 rounded-3xl">
            <SignupForm
              onSignup={handleSignupSubmit}
              onSwitchToLogin={() => setShowSignup(false)}
              isLoading={isSigningUp}
              error={signupError}
            />
          </div>
        </div>
      );
    }

    const sampleTestimonials: Testimonial[] = [];

    return (
      <div className="bg-background text-foreground">
        <SignInPage
          title={<span className="font-light text-foreground tracking-tighter">Welcome to <span className="font-semibold">Cursora</span></span>}
          description="Access your account and continue collaborating in real-time"
          heroImageSrc="https://images.unsplash.com/photo-1642615835477-d303d7dc9ee9?w=2160&q=80"
          testimonials={sampleTestimonials}
          onSignIn={handleSignInSubmit}
          onGoogleSignIn={handleGoogleSignIn}
          onResetPassword={handleResetPassword}
          onCreateAccount={handleCreateAccount}
          error={signInError}
          isGoogleSigningIn={isGoogleSigningIn}
          isSigningIn={isSigningIn}
        />
      </div>
    );
  }

  // Welcome screen after login
  if (account && showWelcome) {
    return (
      <BackgroundPaths
        title={`Welcome ${account.name}`}
        onContinue={() => setShowWelcome(false)}
      />
    );
  }

  // Account center view
  if (showAccountCenter) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-8 py-4 flex items-center justify-between">
            <Button
              onClick={() => setShowAccountCenter(false)}
              variant="ghost"
              className="gap-2"
            >
              <ArrowLeft size={18} />
              Back to Documents
            </Button>
            {/* <AnimatedThemeToggle /> */}
          </div>
        </div>
        <div className="max-w-2xl mx-auto p-8">
          <AccountCenter
            account={account}
            onLogout={handleLogout}
            onUpdateName={handleUpdateName}
          />
        </div>
      </div>
    );
  }

  // Editor view
  if (currentDocId) {
    return (
      <div className="flex flex-col h-screen">
        <div className="border-b border-border bg-card p-4 flex items-center justify-between">
          <Button
            onClick={handleGoBack}
            variant="ghost"
            className="gap-2"
          >
            <ArrowLeft size={18} />
            Back to Documents
          </Button>
          <div className="flex items-center gap-2">
            {/* <AnimatedThemeToggle /> */}
            <Button
              onClick={() => setShowAccountCenter(true)}
              variant="ghost"
              size="sm"
              className="gap-2"
            >
              <Settings size={18} />
              Account
            </Button>
          </div>
        </div>
        <CollaborativeEditor docId={currentDocId} userName={account.name} />
      </div>
    );
  }

  // Document list view
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 relative">
      {/* Fixed Animated Gradient Background */}
      {mounted && (
        <div className="fixed inset-0 overflow-hidden z-0">
          <AnimatedGradientBackground
            startingGap={125}
            breathing={true}
            animationSpeed={0.02}
            breathingRange={5}
            topOffset={0}
            isDarkMode={isDarkMode}
            gradientColors={[
              "#ffffff",
              "#60a5fa",
              "#a78bfa",
              "#ec4899",
              "#f43f5e",
              "#f97316",
              "#eab308"
            ]}
            darkGradientColors={[
              "#1a1a2e",
              "#0066ff",
              "#7c3aed",
              "#db2777",
              "#ea580c",
              "#f59e0b",
              "#84cc16"
            ]}
            containerClassName="blur-3xl opacity-50 dark:opacity-40"
          />
        </div>
      )}

      {/* Top Navigation */}
      <div className="border-b border-border bg-slate-950 backdrop-blur-sm fixed top-0 left-0 right-0 z-50">
        <div className="max-w-6xl mx-auto px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Collaborative Editor</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground">
              Welcome, <span className="font-semibold text-foreground">{account.name}</span>
            </div>
            {/* Theme toggle removed for dark-mode only 
            <AnimatedThemeToggle /> */}
            <Button
              onClick={() => setShowAccountCenter(true)}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <Settings size={16} />
              Account
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-8 pt-24 relative z-10">
        {/* Header Section */}
        <div className="mb-16">
          <h2 className="text-5xl font-bold text-foreground mb-4">
            Your Documents
          </h2>
          <p className="text-lg text-muted-foreground">
            Create and edit documents in real-time with instant collaboration
          </p>
        </div>

        {/* Create New Document Card */}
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
          className="p-10 mb-16"
        >
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">
                Search Documents
              </h3>
              <p className="text-sm text-slate-500 dark:text-gray-300">
                Search, create, or join documents to collaborate with your team
              </p>
            </div>
            <div className="space-y-3">
              <div>
                <AnimatedGlowingSearchBar
                  placeholder="Search documents by name or ID..."
                  value={searchQuery}
                  onChange={(e) => {
                    const value = e.target.value;
                    setSearchQuery(value);
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSearchDocument();
                    }
                  }}
                />
              </div>
              <div className="flex gap-4 flex-col sm:flex-row">
                <Button
                  onClick={handleSearchDocument}
                  disabled={!searchQuery.trim() || isSearching}
                  className="flex-1 gap-2 px-6 py-6 text-base font-semibold bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 dark:from-blue-600 dark:to-blue-700 dark:hover:from-blue-500 dark:hover:to-blue-600 transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl hover:shadow-blue-500/40 disabled:hover:scale-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  size="lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  {isSearching ? 'Searching...' : 'Search'}
                </Button>
                <Button
                  onClick={() => setShowCreateDialog(true)}
                  className="flex-1 gap-2 px-6 py-6 text-base font-semibold bg-gradient-to-br from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 dark:from-green-600 dark:to-green-700 dark:hover:from-green-500 dark:hover:to-green-600 transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl hover:shadow-green-500/40"
                  size="lg"
                >
                  <Plus size={20} />
                  Create Document
                </Button>
                <Button
                  onClick={() => setShowJoinDialog(true)}
                  className="flex-1 gap-2 px-6 py-6 text-base font-semibold bg-gradient-to-br from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 dark:from-purple-600 dark:to-purple-700 dark:hover:from-purple-500 dark:hover:to-purple-600 transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl hover:shadow-purple-500/40"
                  size="lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2m0 0v-8m0 8H3m0 0h18" /></svg>
                  Join Document
                </Button>
              </div>

              {/* Create Document Dialog */}
              {showCreateDialog && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
                  <div className="bg-white/10 dark:bg-black/40 border border-white/20 dark:border-white/10 rounded-3xl p-8 w-full max-w-md shadow-2xl backdrop-blur-2xl">
                    <h3 className="text-2xl font-bold text-white mb-6">Create New Document</h3>
                    <input
                      type="text"
                      placeholder="Enter document name..."
                      value={newDocName}
                      onChange={(e) => setNewDocName(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleCreateDocument();
                        }
                      }}
                      className="w-full bg-white/20 dark:bg-black/20 border border-white/30 dark:border-white/10 rounded-xl px-5 py-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-green-500/50 mb-6 transition-all"
                      autoFocus
                    />
                    <div className="flex gap-4">
                      <Button
                        onClick={() => {
                          setShowCreateDialog(false);
                          setNewDocName('');
                        }}
                        variant="outline"
                        className="flex-1 py-6 border-white/20 text-white bg-transparent hover:bg-white/10 dark:hover:bg-white/5"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={async () => {
                          await handleCreateDocument();
                          setShowCreateDialog(false);
                        }}
                        disabled={!newDocName.trim() || isCreating}
                        className="flex-1 gap-2 py-6 text-base font-semibold bg-gradient-to-br from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 text-white shadow-lg hover:shadow-green-500/25 border-none"
                      >
                        <Plus size={20} />
                        {isCreating ? 'Creating...' : 'Create'}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Join Document Dialog */}
              {showJoinDialog && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
                  <div className="bg-white/10 dark:bg-black/40 border border-white/20 dark:border-white/10 rounded-3xl p-8 w-full max-w-md shadow-2xl backdrop-blur-2xl">
                    <h3 className="text-2xl font-bold text-white mb-6">Join Document</h3>
                    <input
                      type="text"
                      placeholder="Enter document ID..."
                      value={joinDocId}
                      onChange={(e) => setJoinDocId(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleJoinDocument();
                        }
                      }}
                      className="w-full bg-white/20 dark:bg-black/20 border border-white/30 dark:border-white/10 rounded-xl px-5 py-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500/50 mb-6 transition-all"
                      autoFocus
                    />
                    <div className="flex gap-4">
                      <Button
                        onClick={() => {
                          setShowJoinDialog(false);
                          setJoinDocId('');
                        }}
                        variant="outline"
                        className="flex-1 py-6 border-white/20 text-white bg-transparent hover:bg-white/10 dark:hover:bg-white/5"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleJoinDocument}
                        disabled={!joinDocId.trim()}
                        className="flex-1 gap-2 py-6 text-base font-semibold bg-gradient-to-br from-purple-500 to-purple-600 hover:from-purple-400 hover:to-purple-500 text-white shadow-lg hover:shadow-purple-500/25 border-none"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2m0 0v-8m0 8H3m0 0h18" /></svg>
                        Join
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </GlassCard>

        {/* Documents List */}
        <div>
          <DocumentList userName={account.name} userId={account.id} onSelectDocument={setCurrentDocId} />
        </div>
      </div>
    </div>
  );
}
