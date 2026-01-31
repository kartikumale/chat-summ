
import React, { useState } from 'react';

interface LoginPageProps {
  onLogin: (email: string, password?: string) => boolean;
  onRegister: (name: string, email: string, phoneNumber: string, password?: string) => boolean;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onRegister }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (isLogin) {
      const success = onLogin(email, password);
      if (!success) setError("Invalid email or password.");
    } else {
      if (!name.trim()) return setError("Name is required.");
      if (!phoneNumber.trim()) return setError("Phone number is required.");
      const success = onRegister(name, email, phoneNumber, password);
      if (!success) setError("Email or Phone already registered.");
    }
  };

  return (
    <div className="h-screen w-screen bg-[#020617] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col items-center animate-in zoom-in-95 duration-500">
        <div className="w-full h-32 bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-800 flex flex-col items-center justify-center text-white relative overflow-hidden">
          <div className="w-12 h-12 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/30 shadow-2xl z-10">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div className="mt-2 text-center z-10">
            <h1 className="text-lg font-black tracking-tighter uppercase">Secure Chat Pro</h1>
            <p className="text-[8px] font-bold text-indigo-200 tracking-[0.3em] uppercase">E2EE Enterprise Hub</p>
          </div>
        </div>

        <div className="p-8 pt-6 w-full">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-6">
            <button 
              onClick={() => { setIsLogin(true); setError(null); }}
              className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${isLogin ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
            >
              Sign In
            </button>
            <button 
              onClick={() => { setIsLogin(false); setError(null); }}
              className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${!isLogin ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-[10px] font-bold flex items-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-4 py-3 text-sm font-bold focus:border-indigo-500 focus:bg-white outline-none transition-all placeholder:text-slate-300"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                  <input 
                    type="tel" 
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+91-"
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-4 py-3 text-sm font-bold focus:border-indigo-500 focus:bg-white outline-none transition-all placeholder:text-slate-300"
                    required
                  />
                </div>
              </>
            )}
            
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@gmail.com"
                className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-4 py-3 text-sm font-bold focus:border-indigo-500 focus:bg-white outline-none transition-all placeholder:text-slate-300"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-4 py-3 text-sm font-bold focus:border-indigo-500 focus:bg-white outline-none transition-all placeholder:text-slate-300"
                required
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-slate-900 text-white font-black py-3.5 rounded-2xl shadow-xl hover:bg-black transition-all transform hover:-translate-y-1 active:scale-95 uppercase tracking-widest text-xs"
            >
              {isLogin ? 'Access Dashboard' : 'Create Secure ID'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
