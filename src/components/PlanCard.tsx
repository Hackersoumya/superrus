import { Coins, CreditCard } from "lucide-react";
import { RechargePlan } from "../types";

interface PlanCardProps {
  plan: RechargePlan;
  loadingPlan: number | null;
  onRecharge: (plan: RechargePlan) => void;
}

export default function PlanCard({ plan, loadingPlan, onRecharge }: PlanCardProps) {
  return (
    <div 
      className={`bg-white rounded-2xl border transition-all duration-200 flex flex-col ${
        plan.popular 
          ? 'border-indigo-500 ring-1 ring-indigo-500 shadow-md' 
          : 'border-slate-200 hover:border-indigo-300 hover:shadow-sm'
      }`}
    >
      {plan.popular && (
        <div className="bg-indigo-500 text-white text-xs font-bold tracking-wider uppercase text-center py-1.5 rounded-t-[15px]">
          Most Popular
        </div>
      )}
      
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-amber-500 mb-4">
          <Coins className="w-6 h-6" />
          <span className="text-2xl font-bold text-slate-900">{plan.coins}</span>
        </div>
        
        <h3 className="text-slate-500 text-sm font-medium mb-6">Super Coins</h3>
        
        <div className="mt-auto">
          <div className="text-3xl font-bold tracking-tight mb-4">
            <span className="text-lg text-slate-500 font-normal mr-1">₹</span>
            {plan.amountINR}
          </div>
          
          <button
            onClick={() => onRecharge(plan)}
            disabled={loadingPlan !== null}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium transition-colors ${
              plan.popular
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
            } ${loadingPlan !== null ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {loadingPlan === plan.id ? (
              'Loading...'
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                Buy Now
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
