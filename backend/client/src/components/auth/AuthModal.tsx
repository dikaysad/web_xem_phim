import React, { useState, useEffect, useRef } from "react";
import { X, Play, Mail, Lock, Eye, EyeOff, Loader2, User, CheckCircle2, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useAuthStore } from "../../store/useAuthStore";
import axios from "axios";

export const AuthModal = () => {
  const { 
    isAuthModalOpen, 
    authModalTab, 
    verifyEmail, 
    closeAuthModal, 
    setAuthModalTab, 
    setVerifyEmail,
    login 
  } = useAuthStore();

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState(false);
  
  // Verification Code state (6 digits)
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const codeRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Status states
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  
  // Expiry timer for verification code (2 minutes = 120 seconds)
  const [timer, setTimer] = useState(120);
  const [timerActive, setTimerActive] = useState(false);

  // Focus ref for inputs
  const firstInputRef = useRef<HTMLInputElement>(null);

  // Clear messages on tab change
  useEffect(() => {
    setErrorMsg("");
    setSuccessMsg("");
    if (authModalTab === "verify") {
      setTimer(120);
      setTimerActive(true);
    } else {
      setTimerActive(false);
    }
  }, [authModalTab]);

  // Focus first input on modal open
  useEffect(() => {
    if (isAuthModalOpen) {
      const timerId = setTimeout(() => {
        firstInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timerId);
    }
  }, [isAuthModalOpen, authModalTab]);

  // Countdown timer effect (decrements every 1000ms using setTimeout)
  useEffect(() => {
    if (!timerActive || timer <= 0) return;

    const timeoutId = setTimeout(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [timerActive, timer]);

  // Handle timer expiration
  useEffect(() => {
    if (timer === 0 && timerActive) {
      setTimerActive(false);
      setErrorMsg("Mã xác minh đã hết hạn. Vui lòng đăng ký lại.");
    }
  }, [timer, timerActive]);

  // Escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isAuthModalOpen) {
        closeAuthModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  // Format timer into MM:SS
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  // Helper to map and save user info from response
  const handleAuthSuccess = (token: string, refreshToken: string, rawUser: any) => {
    localStorage.setItem("token", token);
    localStorage.setItem("refreshToken", refreshToken);
    
    const role = (rawUser.email?.toLowerCase().includes("admin") || rawUser.username?.toLowerCase().includes("admin")) ? "admin" : "user";
    const mappedUser = {
      id: rawUser.id || rawUser._id,
      name: rawUser.username,
      email: rawUser.email,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(rawUser.username)}`,
      role: role as "user" | "admin"
    };
    
    localStorage.setItem("user", JSON.stringify(mappedUser));
    login(mappedUser);
    closeAuthModal();
  };

  // Form Submission Handlers
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setIsLoading(true);

    try {
      const response = await axios.post("/api/users/login", { email, password });
      handleAuthSuccess(response.data.accessToken, response.data.refreshToken, response.data.user);
    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 403 && err.response?.data?.error === "ACCOUNT_NOT_VERIFIED") {
        // Needs verification
        setVerifyEmail(email);
        setAuthModalTab("verify");
        const devCode = err.response?.data?.devCode;
        if (devCode) {
          setErrorMsg(`Tài khoản chưa được xác minh. [MÃ OTP DEV]: ${devCode}`);
        } else {
          setErrorMsg("Tài khoản chưa được xác minh. Vui lòng nhập mã OTP gửi tới email của bạn.");
        }
      } else {
        setErrorMsg(err.response?.data?.message || "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (password !== confirmPassword) {
      setErrorMsg("Mật khẩu xác nhận không khớp.");
      return;
    }

    if (!termsAccepted) {
      setErrorMsg("Bạn phải đồng ý với Điều khoản dịch vụ và Chính sách bảo mật.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.post("/api/users/register", {
        username: name,
        email,
        password
      });
      setVerifyEmail(email);
      setAuthModalTab("verify");
      if (response.data.devCode) {
        setSuccessMsg(`Đăng ký thành công! [MÃ OTP DEV]: ${response.data.devCode}`);
      } else {
        setSuccessMsg("Đăng ký thành công! Vui lòng kiểm tra hộp thư để nhận mã OTP.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || "Đăng ký thất bại. Email có thể đã tồn tại.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    
    const verificationCode = code.join("");
    if (verificationCode.length < 6) {
      setErrorMsg("Vui lòng nhập đầy đủ mã OTP gồm 6 chữ số.");
      return;
    }

    setIsLoading(true);

    try {
      await axios.post("/api/users/verify-email", {
        email: verifyEmail,
        code: verificationCode
      });
      setSuccessMsg("Xác minh tài khoản thành công! Bạn có thể đăng nhập ngay bây giờ.");
      // Go back to login tab after brief delay
      setTimeout(() => {
        setAuthModalTab("login");
        setPassword(""); // Clear password field
      }, 2000);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || "Mã xác minh không chính xác hoặc đã hết hạn.");
    } finally {
      setIsLoading(false);
    }
  };

  // Code input navigation (auto-focus and delete)
  const handleCodeChange = (index: number, val: string) => {
    // Only accept numeric digits
    if (val && !/^\d+$/.test(val)) return;

    const newCode = [...code];
    // Keep only last character if multiple entered
    newCode[index] = val.slice(-1);
    setCode(newCode);

    // If typing, move to next field
    if (val && index < 5) {
      codeRefs.current[index + 1]?.focus();
    }
  };

  const handleCodeKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      // Focus previous input on backspace if current field is empty
      codeRefs.current[index - 1]?.focus();
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => authModalTab !== "verify" && closeAuthModal()}
          className="absolute inset-0 bg-black/75 backdrop-blur-md"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-black/90 shadow-2xl glass p-8 md:p-10"
        >
          {/* Neon Top Glow */}
          <div className="absolute top-0 left-1/2 h-[2px] w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-brand to-transparent shadow-[0_0_20px_#E50914]" />

          {/* Close button (disabled during verification or loading) */}
          <button
            onClick={closeAuthModal}
            disabled={isLoading && authModalTab === "verify"}
            className="absolute top-5 right-5 text-white/40 hover:text-white transition-colors cursor-pointer rounded-full p-1 hover:bg-white/5 disabled:opacity-20"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Header Branding */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 bg-brand rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(229,9,20,0.4)] mb-3">
              <Play className="fill-white text-white w-6 h-6 ml-0.5" />
            </div>
            <h2 className="text-2xl font-black tracking-tighter text-white">CINESTREAM</h2>
            <p className="text-white/40 text-xs mt-1 font-medium tracking-wide">
              {authModalTab === "login" && "Đăng nhập để tiếp tục hành trình điện ảnh"}
              {authModalTab === "register" && "Tạo tài khoản CineStream Premium miễn phí"}
              {authModalTab === "verify" && "Xác minh hộp thư của bạn"}
            </p>
          </div>

          {/* Messages */}
          {errorMsg && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2.5 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl p-3.5 text-sm mb-6 font-medium"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          {successMsg && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl p-3.5 text-sm mb-6 font-medium"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{successMsg}</span>
            </motion.div>
          )}

          {/* Tab buttons (hidden on verify stage) */}
          {authModalTab !== "verify" && (
            <div className="relative flex border-b border-white/10 mb-8">
              <button
                onClick={() => setAuthModalTab("login")}
                className={`flex-1 pb-3 text-sm font-bold tracking-wider uppercase transition-colors relative cursor-pointer ${
                  authModalTab === "login" ? "text-white" : "text-white/40 hover:text-white/70"
                }`}
              >
                Đăng nhập
                {authModalTab === "login" && (
                  <motion.div 
                    layoutId="activeTabUnderline" 
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand" 
                  />
                )}
              </button>
              <button
                onClick={() => setAuthModalTab("register")}
                className={`flex-1 pb-3 text-sm font-bold tracking-wider uppercase transition-colors relative cursor-pointer ${
                  authModalTab === "register" ? "text-white" : "text-white/40 hover:text-white/70"
                }`}
              >
                Đăng ký
                {authModalTab === "register" && (
                  <motion.div 
                    layoutId="activeTabUnderline" 
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand" 
                  />
                )}
              </button>
            </div>
          )}

          {/* Modal Forms */}
          {authModalTab === "login" && (
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/50 ml-1">Email</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/20 group-focus-within:text-brand transition-colors">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    ref={firstInputRef}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-3.5 pl-11 rounded-xl outline-none focus:border-brand focus:bg-white/10 transition-all font-medium text-sm text-white"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/50">Mật khẩu</label>
                  <button 
                    type="button" 
                    className="text-[10px] font-bold text-brand hover:underline cursor-pointer"
                    onClick={() => setErrorMsg("Chức năng đang phát triển")}
                  >
                    Quên mật khẩu?
                  </button>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/20 group-focus-within:text-brand transition-colors">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-3.5 pl-11 pr-11 rounded-xl outline-none focus:border-brand focus:bg-white/10 transition-all font-medium text-sm text-white"
                    placeholder="••••••••"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-white/25 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 px-1 pt-1">
                <input 
                  type="checkbox" 
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-white/10 bg-white/5 accent-brand cursor-pointer" 
                  id="remember" 
                />
                <label htmlFor="remember" className="text-xs text-white/60 cursor-pointer select-none">Duy trì đăng nhập trong 30 ngày</label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-brand py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all shadow-[0_5px_15px_rgba(229,9,20,0.35)] disabled:opacity-50 disabled:cursor-not-allowed text-sm text-white mt-2 cursor-pointer"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Đăng nhập CineStream"}
              </button>
            </form>
          )}

          {authModalTab === "register" && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/50 ml-1">Họ và tên</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/20 group-focus-within:text-brand transition-colors">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    ref={firstInputRef}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-3.5 pl-11 rounded-xl outline-none focus:border-brand focus:bg-white/10 transition-all font-medium text-sm text-white"
                    placeholder="Nguyễn Văn A"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/50 ml-1">Email</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/20 group-focus-within:text-brand transition-colors">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-3.5 pl-11 rounded-xl outline-none focus:border-brand focus:bg-white/10 transition-all font-medium text-sm text-white"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/50 ml-1">Mật khẩu</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/20 group-focus-within:text-brand transition-colors">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-3.5 pl-11 pr-11 rounded-xl outline-none focus:border-brand focus:bg-white/10 transition-all font-medium text-sm text-white"
                    placeholder="••••••••"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-white/25 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/50 ml-1">Xác nhận mật khẩu</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/20 group-focus-within:text-brand transition-colors">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-3.5 pl-11 pr-11 rounded-xl outline-none focus:border-brand focus:bg-white/10 transition-all font-medium text-sm text-white"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div className="flex items-start gap-2 px-1 pt-1">
                <input 
                  type="checkbox" 
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-white/10 bg-white/5 accent-brand cursor-pointer" 
                  id="terms" 
                />
                <label htmlFor="terms" className="text-xs text-white/60 cursor-pointer select-none leading-relaxed">
                  Tôi đồng ý với{" "}
                  <span className="text-brand hover:underline">Điều khoản dịch vụ</span>{" "}
                  và{" "}
                  <span className="text-brand hover:underline">Chính sách bảo mật</span>.
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-brand py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all shadow-[0_5px_15px_rgba(229,9,20,0.35)] disabled:opacity-50 disabled:cursor-not-allowed text-sm text-white mt-3 cursor-pointer"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Đăng ký tài khoản"}
              </button>
            </form>
          )}

          {authModalTab === "verify" && (
            <form onSubmit={handleVerify} className="space-y-6">
              <div className="text-center bg-white/5 border border-white/5 rounded-2xl p-4 mb-4">
                <p className="text-xs text-white/60">
                  Mã OTP đã được gửi đến địa chỉ email
                </p>
                <p className="text-sm font-bold text-white mt-1 select-all">{verifyEmail}</p>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/50 block text-center">
                  Nhập mã xác minh 6 số
                </label>
                
                {/* 6 code inputs grid */}
                <div className="flex justify-between gap-2 max-w-xs mx-auto">
                  {code.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => { codeRefs.current[i] = el; }}
                      type="text"
                      maxLength={1}
                      pattern="\d*"
                      inputMode="numeric"
                      value={digit}
                      onChange={(e) => handleCodeChange(i, e.target.value)}
                      onKeyDown={(e) => handleCodeKeyDown(i, e)}
                      className="w-10 h-12 text-center text-xl font-bold bg-white/5 border border-white/10 rounded-xl outline-none focus:border-brand focus:bg-white/10 focus:ring-1 focus:ring-brand/40 transition-all text-white"
                    />
                  ))}
                </div>
              </div>

              {/* Countdown timer & resend action */}
              <div className="text-center">
                {timer > 0 ? (
                  <p className="text-xs text-white/40">
                    Mã xác minh hết hạn trong:{" "}
                    <span className="text-brand font-bold">{formatTime(timer)}</span>
                  </p>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-red-500 font-medium">Mã xác minh đã hết hạn.</p>
                    <button
                      type="button"
                      onClick={async () => {
                        setIsLoading(true);
                        setErrorMsg("");
                        setSuccessMsg("");
                        try {
                          // Resend by re-registering
                          const response = await axios.post("/api/users/register", {
                            username: name || "User",
                            email: verifyEmail,
                            password: password || "tempPassword123"
                          });
                          setTimer(120);
                          setTimerActive(true);
                          setCode(Array(6).fill(""));
                          if (response.data.devCode) {
                            setSuccessMsg(`Đã gửi lại mã xác minh mới thành công! [MÃ OTP DEV]: ${response.data.devCode}`);
                          } else {
                            setSuccessMsg("Đã gửi lại mã xác minh mới thành công!");
                          }
                          codeRefs.current[0]?.focus();
                        } catch (err: any) {
                          setErrorMsg(err.response?.data?.message || "Không thể gửi lại mã. Vui lòng đăng ký lại.");
                        } finally {
                          setIsLoading(false);
                        }
                      }}
                      className="text-xs text-brand font-bold hover:underline cursor-pointer"
                    >
                      Gửi lại mã OTP mới
                    </button>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setAuthModalTab("register")}
                  className="flex-1 bg-white/5 border border-white/10 py-3.5 rounded-xl font-bold text-xs text-white hover:bg-white/10 active:scale-[0.99] transition-all cursor-pointer"
                >
                  Quay lại
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-[2] bg-brand py-3.5 rounded-xl font-bold text-xs text-white hover:scale-[1.01] active:scale-[0.99] transition-all shadow-[0_5px_15px_rgba(229,9,20,0.35)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {isLoading ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : "Xác minh tài khoản"}
                </button>
              </div>
            </form>
          )}

          {/* Footer Navigation */}
          {authModalTab !== "verify" && (
            <div className="mt-8 pt-6 border-t border-white/10 text-center">
              <p className="text-xs text-white/40">
                {authModalTab === "login" ? (
                  <>
                    Chưa có tài khoản CineStream?{" "}
                    <button
                      type="button"
                      onClick={() => setAuthModalTab("register")}
                      className="text-white font-bold hover:text-brand transition-colors cursor-pointer"
                    >
                      Đăng ký ngay
                    </button>
                  </>
                ) : (
                  <>
                    Đã có tài khoản CineStream?{" "}
                    <button
                      type="button"
                      onClick={() => setAuthModalTab("login")}
                      className="text-white font-bold hover:text-brand transition-colors cursor-pointer"
                    >
                      Đăng nhập
                    </button>
                  </>
                )}
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
