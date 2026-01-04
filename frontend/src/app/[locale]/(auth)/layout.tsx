'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTheme } from 'next-themes';
import { Sun, Moon, ArrowRight, ArrowLeft, Sparkles, UserPlus, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  // ALL HOOKS MUST BE CALLED FIRST (Rules of Hooks)
  const router = useRouter();
  const pathname = usePathname();
  const { login, register } = useAuth();
  const { theme, setTheme } = useTheme();
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Determine which form to show based on pathname
  useEffect(() => {
    setMounted(true);
    if (pathname.includes('sign-up')) {
      setIsSignUp(true);
    } else {
      setIsSignUp(false);
    }
  }, [pathname]);

  const handleModeChange = (showSignUp: boolean) => {
    setIsSignUp(showSignUp);

    // Update URL without full page reload
    const newPath = showSignUp ? '/sign-up' : '/sign-in';
    router.push(newPath, { scroll: false });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Get username and password from the form directly
    const form = e.currentTarget;
    const username = (form.querySelector('#auth-username') as HTMLInputElement)?.value ||
                     (form.querySelector('#signup-username') as HTMLInputElement)?.value;
    const password = (form.querySelector('#auth-password') as HTMLInputElement)?.value ||
                     (form.querySelector('#signup-password') as HTMLInputElement)?.value;

    try {
      if (isSignUp) {
        await register({ email: username, password });
      } else {
        await login({ username, password });
      }
    } catch (error) {
      // Error handled by toast in AuthContext
    } finally {
      setLoading(false);
    }
  };

  // Animation variants for sliding forms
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

  // Overlay panel variants for parallax effect
  const overlayVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '-100%' : '100%',
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      x: direction < 0 ? '-100%' : '100%',
      opacity: 0
    })
  };

  const [direction, setDirection] = useState(0);

  const toggleMode = () => {
    setDirection(isSignUp ? -1 : 1);
    handleModeChange(!isSignUp);
  };

  // EARLY RETURN MUST COME AFTER ALL HOOKS AND HANDLERS
  if (!mounted) {
    return null; // Prevent hydration mismatch
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800 relative overflow-hidden">
      {/* Background gradient circles for visual interest */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 blur-3xl" />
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

      {/* Main Auth Container */}
      <div className="relative w-full max-w-5xl mx-4 z-10">
        <div className="relative bg-white dark:bg-slate-800/50 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden min-h-[600px]">
          <div className="flex flex-col lg:flex-row h-full">

            {/* Left Gradient Panel - Welcome/Join Us - Hidden on mobile, visible on desktop */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-500 to-purple-600 relative overflow-hidden">
              {/* Overlay background patterns */}
              <div className="absolute inset-0">
                <div className="absolute top-0 left-0 w-full h-full opacity-10">
                  <div className="absolute top-10 left-10 w-32 h-32 border border-white/30 rounded-full" />
                  <div className="absolute bottom-10 right-10 w-48 h-48 border border-white/30 rounded-full" />
                  <div className="absolute top-1/2 left-1/2 w-24 h-24 border border-white/20 rounded-full transform -translate-x-1/2 -translate-y-1/2" />
                </div>
              </div>

              <AnimatePresence mode="wait" custom={direction}>
                {isSignUp ? (
                  <motion.div
                    key="signup-overlay"
                    custom={direction}
                    variants={overlayVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      damping: 25
                    }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-12 text-white"
                  >
                    <Sparkles className="w-16 h-16 mb-6 text-white/90" />
                    <h2 className="text-4xl font-bold mb-4 text-center">Join Us Today!</h2>
                    <p className="text-lg text-white/90 text-center leading-relaxed">
                      Create your account and start managing your tasks with our powerful AI-powered platform.
                    </p>
                    <Button
                      variant="ghost"
                      onClick={toggleMode}
                      className="mt-8 bg-white/20 hover:bg-white/30 text-white border border-white/30 rounded-xl px-8 py-3 font-semibold transition-all duration-300 hover:scale-105"
                    >
                      <ArrowLeft className="mr-2 h-5 w-5" />
                      Back to Sign In
                    </Button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="signin-overlay"
                    custom={direction}
                    variants={overlayVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      damping: 25
                    }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-12 text-white"
                  >
                    <LogIn className="w-16 h-16 mb-6 text-white/90" />
                    <h2 className="text-4xl font-bold mb-4 text-center">Welcome Back!</h2>
                    <p className="text-lg text-white/90 text-center leading-relaxed">
                      Sign in to access your dashboard and continue where you left off with your tasks.
                    </p>
                    <Button
                      variant="ghost"
                      onClick={toggleMode}
                      className="mt-8 bg-white/20 hover:bg-white/30 text-white border border-white/30 rounded-xl px-8 py-3 font-semibold transition-all duration-300 hover:scale-105"
                    >
                      Create Account
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Side - Forms Container */}
            <div className="flex-1 p-8 lg:p-12 relative overflow-hidden">
              <AnimatePresence mode="wait" custom={direction}>
                {isSignUp ? (
                  <motion.form
                    key="signup"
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
                    onSubmit={handleSubmit}
                    className="absolute inset-0 p-8 lg:p-12 flex flex-col justify-center"
                  >
                    <div className="mb-8">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                          <UserPlus className="h-5 w-5 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Sign Up</h1>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400">
                        Create your account and start organizing your tasks
                      </p>
                    </div>

                    <div className="space-y-5">
                      <div className="flex flex-col space-y-2">
                        <Label htmlFor="signup-username" className="text-gray-700 dark:text-gray-300">
                          Email Address
                        </Label>
                        <Input
                          id="signup-username"
                          name="username"
                          type="email"
                          placeholder="name@example.com"
                          required
                          className="h-12 text-base border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm focus:border-indigo-500 dark:focus:border-purple-500 focus:ring-indigo-500/20 dark:focus:ring-purple-500/20"
                        />
                      </div>

                      <div className="flex flex-col space-y-2">
                        <Label htmlFor="signup-password" className="text-gray-700 dark:text-gray-300">
                          Password
                        </Label>
                        <Input
                          id="signup-password"
                          name="password"
                          type="password"
                          placeholder="Create a strong password"
                          required
                          className="h-12 text-base border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm focus:border-indigo-500 dark:focus:border-purple-500 focus:ring-indigo-500/20 dark:focus:ring-purple-500/20"
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full h-12 mt-8 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold text-base rounded-xl shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/40 hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Creating Account...' : (
                        <>
                          Create Account
                          <ArrowRight className="ml-2 h-5 w-5" />
                        </>
                      )}
                    </Button>

                    <div className="text-center mt-6">
                      <p className="text-gray-600 dark:text-gray-400">
                        Already have an account?{' '}
                        <button
                          type="button"
                          onClick={toggleMode}
                          className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold transition-colors"
                        >
                          Sign In
                        </button>
                      </p>
                    </div>
                  </motion.form>
                ) : (
                  <motion.form
                    key="signin"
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
                    onSubmit={handleSubmit}
                    className="absolute inset-0 p-8 lg:p-12 flex flex-col justify-center"
                  >
                    <div className="mb-8">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                          <LogIn className="h-5 w-5 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Sign In</h1>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400">
                        Welcome back! Please sign in to continue
                      </p>
                    </div>

                    <div className="space-y-5">
                      <div className="flex flex-col space-y-2">
                        <Label htmlFor="auth-username" className="text-gray-700 dark:text-gray-300">
                          Email Address
                        </Label>
                        <Input
                          id="auth-username"
                          name="username"
                          type="email"
                          placeholder="name@example.com"
                          required
                          className="h-12 text-base border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm focus:border-indigo-500 dark:focus:border-purple-500 focus:ring-indigo-500/20 dark:focus:ring-purple-500/20"
                        />
                      </div>

                      <div className="flex flex-col space-y-2">
                        <Label htmlFor="auth-password" className="text-gray-700 dark:text-gray-300">
                          Password
                        </Label>
                        <Input
                          id="auth-password"
                          name="password"
                          type="password"
                          placeholder="Enter your password"
                          required
                          className="h-12 text-base border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm focus:border-indigo-500 dark:focus:border-purple-500 focus:ring-indigo-500/20 dark:focus:ring-purple-500/20"
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full h-12 mt-8 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold text-base rounded-xl shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/40 hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Signing In...' : (
                        <>
                          Sign In
                          <ArrowRight className="ml-2 h-5 w-5" />
                        </>
                      )}
                    </Button>

                    <div className="text-center mt-6">
                      <p className="text-gray-600 dark:text-gray-400">
                        Don't have an account?{' '}
                        <button
                          type="button"
                          onClick={toggleMode}
                          className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold transition-colors"
                        >
                          Sign Up
                        </button>
                      </p>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
