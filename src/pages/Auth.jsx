import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import { Lock, ArrowRight, Smartphone, RefreshCw } from "lucide-react";
import Button from "../components/ui/Button";

const Auth = () => {
  const [step, setStep] = useState(1); // 1: Phone, 2: OTP
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Format to E.164 (+2519...)
  const formattedPhone = `+251${phone.replace(/^0/, "")}`;

  // Step 1: Request SMS
  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (phone.length < 9) return alert("Enter a valid number");

    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      phone: formattedPhone,
    });

    setLoading(false);
    if (error) {
      alert(error.message);
    } else {
      setStep(2);
    }
  };

  // Step 2: Verify Code
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    const token = otp.join("");
    setLoading(true);

    const {
      data: { session },
      error,
    } = await supabase.auth.verifyOtp({
      phone: formattedPhone,
      token,
      type: "sms",
    });

    if (error) {
      alert("Invalid Code");
      setLoading(false);
    } else if (session) {
      // Check if they need onboarding or dashboard
      const { data: profile } = await supabase
        .from("merchants")
        .select("id")
        .eq("id", session.user.id)
        .single();

      navigate(profile ? "/dashboard" : "/onboarding");
    }
  };

  const handleOtpInput = (value, index) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] p-10 shadow-xl border border-gray-100">
        <div className="text-center mb-10">
          <div className="bg-vpay-primary/10 text-vpay-primary w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4">
            <Lock size={32} />
          </div>
          <h2 className="text-3xl font-black text-slate-900">
            {step === 1 ? "Merchant Login" : "Check your SMS"}
          </h2>
          <p className="text-slate-500 mt-2">
            {step === 1
              ? "Access your dashboard with your phone"
              : `We sent a 6-digit code to +251${phone}`}
          </p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSendOTP} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">
                Phone Number
              </label>
              <div className="relative group">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-bold border-r pr-4 border-gray-200 group-focus-within:text-vpay-primary transition-colors">
                  +251
                </span>
                <input
                  type="tel"
                  placeholder="911223344"
                  autoFocus
                  className="w-full pl-24 pr-6 py-4 bg-gray-50 border-2 border-gray-50 rounded-2xl outline-none focus:border-vpay-primary focus:bg-white transition-all font-bold text-lg"
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <RefreshCw className="animate-spin" /> : "Send Code"}
              {!loading && <ArrowRight size={20} />}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="space-y-8">
            <div className="flex justify-between gap-2">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  id={`otp-${i}`}
                  type="text"
                  maxLength="1"
                  value={digit}
                  className="w-12 h-14 text-center text-2xl font-black bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-vpay-primary focus:bg-white outline-none transition-all"
                  onChange={(e) => handleOtpInput(e.target.value, i)}
                />
              ))}
            </div>
            <Button variant="telebirr" className="w-full" disabled={loading}>
              {loading ? "Verifying..." : "Confirm & Login"}
            </Button>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full text-sm font-bold text-slate-400 hover:text-vpay-primary transition-colors"
            >
              Entered the wrong number?
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Auth;
