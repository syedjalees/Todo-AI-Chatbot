'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTheme } from 'next-themes';
import { Sun, Moon, ArrowRight, ArrowLeft, Sparkles, UserPlus, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// View states: 'landing' | 'login' | 'signup'
type ViewState = 'landing' | 'login' | 'signup';

export default function LandingPage() {
  // ALL HOOKS MUST BE CALLED FIRST (Rules of Hooks)
  const router = useRouter();
  const locale = useLocale();
  const { login, register } = useAuth();
  const { theme, setTheme } = useTheme();
  const [view, setView] = useState<ViewState>('landing');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [direction, setDirection] = useState(0);

  // Form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Mounted check to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle view transitions
  const goToLogin = () => {
    setDirection(1);
    setView('login');
  };

  const goToSignup = () => {
    setDirection(1);
    setView('signup');
  };

  const goToLanding = () => {
    setDirection(-1);
    setView('landing');
  };

  // Handle auth submissions
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login({ username, password });
      // Redirect handled by useEffect in AuthContext
    } catch (error) {
      // Error handled by toast in AuthContext
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register({ email: username, password });
      // On successful signup, switch to login view instead of redirecting
      setUsername('');
      setPassword('');
      goToLogin();
    } catch (error) {
      // Error handled by toast in AuthContext
    } finally {
      setLoading(false);
    }
  };

  // Animation variants
  const landingVariants = {
    center: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.3 }
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      transition: { duration: 0.2 }
    }
  };

  const formVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0,
      scale: 0.95
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => ({
      x: direction < 0 ? '100%' : '-100%',
      opacity: 0,
      scale: 0.95
    })
  };

  if (!mounted) return null;

  return (
    // FIX: Changed to h-screen and overflow-hidden to keep content in frame at 100% zoom
    <div className="h-screen w-full bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-indigo-900 dark:via-purple-900 dark:to-slate-900 relative overflow-hidden transition-colors duration-300">
      {/* Background gradient circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 blur-3xl" />
        <div className="absolute top-1/2 left-1/4 w-96 h-96 rounded-full bg-gradient-to-br from-pink-400/10 to-indigo-400/10 blur-2xl" />
      </div>

      {/* Theme Toggle */}
      <div className="fixed top-4 right-4 z-50">
        <Button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          variant="ghost"
          className="hover:bg-indigo-100 dark:hover:bg-white/10 hover:text-indigo-600 dark:hover:text-indigo-300 transition-all duration-300 rounded-full"
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>

      <AnimatePresence mode="wait" custom={direction}>
        {view === 'landing' && (
          <motion.div
            key="landing"
            variants={landingVariants}
            initial="center"
            animate="center"
            exit="exit"
            // FIX: Content centering for all zoom levels
            className="absolute inset-0 flex items-center justify-center overflow-y-auto p-4 md:p-8"
          >
            <div className="text-center space-y-4 md:space-y-6 px-4 max-w-3xl py-10">
              {/* Hero Text */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="space-y-3"
              >
                <div className="inline-flex flex-col items-center gap-3 mb-2">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                    <Sparkles className="h-6 w-6 md:h-7 md:w-7 text-white" />
                  </div>
                  {/* FIX: Balanced font sizes for 100% zoom */}
                  <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                    Welcome to TodoApp
                  </h1>
                </div>

                <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 leading-relaxed">
                  The simplest way to manage your daily tasks with AI-powered insights.
                </p>

                <p className="text-sm md:text-base text-gray-600 dark:text-gray-400">
                  Stay organized, boost productivity, and never miss a deadline again.
                </p>
              </motion.div>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-3 justify-center pt-4"
              >
                <Button
                  onClick={goToLogin}
                  size="lg"
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold text-lg rounded-2xl shadow-xl shadow-indigo-500/30 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/40 hover:scale-105 px-8 py-4"
                >
                  Sign In
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>

                <Button
                  onClick={goToSignup}
                  size="lg"
                  variant="outline"
                  className="border-2 border-indigo-500 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 font-semibold text-lg rounded-2xl transition-all duration-300 hover:scale-105 px-8 py-4"
                >
                  Sign Up
                  <UserPlus className="ml-2 h-5 w-5" />
                </Button>
              </motion.div>

              {/* Feature Highlights - Improved Grid Spacing */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-5 pt-8"
              >
                <div className="bg-white/10 dark:bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-gray-200 dark:border-white/20 shadow-sm">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-3 mx-auto">
                    <Sparkles className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-1">AI-Powered</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Smart task suggestions</p>
                </div>

                <div className="bg-white/10 dark:bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-gray-200 dark:border-white/20 shadow-sm">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mb-3 mx-auto">
                    <UserPlus className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-1">Easy to Use</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Intuitive interface</p>
                </div>

                <div className="bg-white/10 dark:bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-gray-200 dark:border-white/20 shadow-sm">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center mb-3 mx-auto">
                    <LogIn className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-1">Secure</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Your data stays protected</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}

        {(view === 'login' || view === 'signup') && (
          <motion.form
            key={view}
            custom={direction}
            variants={formVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30
            }}
            onSubmit={view === 'login' ? handleLogin : handleSignup}
            className="absolute inset-0 flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="w-full max-w-md my-auto p-8 bg-white dark:bg-slate-800/95 backdrop-blur-xl rounded-3xl shadow-2xl relative">
              <Button
                variant="ghost"
                onClick={goToLanding}
                type="button"
                className="absolute top-4 left-4 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
              </Button>

              <div className="mb-6 mt-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                    {view === 'login' ? <LogIn className="h-5 w-5 text-white" /> : <UserPlus className="h-5 w-5 text-white" />}
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {view === 'login' ? 'Sign In' : 'Sign Up'}
                  </h1>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {view === 'login' ? 'Welcome back! Please sign in to continue' : 'Create your account and start organizing your tasks'}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col space-y-2">
                  <Label htmlFor={`${view}-username`} className="text-gray-700 dark:text-gray-300">
                    Email Address
                  </Label>
                  <Input
                    id={`${view}-username`}
                    type="email"
                    placeholder="name@example.com"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="h-12 bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm"
                  />
                </div>

                <div className="flex flex-col space-y-2">
                  <Label htmlFor={`${view}-password`} className="text-gray-700 dark:text-gray-300">
                    Password
                  </Label>
                  <Input
                    id={`${view}-password`}
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-12 bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-70"
                >
                  {loading ? (view === 'login' ? 'Signing In...' : 'Creating Account...') : (
                    <>
                      {view === 'login' ? 'Sign In' : 'Create Account'}
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </>
                  )}
                </Button>
              </div>

              <div className="text-center mt-6">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {view === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
                  <button
                    type="button"
                    onClick={view === 'login' ? goToSignup : goToLogin}
                    className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline transition-colors"
                  >
                    {view === 'login' ? 'Sign Up' : 'Sign In'}
                  </button>
                </p>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}