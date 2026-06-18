import { Zap, Coins } from "lucide-react";

export default function Header({ balance }: { balance: number }) {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-1.5 rounded-lg">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="font-semibold text-lg tracking-tight">SuperCoin</span>
        </div>
        
        <div className="flex items-center gap-3 bg-slate-100 px-4 py-2 rounded-full border border-slate-200">
          <Coins className="w-4 h-4 text-amber-500" />
          <span className="font-medium">{balance.toLocaleString()} Coins</span>
        </div>
      </div>
    </header>
  );
}
