import { useState } from "react";
import { Check, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import Header from "./components/Header";
import PlanCard from "./components/PlanCard";
import { RechargePlan } from "./types";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const RECHARGE_PLANS: RechargePlan[] = [
  { id: 1, amountINR: 50, coins: 500, popular: false },
  { id: 2, amountINR: 100, coins: 1000, popular: true },
  { id: 3, amountINR: 500, coins: 5000, popular: false },
  { id: 4, amountINR: 1000, coins: 10000, popular: false },
];

export default function App() {
  const [balance, setBalance] = useState<number>(0);
  const [loadingPlan, setLoadingPlan] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleRecharge = async (plan: RechargePlan) => {
    setLoadingPlan(plan.id);
    setMessage(null);

    const res = await loadRazorpayScript();
    if (!res) {
      setMessage({ type: 'error', text: "Razorpay SDK failed to load. Are you online?" });
      setLoadingPlan(null);
      return;
    }

    try {
      const data = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: plan.amountINR }),
      });

      const contentType = data.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server API not found. If deployed to Netlify, note that Netlify is for static sites and doesn't run the Express.js backend. You need to deploy to a Node.js host (like Render, Railway, or Heroku).");
      }

      const response = await data.json();
      
      if (!response.success) {
        throw new Error(response.error || "Failed to create order");
      }

      const options = {
        key: response.key_id,
        amount: response.order.amount,
        currency: "INR",
        name: "Super Coin Wallet",
        description: `${plan.coins} Super Coins Recharge`,
        order_id: response.order.id,
        handler: async function (response: any) {
          setBalance(prev => prev + plan.coins);
          setMessage({ type: 'success', text: `Successfully recharged ${plan.coins} Super Coins!` });
          
          await fetch('/api/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response)
          });
        },
        prefill: {
          name: "User",
          email: "user@example.com",
          contact: "9999999999",
        },
        theme: {
          color: "#4f46e5",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (error: any) {
      console.error(error);
      setMessage({ type: 'error', text: error.message || "Something went wrong" });
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <Header balance={balance} />

      <main className="max-w-5xl mx-auto px-4 py-12">
        <section className="mb-12">
          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">Recharge Wallet</h1>
              <p className="text-indigo-100 max-w-lg mb-6">
                Get more Super Coins instantly. Use coins to unlock premium features and rewards. 
                <span className="block mt-1 font-medium text-white">1 INR = 10 Super Coins</span>
              </p>
              
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur pb-px px-4 py-2 rounded-xl text-sm font-medium border border-white/10">
                <ShieldCheck className="w-4 h-4" />
                100% Secure Payments via Razorpay
              </div>
            </div>
            <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          </div>
        </section>

        {message && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-8 p-4 rounded-xl border flex items-start gap-3 ${
              message.type === 'success' 
                ? 'bg-green-50 border-green-200 text-green-800' 
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {message.type === 'success' && <Check className="w-5 h-5 mt-0.5" />}
            <div>
              <h3 className="font-semibold">{message.type === 'success' ? 'Success' : 'Error'}</h3>
              <p className="text-sm opacity-90">{message.text}</p>
            </div>
          </motion.div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {RECHARGE_PLANS.map((plan) => (
            <PlanCard 
              key={plan.id}
              plan={plan}
              loadingPlan={loadingPlan}
              onRecharge={handleRecharge}
            />
          ))}
        </div>
        
        <section className="mt-16 bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-semibold mb-6">How this implementation works</h2>
          <div className="grid sm:grid-cols-3 gap-6 text-sm">
            <div>
              <h3 className="font-semibold text-slate-900 mb-2">1. Frontend Setup</h3>
              <p className="text-slate-600">The website loads the Razorpay checkout script. Different pricing tiers send different amounts to the backend to generate a secure order ID.</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-2">2. Backend Creation</h3>
              <p className="text-slate-600">The Node.js server uses the Razorpay Secret Key to request an Order ID. This ensures amounts cannot be tampered with on the client side.</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-2">3. Webhook Verification</h3>
              <p className="text-slate-600">Once payment completes, Razorpay sends a server-to-server Webhook alert. The backend verifies the signature and authenticates the transaction securely.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

