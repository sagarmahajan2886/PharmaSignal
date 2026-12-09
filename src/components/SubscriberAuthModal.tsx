import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle2, LogOut, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SubscriberAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  darkMode: boolean;
}

export function GoogleLogoIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

export default function SubscriberAuthModal({
  isOpen,
  onClose,
  darkMode,
}: SubscriberAuthModalProps) {
  const {
    subscriber,
    authLoading,
    authError,
    clearAuthError,
    signInWithGoogle,
    signInAsIndividual,
    updateDeliveryPreferences,
    signOut,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [justSignedIn, setJustSignedIn] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setLocalError(null);
      clearAuthError();
      setJustSignedIn(false);
    }
  }, [isOpen, clearAuthError]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleGoogleClick = async () => {
    setLocalError(null);
    const ok = await signInWithGoogle();
    if (ok) {
      setJustSignedIn(true);
    }
  };

  const handleIndividualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setLocalError('Please enter a valid work email address.');
      return;
    }
    const ok = await signInAsIndividual(cleanEmail, displayName);
    if (ok) {
      setEmail('');
      setDisplayName('');
      setJustSignedIn(true);
    }
  };

  const togglePref = async (key: 'fortnightlyBrief' | 'monthlyReview') => {
    if (!subscriber) return;
    await updateDeliveryPreferences({
      fortnightlyBrief:
        key === 'fortnightlyBrief' ? !subscriber.fortnightlyBrief : subscriber.fortnightlyBrief,
      monthlyReview:
        key === 'monthlyReview' ? !subscriber.monthlyReview : subscriber.monthlyReview,
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#061426]/70 backdrop-blur-xs"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="subscriber-auth-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-md border shadow-2xl overflow-hidden text-left ${
              darkMode
                ? 'bg-[#081524] border-[#1E3A55] text-white'
                : 'bg-[#FAF8F4] border-[#DDD3C0] text-[#061426]'
            }`}
          >
            {/* Top gold accent bar */}
            <div className="h-[3px] w-full bg-[#C5A059]" />

            {/* Modal Header */}
            <div
              className={`px-6 pt-5 pb-4 border-b flex items-start justify-between gap-4 ${
                darkMode ? 'border-[#1E3A55]' : 'border-[#E5DDD0]'
              }`}
            >
              <div>
                <span className="block text-[10px] font-mono tracking-[0.14em] uppercase font-bold text-[#C5A059] mb-1">
                  PHARMASIGNAL SUBSCRIBER ACCESS
                </span>
                <h2
                  id="subscriber-auth-modal-title"
                  className="font-serif text-xl sm:text-2xl font-bold tracking-tight"
                >
                  {subscriber ? 'Subscriber Account' : 'Sign In or Subscribe'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close sign in dialog"
                className={`p-1.5 transition-colors cursor-pointer ${
                  darkMode
                    ? 'text-slate-400 hover:text-white hover:bg-white/5'
                    : 'text-slate-500 hover:text-[#061426] hover:bg-slate-200/60'
                }`}
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {!subscriber ? (
                <>
                  <p
                    className={`text-xs sm:text-[13px] leading-relaxed font-sans ${
                      darkMode ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    Access PharmaSignal briefings with your Google account or register individually with your work email.
                  </p>

                  {/* 1. Google Login */}
                  <div>
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={handleGoogleClick}
                      className={`w-full min-h-[44px] px-4 py-2.5 border font-sans text-xs sm:text-[13px] font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer ${
                        darkMode
                          ? 'bg-white text-[#061426] border-white hover:bg-slate-100'
                          : 'bg-white text-[#061426] border-[#CFC5B2] hover:border-[#061426]'
                      } ${authLoading ? 'opacity-65 cursor-not-allowed' : ''}`}
                    >
                      <GoogleLogoIcon size={17} />
                      <span>{authLoading ? 'Connecting...' : 'Continue with Google'}</span>
                    </button>
                  </div>

                  {/* Divider */}
                  <div className="relative flex items-center py-1">
                    <div
                      className={`flex-grow border-t ${
                        darkMode ? 'border-[#1E3A55]' : 'border-[#DDD3C0]'
                      }`}
                    />
                    <span
                      className={`px-3 text-[10px] font-mono uppercase tracking-[0.12em] shrink-0 ${
                        darkMode ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      Or Individual Subscriber Login
                    </span>
                    <div
                      className={`flex-grow border-t ${
                        darkMode ? 'border-[#1E3A55]' : 'border-[#DDD3C0]'
                      }`}
                    />
                  </div>

                  {/* 2. Individual New Subscriber Form */}
                  <form onSubmit={handleIndividualSubmit} className="space-y-3">
                    <div>
                      <label
                        htmlFor="individual-name-input"
                        className={`block text-[10.5px] font-mono uppercase tracking-wider font-bold mb-1 ${
                          darkMode ? 'text-slate-300' : 'text-slate-700'
                        }`}
                      >
                        Name or Organization (Optional)
                      </label>
                      <input
                        id="individual-name-input"
                        type="text"
                        maxLength={120}
                        value={displayName}
                        disabled={authLoading}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g. Dr. Maya Rao · BD & Licensing"
                        className={`w-full px-3.5 py-2.5 text-xs sm:text-[13px] font-sans border outline-none transition-colors rounded-none ${
                          darkMode
                            ? 'bg-[#061426] border-[#1E3A55] text-white placeholder:text-slate-500 focus:border-[#C5A059]'
                            : 'bg-white border-[#CFC5B2] text-[#061426] placeholder:text-slate-400 focus:border-[#061426]'
                        }`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="individual-email-input"
                        className={`block text-[10.5px] font-mono uppercase tracking-wider font-bold mb-1 ${
                          darkMode ? 'text-slate-300' : 'text-slate-700'
                        }`}
                      >
                        Work Email
                      </label>
                      <input
                        id="individual-email-input"
                        type="email"
                        required
                        maxLength={254}
                        value={email}
                        disabled={authLoading}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className={`w-full px-3.5 py-2.5 text-xs sm:text-[13px] font-sans border outline-none transition-colors rounded-none ${
                          darkMode
                            ? 'bg-[#061426] border-[#1E3A55] text-white placeholder:text-slate-500 focus:border-[#C5A059]'
                            : 'bg-white border-[#CFC5B2] text-[#061426] placeholder:text-slate-400 focus:border-[#061426]'
                        }`}
                      />
                    </div>

                    {(localError || authError) && (
                      <div className="p-2.5 border border-red-500/40 bg-red-500/10 text-xs text-red-500 font-sans">
                        {localError || authError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={authLoading}
                      className={`w-full min-h-[44px] px-5 py-2.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-sans text-xs tracking-widest font-bold uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                        authLoading ? 'opacity-65 cursor-not-allowed' : ''
                      }`}
                    >
                      <Mail size={14} />
                      <span>
                        {authLoading ? 'Signing In...' : 'Continue as Individual Subscriber'}
                      </span>
                      {!authLoading && <ArrowRight size={13} />}
                    </button>

                    <p
                      className={`text-[11px] font-sans leading-relaxed ${
                        darkMode ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      New individual subscribers are automatically enrolled in the Fortnightly Decision Brief and Monthly BD Review. Returning subscribers can re-enter their email to sign in.
                    </p>
                  </form>
                </>
              ) : (
                /* Signed-in Subscriber Profile View */
                <div className="space-y-4">
                  {justSignedIn && (
                    <div className="p-3 border border-[#C5A059]/45 bg-[#C5A059]/10 flex items-center gap-2.5 text-xs font-sans">
                      <CheckCircle2 size={16} className="text-[#C5A059] shrink-0" />
                      <span>
                        Signed in and subscribed to PharmaSignal briefings.
                      </span>
                    </div>
                  )}

                  <div
                    className={`p-4 border flex items-center gap-3.5 ${
                      darkMode
                        ? 'bg-[#0D243A] border-[#1E3A55]'
                        : 'bg-white border-[#DDD3C0]'
                    }`}
                  >
                    {subscriber.photoURL ? (
                      <img
                        src={subscriber.photoURL}
                        alt={subscriber.displayName}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 object-cover border border-[#C5A059]/60 shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 bg-[#061426] text-[#C5A059] border border-[#C5A059]/60 flex items-center justify-center font-serif text-base font-bold shrink-0 uppercase">
                        {subscriber.displayName.charAt(0)}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-serif font-bold text-base truncate">
                          {subscriber.displayName}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 text-[9.5px] font-mono uppercase tracking-wider font-bold border ${
                            subscriber.authProvider === 'google'
                              ? 'border-[#C5A059]/50 text-[#C5A059]'
                              : darkMode
                              ? 'border-slate-600 text-slate-300'
                              : 'border-slate-300 text-slate-600'
                          }`}
                        >
                          {subscriber.authProvider === 'google' ? 'Google Login' : 'Individual'}
                        </span>
                      </div>
                      <div
                        className={`text-xs font-mono truncate mt-0.5 ${
                          darkMode ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        {subscriber.email}
                      </div>
                    </div>
                  </div>

                  {/* Delivery Preferences */}
                  <div
                    className={`p-4 border space-y-2.5 ${
                      darkMode
                        ? 'bg-[#061426] border-[#1E3A55]'
                        : 'bg-white border-[#E5DDD0]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.12em] font-bold text-[#C5A059]">
                      <ShieldCheck size={13} />
                      <span>Briefing Delivery Preferences</span>
                    </div>

                    <label className="flex items-center justify-between gap-3 py-1 cursor-pointer text-xs font-sans">
                      <span>PharmaSignal Decision Brief (Fortnightly)</span>
                      <input
                        type="checkbox"
                        checked={subscriber.fortnightlyBrief}
                        onChange={() => void togglePref('fortnightlyBrief')}
                        className="accent-[#C5A059] w-4 h-4 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-3 py-1 cursor-pointer text-xs font-sans">
                      <span>PharmaSignal Monthly BD Review (Month-End)</span>
                      <input
                        type="checkbox"
                        checked={subscriber.monthlyReview}
                        onChange={() => void togglePref('monthlyReview')}
                        className="accent-[#C5A059] w-4 h-4 cursor-pointer"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={onClose}
                      className={`px-4 py-2 text-xs font-mono uppercase tracking-wider font-bold border cursor-pointer transition-colors ${
                        darkMode
                          ? 'border-[#1E3A55] text-slate-200 hover:border-[#C5A059]'
                          : 'border-[#CFC5B2] text-[#061426] hover:border-[#061426]'
                      }`}
                    >
                      Done
                    </button>

                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() => void signOut()}
                      className="px-4 py-2 text-xs font-mono uppercase tracking-wider font-bold border border-red-500/40 text-red-500 hover:bg-red-500/10 flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <LogOut size={13} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
