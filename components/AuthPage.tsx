
import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';

const LogoIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={`${className} fill-current`} xmlns="http://www.w3.org/2000/svg">
    <path d="M40 10 H60 V30 H40 Z" />
    <path d="M70 40 H90 V60 H70 Z" />
    <path d="M40 70 H60 V90 H40 Z" />
    <path d="M10 40 H30 V60 H10 Z" />
    <path d="M35 35 L45 35 L45 45 L35 45 Z" transform="rotate(45 40 40)" />
    <path d="M55 35 L65 35 L65 45 L55 45 Z" transform="rotate(45 60 40)" />
    <path d="M55 55 L65 55 L65 65 L55 65 Z" transform="rotate(45 60 60)" />
    <path d="M35 55 L45 55 L45 65 L35 65 Z" transform="rotate(45 40 60)" />
    <rect x="42" y="42" width="16" height="16" rx="2" />
    <path d="M48 48 H52 V52 H48 Z" fill="black" />
  </svg>
);

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

interface AuthPageProps {
  onLogin: (user: { name: string; email: string }) => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = () => {
    setIsLoading(true);
    // Simulate Google OAuth Redirect/Popup
    setTimeout(() => {
      onLogin({ 
        name: "Google User", 
        email: "user@gmail.com" 
      });
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d0d0d] p-4">
      <div className="w-full max-w-md bg-[#171717] rounded-[2.5rem] p-12 border border-[#2f2f2f] shadow-2xl relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-white/5 blur-[100px] rounded-full" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-white/5 blur-[100px] rounded-full" />

        <div className="text-center mb-12 relative z-10">
          <div className="flex justify-center items-center mb-8">
            <div className="p-4 bg-white/5 rounded-3xl border border-white/10 shadow-inner">
              <LogoIcon className="w-16 h-16 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-extrabold text-white mb-3 tracking-tighter">Logiqo</h1>
          <p className="text-[#888] text-sm font-medium tracking-wide">by odank</p>
          
          <div className="mt-6 flex items-center justify-center gap-3">
            <span className="h-[1px] w-8 bg-[#2f2f2f]" />
            <span className="text-[10px] text-[#555] font-bold uppercase tracking-[0.2em]">Secure Access</span>
            <span className="h-[1px] w-8 bg-[#2f2f2f]" />
          </div>
        </div>

        <div className="space-y-4 relative z-10">
          <button 
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="w-full bg-white text-black font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-4 hover:bg-[#f0f0f0] transition-all active:scale-[0.98] shadow-xl shadow-white/5 disabled:opacity-70 group"
          >
            {isLoading ? (
              <Loader2 className="animate-spin text-black" size={20} />
            ) : (
              <>
                <GoogleIcon />
                <span className="text-sm">Sign in with Google</span>
              </>
            )}
          </button>
          
          <p className="text-center text-[10px] text-[#555] leading-relaxed px-4">
            By signing in, you agree to our Terms of Service and Privacy Policy. Logiqo uses Google for secure, fast authentication.
          </p>
        </div>

        <div className="mt-16 pt-8 border-t border-[#2f2f2f] text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/10 rounded-full border border-green-500/20 mb-4">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest">Free Forever</span>
          </div>
          <p className="text-[#666] text-xs leading-relaxed max-w-[200px] mx-auto">
            Professional AI power. <br/>Zero subscription cost.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
