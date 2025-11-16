"use client";
import { Card } from "@/components/ui/card";
import { TransferForm } from "./TransferForm";

export const TransferView = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Navigation */}
        <div className="flex items-center gap-4 mb-6">
          <a 
            href="/marketplace" 
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
          >
            <span>←</span>
            <span>Back to Carbon Marketplace</span>
          </a>
        </div>
        
        <Card>
          <TransferForm />
        </Card>
      </div>
    </div>
  );
};
