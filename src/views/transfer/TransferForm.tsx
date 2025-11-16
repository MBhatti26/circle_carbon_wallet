"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useCrossChainTransfer } from "@/hooks/use-cross-chain-transfer";
// Bridge Kit Integration
import { bridgeUSDC, connectPhantom } from "@/lib/bridgeKitClient";
import { fetchGpuCost } from "@/lib/apiClient";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  SupportedChainId,
  SUPPORTED_CHAINS,
  CHAIN_TO_CHAIN_NAME,
} from "@/lib/chains";
import { ProgressSteps } from "@/components/progress-step";
import { TransferLog } from "@/components/transfer-log";
import { Timer } from "@/components/timer";
import { TransferTypeSelector } from "@/components/transfer-type";
import { WalletConnection } from "@/components/wallet-connection";
import { CarbonCreditsBalance } from "@/components/carbon-credits-balance";

export const TransferForm = () => {
  const [transferType, setTransferType] = useState<"fast" | "standard">("fast");
  
  // Wallet connection states
  const [phantomAddress, setPhantomAddress] = useState<string | null>(null);
  const [metamaskAddress, setMetamaskAddress] = useState<string | null>(null);
  
  // Pass wallet connections to the hook
  console.log(`🔗 HOOK DEBUG: Passing addresses to hook - Phantom: ${phantomAddress}, MetaMask: ${metamaskAddress}`);
  const { currentStep, logs, error, executeTransfer, getBalance, reset } =
    useCrossChainTransfer({ 
      phantomAddress: phantomAddress || undefined,
      metamaskAddress: metamaskAddress || undefined
    });
    
  const [sourceChain, setSourceChain] = useState<SupportedChainId>(
    SupportedChainId.ETH_SEPOLIA
  );
  const [destinationChain, setDestinationChain] = useState<SupportedChainId>(
    SupportedChainId.ARC_TESTNET
  );
  const [amount, setAmount] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isTransferring, setIsTransferring] = useState(false);
  const [showFinalTime, setShowFinalTime] = useState(false);
  const [balance, setBalance] = useState("0");
  
  // Bridge Kit Integration States
  const [useBridgeKit, setUseBridgeKit] = useState(true); // Always enabled for Solana → Arc
  const [carbonEmissions, setCarbonEmissions] = useState<number | null>(null);
  
  // Carbon Credit Purchase States
  const searchParams = useSearchParams();
  const [carbonProject, setCarbonProject] = useState<{
    id: string;
    name: string;
    quantity: number;
    cost: number;
  } | null>(null);
  
  // Check for carbon project purchase parameters
  useEffect(() => {
    const projectId = searchParams.get('project');
    const quantity = searchParams.get('quantity');
    const cost = searchParams.get('cost');
    
    if (projectId && quantity && cost) {
      // Fetch project name (you might want to make an API call here)
      const projectNames: { [key: string]: string } = {
        'amazon-rainforest': 'Amazon Rainforest Conservation',
        'solar-farm-india': 'Solar Farm Initiative',
        'mangrove-restoration': 'Mangrove Restoration',
        'wind-energy-portugal': 'Wind Energy Park'
      };
      
      setCarbonProject({
        id: projectId,
        name: projectNames[projectId] || 'Carbon Offset Project',
        quantity: parseInt(quantity),
        cost: parseFloat(cost)
      });
      
      // Set the amount to the project cost
      setAmount(cost);
    }
  }, [searchParams]);

  // Wallet connection handlers
  const handleWalletConnected = (walletType: 'phantom' | 'metamask', address: string) => {
    console.log(`🔗 WALLET DEBUG: ${walletType} connected with address: ${address}`);
    console.log(`🔗 WALLET DEBUG: Address length: ${address.length} characters`);
    console.log(`🔗 WALLET DEBUG: Address type: ${typeof address}`);
    
    if (walletType === 'phantom') {
      setPhantomAddress(address);
      console.log(`🔗 WALLET DEBUG: Phantom address set to: ${address}`);
      console.log(`🔗 WALLET DEBUG: Is valid Solana address format: ${address.length >= 32 && address.length <= 44}`);
    } else if (walletType === 'metamask') {
      setMetamaskAddress(address);
      console.log(`🔗 WALLET DEBUG: MetaMask address set to: ${address}`);
      console.log(`🔗 WALLET DEBUG: Expected address: 0x3e87719908519654d54059c77e87a71d0684b36d`);
      console.log(`🔗 WALLET DEBUG: Address match: ${address.toLowerCase() === '0x3e87719908519654d54059c77e87a71d0684b36d'.toLowerCase()}`);
    }
  };

  const handleWalletDisconnected = () => {
    console.log(`🔗 WALLET DEBUG: Wallets disconnected`);
    setPhantomAddress(null);
    setMetamaskAddress(null);
  };

  // Calculate carbon emissions for the transfer
  const calculateCarbonEmissions = async (transferAmount: string) => {
    try {
      // Mock calculation - in reality this would use the carbon API
      // For now, simulate based on transfer amount (larger transfers = more computation = more emissions)
      const amount = parseFloat(transferAmount);
      const estimatedEmissions = amount * 0.001; // 0.001 kg CO2 per USDC transferred
      setCarbonEmissions(estimatedEmissions);
      return estimatedEmissions;
    } catch (error) {
      console.error("Failed to calculate carbon emissions:", error);
      return 0;
    }
  };

  // Bridge Kit Transfer Handler
  const handleBridgeKitTransfer = async () => {
    try {
      setIsTransferring(true);
      setElapsedSeconds(0);
      
      // 1. Calculate carbon emissions first
      await calculateCarbonEmissions(amount);
      
      // 2. Connect wallets if needed (placeholder for now)
      // Note: Wallet connection will be handled by WalletConnection component
      
      // 3. Execute Bridge Kit transfer
      const result = await bridgeUSDC(amount);
      console.log("Bridge Kit transfer successful:", result);
      
      // 4. Auto-mint carbon credits after successful Bridge Kit transfer
      // This will be handled in the Bridge Kit success callback
      
    } catch (error) {
      console.error("Bridge Kit transfer failed:", error);
    } finally {
      setIsTransferring(false);
      setShowFinalTime(true);
    }
  };

  // Main transfer handler - chooses between Bridge Kit and manual CCTP
  const handleStartTransfer = async () => {
    const isSolanaToArc = (sourceChain === SupportedChainId.SOLANA_DEVNET || sourceChain === SupportedChainId.SOLANA_MAINNET) && 
                          destinationChain === SupportedChainId.ARC_TESTNET;
    
    if (isSolanaToArc) {
      console.log("🌉 Starting Solana → Arc bridge transfer");
      console.log(`📊 Bridging ${amount} USDC from Phantom (${phantomAddress}) to MetaMask (${metamaskAddress})`);
    }
    
    // Use Circle's CCTP for all cross-chain transfers
    setIsTransferring(true);
    setShowFinalTime(false);
    setElapsedSeconds(0);
    try {
      await executeTransfer(sourceChain, destinationChain, amount, transferType);
      
      // If this was a carbon credit purchase, add credits to user's account
      if (carbonProject && (phantomAddress || metamaskAddress)) {
        const walletAddress = phantomAddress || metamaskAddress;
        console.log(`🌱 Adding carbon credits: ${carbonProject.quantity} credits from ${carbonProject.name}`);
        
        const creditToAdd = {
          projectId: carbonProject.id,
          projectName: carbonProject.name,
          quantity: carbonProject.quantity,
          purchaseDate: new Date().toISOString(),
          pricePerCredit: carbonProject.cost / carbonProject.quantity,
          txHash: "completed-transfer"
        };
        
        // Store in localStorage
        const storageKey = `carbon-credits-${walletAddress}`;
        const existingCredits = JSON.parse(localStorage.getItem(storageKey) || '[]');
        existingCredits.push(creditToAdd);
        localStorage.setItem(storageKey, JSON.stringify(existingCredits));
        
        // Trigger update event
        window.dispatchEvent(new CustomEvent('carbon-credits-updated', {
          detail: { walletAddress, newCredit: creditToAdd }
        }));
        
        console.log(`✅ Added ${carbonProject.quantity} carbon credits to ${walletAddress}`);
      }
    } catch (error) {
      console.error("Transfer failed:", error);
    } finally {
      setIsTransferring(false);
      setShowFinalTime(true);
    }
  };

  const handleReset = () => {
    reset();
    setIsTransferring(false);
    setShowFinalTime(false);
    setElapsedSeconds(0);
  };

  useEffect(() => {
    const wrapper = async () => {
      try {
        const balance = await getBalance(sourceChain);
        setBalance(balance);
      } catch (error) {
        console.error("Failed to get balance:", error);
        setBalance("0");
      }
    };
    wrapper();
  }, [sourceChain, getBalance]);

  // Calculate carbon emissions when amount changes
  useEffect(() => {
    if (amount && parseFloat(amount) > 0 && useBridgeKit) {
      calculateCarbonEmissions(amount);
    } else {
      setCarbonEmissions(null);
    }
  }, [amount, useBridgeKit]);

  return (
    <>
      <CardHeader>
        <CardTitle className="text-center text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
          Cross-Chain USDC Transfer
        </CardTitle>
        <p className="text-center text-gray-600 text-xs md:text-sm mt-2">
          Move USDC securely across 16 blockchains
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Wallet Connection */}
        <WalletConnection 
          onWalletConnected={handleWalletConnected}
          onWalletDisconnected={handleWalletDisconnected}
        />
        
        {/* Bridge Interface for Solana → Arc */}
        {(sourceChain === SupportedChainId.SOLANA_DEVNET || sourceChain === SupportedChainId.SOLANA_MAINNET) && 
         destinationChain === SupportedChainId.ARC_TESTNET && (
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">🌉</span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Bridge USDC: Solana → Arc Testnet</h3>
                <p className="text-sm text-gray-600">Bridge your USDC from Solana to Arc Testnet using Circle's CCTP</p>
              </div>
            </div>

            {/* Wallet Status */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-white/70 rounded-lg p-3">
                <div className="text-xs font-medium text-gray-600 mb-1">FROM: Solana</div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-purple-500"></div>
                  <span className="text-sm font-medium">
                    {phantomAddress ? `${phantomAddress.slice(0, 4)}...${phantomAddress.slice(-4)}` : 'Not connected'}
                  </span>
                </div>
                {phantomAddress && (
                  <div className="text-xs text-purple-600 mt-1">Balance: {balance} USDC</div>
                )}
              </div>
              
              <div className="bg-white/70 rounded-lg p-3">
                <div className="text-xs font-medium text-gray-600 mb-1">TO: Arc Testnet</div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                  <span className="text-sm font-medium">
                    {metamaskAddress ? `${metamaskAddress.slice(0, 4)}...${metamaskAddress.slice(-4)}` : 'Not connected'}
                  </span>
                </div>
                {metamaskAddress && (
                  <div className="text-xs text-blue-600 mt-1">Will receive bridged USDC</div>
                )}
              </div>
            </div>

            {/* Carbon Impact */}
            <div className="bg-white/50 rounded-lg p-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Carbon Impact:</span>
                <span className="font-medium text-green-600">
                  {carbonEmissions ? `~${carbonEmissions.toFixed(3)} kg CO₂` : amount ? 'Calculating...' : 'Enter amount to calculate'}
                </span>
              </div>
              <div className="mt-1 text-xs text-gray-500">
                Carbon credits will be automatically minted to offset this transfer
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label>Transfer Type</Label>
          <TransferTypeSelector value={transferType} onChange={setTransferType} />
          <p className="text-sm text-muted-foreground">
            {transferType === "fast"
              ? "Faster transfers with lower finality threshold (1000 blocks)"
              : "Standard transfers with higher finality (2000 blocks)"}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Source Chain</Label>
            <Select value={String(sourceChain)} onValueChange={(value) => setSourceChain(Number(value))}>
              <SelectTrigger>
                <SelectValue placeholder="Select source chain" />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_CHAINS.map((chainId) => (
                  <SelectItem key={chainId} value={String(chainId)}>
                    {CHAIN_TO_CHAIN_NAME[chainId]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Destination Chain</Label>
            <Select
              value={String(destinationChain)}
              onValueChange={(value) => setDestinationChain(Number(value))}
              disabled={!sourceChain}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select destination chain" />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_CHAINS.filter((chainId) => chainId !== sourceChain).map((chainId) => (
                  <SelectItem key={chainId} value={String(chainId)}>
                    {CHAIN_TO_CHAIN_NAME[chainId]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Amount (USDC)</Label>
          <div className="relative">
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount to transfer"
              min="0"
              max={parseFloat(balance)}
              step="any"
              className="pr-12"
            />
            <span className="absolute right-3 top-2.5 text-sm text-gray-500">USDC</span>
          </div>
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">Available: {balance} USDC</p>
            <button
              type="button"
              onClick={() => setAmount(balance)}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
              disabled={parseFloat(balance) === 0}
            >
              Use Max
            </button>
          </div>
          {parseFloat(balance) === 0 && (
            <div className="text-sm text-amber-600 bg-amber-50 p-2 rounded border">
              ⚠️ No USDC found. Check if:
              <br />• You're connected to the right wallet account
              <br />• Your wallet has USDC on the selected network
              <br />• You're on the correct network in MetaMask/Phantom
            </div>
          )}
          {amount && parseFloat(amount) > parseFloat(balance) && parseFloat(balance) > 0 && (
            <p className="text-sm text-red-500 font-medium">Insufficient balance</p>
          )}
        </div>

        <div className="text-center">
          {showFinalTime ? (
            <div className="text-2xl font-mono">
              <span>{Math.floor(elapsedSeconds / 60).toString().padStart(2, "0")}</span>:
              <span>{(elapsedSeconds % 60).toString().padStart(2, "0")}</span>
            </div>
          ) : (
            <Timer isRunning={isTransferring} initialSeconds={elapsedSeconds} onTick={setElapsedSeconds} />
          )}
        </div>

        <ProgressSteps currentStep={currentStep} />

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Estimated Details</span>
            <span className={`text-sm font-bold ${transferType === "fast" ? "text-green-600" : "text-orange-600"}`}>
              {transferType === "fast" ? "Faster" : "Standard"}
            </span>
          </div>
          <div className="mt-2 space-y-1 text-sm text-gray-600">
            <div className="flex justify-between">
              <span>Gas Fee:</span>
              <span className="font-medium">~0.10 - 0.20 USDC</span>
            </div>
            <div className="flex justify-between">
              <span>Bridge Fee:</span>
              <span className="font-medium">~0.05% of amount</span>
            </div>
            <div className="flex justify-between border-t pt-1 mt-1">
              <span className="font-semibold">Est. Time:</span>
              <span className="font-semibold text-blue-600">
                {transferType === "fast" ? "5-10 min" : "10-15 min"}
              </span>
            </div>
          </div>
        </div>

        <TransferLog logs={logs} />
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
            <span className="font-semibold">❌ Error: </span>{error}
          </div>
        )}
        {/* USDC Setup Guide */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">💰</span>
            <span className="font-semibold text-blue-800">Need Test USDC?</span>
          </div>
          <div className="text-sm text-blue-700 space-y-2">
            <div>
              <strong>For Ethereum/Base Sepolia:</strong>
              <div className="ml-4 mt-1">
                • Get testnet ETH from <a href="https://sepoliafaucet.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Sepolia Faucet</a>
                <br />
                • Get test USDC from <a href="https://faucet.circle.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Circle Faucet</a>
              </div>
            </div>
            <div>
              <strong>For Solana Devnet:</strong>
              <div className="ml-4 mt-1">
                • Get SOL from <a href="https://faucet.solana.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Solana Faucet</a>
                <br />
                • Use our <span className="font-mono bg-gray-100 px-1 rounded">mint-devnet-usdc.js</span> script for test USDC
              </div>
            </div>
            <div>
              <strong>For Arc Testnet:</strong>
              <div className="ml-4 mt-1">
                • Get testnet USDC from <a href="https://faucet.arc.xyz" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Arc Faucet</a>
                <br />
                • USDC is the native currency on Arc - used for gas fees too!
              </div>
            </div>
          </div>
        </div>

        {/* Demo Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">🎭</span>
            <span className="font-semibold text-blue-800">Demo Mode Active</span>
          </div>
          <div className="text-sm text-blue-700 space-y-1">
            <p><strong>Current:</strong> Using mock USDC for safe testing (burn works, attestation/mint simulated)</p>
            <p><strong>Production:</strong> Switch to real test USDC from Circle's faucet for full CCTP flow</p>
            <p><strong>Architecture:</strong> Full Circle CCTP integration with 15+ chain support ✅</p>
          </div>
        </div>

        {/* Carbon Project Info */}
        {carbonProject && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🌱</span>
              <span className="font-semibold text-green-800">Carbon Credit Purchase</span>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Project:</span>
                <span className="font-medium">{carbonProject.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Credits:</span>
                <span className="font-medium">{carbonProject.quantity} CO₂ Credits</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Cost:</span>
                <span className="font-medium">${carbonProject.cost} USDC</span>
              </div>
            </div>
          </div>
        )}

        {/* Carbon Credits Balance */}
        <div className="mb-6">
          <CarbonCreditsBalance walletAddress={phantomAddress || metamaskAddress || undefined} />
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            onClick={handleStartTransfer}
            disabled={isTransferring || currentStep === "completed" || parseFloat(amount) <= 0}
            className={`flex-1 py-3 font-semibold transition-all ${
              isTransferring
                ? "bg-gray-400 cursor-not-allowed opacity-75"
                : currentStep === "completed"
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : parseFloat(amount) > 0 && sourceChain !== destinationChain
                    ? "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg"
                    : "bg-gray-300 cursor-not-allowed text-gray-500"
            }`}
          >
            {isTransferring ? (
              <span className="flex items-center justify-center gap-2">
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Processing...
              </span>
            ) : currentStep === "completed" ? (
              "✅ Transfer Complete"
            ) : useBridgeKit && sourceChain === SupportedChainId.SOLANA_DEVNET && 
                 destinationChain === SupportedChainId.ARC_TESTNET ? (
              `🌉 Bridge Kit: Send ${amount ? `${amount} USDC` : "USDC"}`
            ) : (
              `Send ${amount ? `${amount} USDC` : "USDC"}`
            )}
          </Button>
          {(currentStep === "completed" || currentStep === "error") && (
            <Button variant="outline" onClick={handleReset} className="px-6 py-3">
              Reset
            </Button>
          )}
        </div>
      </CardContent>
    </>
  );
};
