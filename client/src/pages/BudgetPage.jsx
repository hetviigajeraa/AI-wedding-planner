import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles, DollarSign } from 'lucide-react';
import BudgetManagementView from '../components/budget/BudgetManagementView';

export default function BudgetPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2D2426] flex flex-col font-poppins selection:bg-[#EAE3DB] selection:text-[#2D2426]">
      {/* ── TOP LUXURY NAVIGATION HEADER ── */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-[#EAE3DB] px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            to="/dashboard?tab=budget"
            className="flex items-center gap-2 text-xs font-cinzel font-semibold uppercase tracking-wider text-[#722438] hover:text-[#5D1C2D] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </Link>
          <div className="h-4 w-px bg-[#EAE3DB] hidden sm:block" />
          <span className="text-xs text-[#72686A] hidden sm:block font-light">
            Capital Governance &amp; Vendor Ledger
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#5B6E55] animate-pulse" />
          <span className="text-[11px] font-cinzel font-semibold uppercase tracking-wider text-[#2D2426]">
            Verified Capital Reserves
          </span>
        </div>
      </header>

      {/* ── MAIN CONTENT CONTAINER ── */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <BudgetManagementView />
      </main>
    </div>
  );
}
