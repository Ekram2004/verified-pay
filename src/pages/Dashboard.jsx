import React, { useEffect, useState, useRef } from "react";
import { supabase } from "../services/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { QRCodeCanvas } from "qrcode.react";
import {
  Download,
  Copy,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  LogOut,
} from "lucide-react";
import Button from "../components/ui/Button";

const Dashboard = () => {
  const { user } = useAuth();
  const [merchant, setMerchant] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const qrRef = useRef();

  useEffect(() => {
    if (user) fetchMerchantData();
  }, [user]);

  const fetchMerchantData = async () => {
    try {
      setLoading(true);
      // 1. Fetch Merchant Profile
      const { data: profile, error: pError } = await supabase
        .from("merchants")
        .select("*")
        .eq("id", user.id)
        .single();

      if (pError) throw pError;
      setMerchant(profile);

      // 2. Fetch Payment Accounts
      const { data: payAccounts, error: aError } = await supabase
        .from("payment_accounts")
        .select("*")
        .eq("merchant_id", user.id);

      if (aError) throw aError;
      setAccounts(payAccounts);
    } catch (error) {
      console.error("Dashboard error:", error.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = () => {
    const canvas = qrRef.current.querySelector("canvas");
    const pngUrl = canvas.toDataURL("image/png");
    const downloadLink = document.createElement("a");
    downloadLink.href = pngUrl;
    downloadLink.download = `${merchant.slug}-vpay.png`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center">
        <RefreshCw className="animate-spin text-vpay-primary" size={32} />
      </div>
    );

  const publicUrl = `${window.location.origin}/v/${merchant.slug}`;

  return (
    <div className="min-h-screen bg-vpay-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-black text-slate-900">
                {merchant.business_name}
              </h1>
              {merchant.is_verified && (
                <span className="bg-vpay-success/10 text-vpay-success px-3 py-1 rounded-full text-[10px] font-black flex items-center gap-1">
                  <ShieldCheck size={14} /> VERIFIED
                </span>
              )}
            </div>
            <p className="text-slate-500 font-medium">
              Manage your payment points and QR codes
            </p>
          </div>

          <button
            onClick={() => supabase.auth.signOut()}
            className="flex items-center gap-2 text-slate-400 hover:text-red-500 font-bold transition-colors"
          >
            <LogOut size={20} /> Logout
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column: Accounts & Stats */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">
                Linked Accounts
              </h3>
              <div className="space-y-4">
                {accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="flex items-center justify-between p-5 bg-gray-50 rounded-2xl border border-gray-100"
                  >
                    <div>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                          acc.provider === "telebirr"
                            ? "bg-telebirr/10 text-telebirr"
                            : "bg-cbe/10 text-cbe"
                        }`}
                      >
                        {acc.provider}
                      </span>
                      <p className="text-lg font-mono font-bold mt-1">
                        {acc.account_number}
                      </p>
                      <p className="text-xs text-slate-400">
                        {acc.account_name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-vpay-primary rounded-[2rem] p-6 text-white shadow-lg shadow-blue-200">
                <p className="text-sm font-bold opacity-80 mb-1">Total Scans</p>
                <p className="text-4xl font-black">0</p>
              </div>
              <div className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm">
                <p className="text-sm font-bold text-slate-400 mb-1">Status</p>
                <p className="text-xl font-black text-vpay-success">Active</p>
              </div>
            </div>
          </div>

          {/* Right Column: QR Preview */}
          <div className="bg-white rounded-[2.5rem] p-8 border-2 border-vpay-primary/5 shadow-xl text-center">
            <h3 className="font-black text-slate-900 mb-2">Your Business QR</h3>
            <p className="text-xs text-slate-400 mb-8 font-medium italic">
              Print this for your customers
            </p>

            <div
              ref={qrRef}
              className="bg-white p-4 inline-block rounded-3xl border-4 border-gray-50 mb-8"
            >
              <QRCodeCanvas
                value={publicUrl}
                size={220}
                level="H"
                includeMargin={true}
              />
            </div>

            <div className="space-y-3">
              <Button className="w-full" onClick={downloadQR}>
                <Download size={20} /> Download PNG
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigator.clipboard.writeText(publicUrl)}
              >
                <Copy size={20} /> Copy Link
              </Button>
              <a
                href={publicUrl}
                target="_blank"
                className="inline-flex items-center gap-1 text-sm text-vpay-primary font-bold mt-4 hover:underline"
              >
                Preview Profile <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
