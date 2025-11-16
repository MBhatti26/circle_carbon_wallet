"use client";

import React, { useState, useEffect } from 'react';

interface CarbonCredit {
  projectId: string;
  projectName: string;
  quantity: number;
  purchaseDate: string;
  pricePerCredit: number;
}

interface CarbonCreditsBalanceProps {
  walletAddress?: string;
}

export const CarbonCreditsBalance: React.FC<CarbonCreditsBalanceProps> = ({ walletAddress }) => {
  const [credits, setCredits] = useState<CarbonCredit[]>([]);
  const [totalCredits, setTotalCredits] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (walletAddress) {
      loadCredits();
    }
  }, [walletAddress]);

  useEffect(() => {
    // Listen for carbon credits updates
    const handleCreditUpdate = (event: CustomEvent) => {
      console.log('🔄 Carbon credits updated, refreshing balance...');
      loadCredits();
    };

    window.addEventListener('carbon-credits-updated', handleCreditUpdate as EventListener);
    
    return () => {
      window.removeEventListener('carbon-credits-updated', handleCreditUpdate as EventListener);
    };
  }, [walletAddress]);

  const loadCredits = async () => {
    setIsLoading(true);
    try {
      // For now, load from localStorage (in production, this would be from your backend)
      const storedCredits = localStorage.getItem(`carbon-credits-${walletAddress}`);
      if (storedCredits) {
        const parsedCredits = JSON.parse(storedCredits);
        setCredits(parsedCredits);
        const total = parsedCredits.reduce((sum: number, credit: CarbonCredit) => sum + credit.quantity, 0);
        setTotalCredits(total);
      }
    } catch (error) {
      console.error('Error loading carbon credits:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Function to add credits (called after successful transfer)
  const addCredits = (projectId: string, projectName: string, quantity: number, pricePerCredit: number) => {
    const newCredit: CarbonCredit = {
      projectId,
      projectName,
      quantity,
      purchaseDate: new Date().toISOString(),
      pricePerCredit
    };

    const updatedCredits = [...credits, newCredit];
    setCredits(updatedCredits);
    setTotalCredits(prev => prev + quantity);

    // Store in localStorage (in production, save to backend)
    if (walletAddress) {
      localStorage.setItem(`carbon-credits-${walletAddress}`, JSON.stringify(updatedCredits));
    }
  };

  // Expose the addCredits function globally for the transfer hook to use
  useEffect(() => {
    if (walletAddress) {
      (window as any).addCarbonCredits = addCredits;
    }
    return () => {
      delete (window as any).addCarbonCredits;
    };
  }, [walletAddress, credits]);

  if (!walletAddress) {
    return (
      <div className="bg-gray-50 p-4 rounded-lg border">
        <p className="text-gray-500 text-center">Connect your wallet to see carbon credits</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="bg-white p-4 rounded-lg border">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded mb-2"></div>
          <div className="h-8 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg border shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Your Carbon Credits</h3>
        <div className="bg-green-100 px-3 py-1 rounded-full">
          <span className="text-green-800 font-semibold">{totalCredits} Credits</span>
        </div>
      </div>

      {credits.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">🌱</div>
          <p className="text-gray-500 mb-2">No carbon credits yet</p>
          <p className="text-sm text-gray-400">Purchase carbon offset projects to start your climate impact!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {credits.map((credit, index) => (
            <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">{credit.projectName}</p>
                <p className="text-sm text-gray-500">
                  {new Date(credit.purchaseDate).toLocaleDateString()} • ${credit.pricePerCredit}/credit
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-green-600">+{credit.quantity}</p>
                <p className="text-xs text-gray-500">credits</p>
              </div>
            </div>
          ))}
          
          <div className="border-t pt-3 mt-4">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-gray-900">Total Impact</span>
              <span className="text-lg font-bold text-green-600">{totalCredits} CO₂ Credits</span>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Equivalent to offsetting ~{(totalCredits * 1).toFixed(1)} tons of CO₂
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CarbonCreditsBalance;
