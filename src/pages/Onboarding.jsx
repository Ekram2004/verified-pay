import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { Store, User, Hash, Smartphone, Landmark, Loader2 } from "lucide-react";
import Button from "../components/ui/Button";

const Onboarding = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    businessName: "",
    slug: "",
    ownerName: "",
    telebirr: "",
    cbe: "",
  });

  // Automatically turn "Maru Coffee & Tea" into "maru-coffee-tea"
  const handleNameChange = (val) => {
    const slug = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    setForm({ ...form, businessName: val, slug: slug });
  };

  const handleOnboard = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Create the Merchant Profile
      const { error: mError } = await supabase.from("merchants").insert([
        {
          id: user.id,
          name: form.ownerName,
          business_name: form.businessName,
          slug: form.slug,
        },
      ]);

      if (mError) {
        if (mError.code === "23505")
          throw new Error("This business name or link is already taken.");
        throw mError;
      }

      // 2. Add Payment Accounts (Telebirr & CBE)
      const accounts = [
        {
          merchant_id: user.id,
          provider: "telebirr",
          account_name: form.ownerName,
          account_number: `+251${form.telebirr.replace(/^0/, "")}`,
        },
        {
          merchant_id: user.id,
          provider: "cbe",
          account_name: form.businessName,
          account_number: form.cbe,
        },
      ];

      const { error: aError } = await supabase
        .from("payment_accounts")
        .insert(accounts);
      if (aError) throw aError;

      navigate("/dashboard");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-black text-slate-900 mb-2">
          Create Your Profile
        </h1>
        <p className="text-slate-500 font-medium">
          This information will be shown to your customers.
        </p>
      </div>

      <form onSubmit={handleOnboard} className="space-y-8">
        {/* Business Section */}
        <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-vpay-primary flex items-center gap-2">
            <Store size={14} /> Business Identity
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">
                Business Name
              </label>
              <input
                required
                className="w-full p-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-vpay-primary transition-all font-medium"
                placeholder="e.g. Maru Coffee"
                onChange={(e) => handleNameChange(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">
                Owner Full Name
              </label>
              <input
                required
                className="w-full p-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-vpay-primary transition-all font-medium"
                placeholder="As shown on ID"
                onChange={(e) =>
                  setForm({ ...form, ownerName: e.target.value })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">
              Your Unique Link
            </label>
            <div className="flex items-center gap-2 p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
              <Hash size={18} className="text-blue-400" />
              <span className="text-slate-400 font-bold">vpay.et/v/</span>
              <input
                required
                className="bg-transparent outline-none font-bold text-vpay-primary w-full"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Payments Section */}
        <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
            <Landmark size={14} /> Payment Accounts
          </h2>

          <div className="space-y-4">
            <div className="relative">
              <Smartphone
                className="absolute left-4 top-1/2 -translate-y-1/2 text-telebirr"
                size={20}
              />
              <input
                required
                className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-telebirr transition-all font-bold"
                placeholder="Telebirr (09...)"
                onChange={(e) => setForm({ ...form, telebirr: e.target.value })}
              />
            </div>
            <div className="relative">
              <Landmark
                className="absolute left-4 top-1/2 -translate-y-1/2 text-cbe"
                size={20}
              />
              <input
                required
                className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-cbe transition-all font-bold"
                placeholder="CBE Account (1000...)"
                onChange={(e) => setForm({ ...form, cbe: e.target.value })}
              />
            </div>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full py-5 text-lg"
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="animate-spin" />
          ) : (
            "Complete My Profile"
          )}
        </Button>
      </form>
    </div>
  );
};

export default Onboarding;
