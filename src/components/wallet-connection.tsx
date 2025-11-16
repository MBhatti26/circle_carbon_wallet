"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { connectPhantom } from "@/lib/bridgeKitClient";
import { 
  addNetworkToMetaMask, 
  switchToNetwork, 
  getCurrentChainId, 
  ARC_TESTNET_CONFIG, 
  ETH_SEPOLIA_CONFIG, 
  BASE_SEPOLIA_CONFIG,
  ensureCorrectNetwork 
} from "@/utils/network-utils";

interface WalletConnectionProps {
  onWalletConnected?: (walletType: 'phantom' | 'metamask', address: string) => void;
  onWalletDisconnected?: () => void;
}

interface NetworkInfo {
  chainId: string;
  chainName: string;
}

export function WalletConnection({ onWalletConnected, onWalletDisconnected }: WalletConnectionProps) {
  const [phantomAddress, setPhantomAddress] = useState<string | null>(null);
  const [metamaskAddress, setMetamaskAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [currentNetwork, setCurrentNetwork] = useState<NetworkInfo | null>(null);
  const [isAddingNetwork, setIsAddingNetwork] = useState(false);

  // Check for existing wallet connections on mount
  useEffect(() => {
    checkExistingConnections();
    detectCurrentNetwork();
  }, []);

  const detectCurrentNetwork = async () => {
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        const chainId = await getCurrentChainId();
        if (chainId) {
          let chainName = 'Unknown Network';
          switch (chainId) {
            case ARC_TESTNET_CONFIG.chainId:
              chainName = ARC_TESTNET_CONFIG.chainName;
              break;
            case ETH_SEPOLIA_CONFIG.chainId:
              chainName = ETH_SEPOLIA_CONFIG.chainName;
              break;
            case BASE_SEPOLIA_CONFIG.chainId:
              chainName = BASE_SEPOLIA_CONFIG.chainName;
              break;
          }
          setCurrentNetwork({ chainId, chainName });
        }
      } catch (error) {
        console.log('Could not detect network:', error);
      }
    }
  };

  const checkExistingConnections = async () => {
    // Check MetaMask
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setMetamaskAddress(accounts[0]);
          onWalletConnected?.('metamask', accounts[0]);
        }
      } catch (error) {
        console.log('MetaMask not connected:', error);
      }
    }

    // Check Phantom
    if (typeof window !== 'undefined' && window.solana) {
      try {
        const response = await window.solana.connect({ onlyIfTrusted: true });
        if (response.publicKey) {
          const address = response.publicKey.toString();
          setPhantomAddress(address);
          onWalletConnected?.('phantom', address);
        }
      } catch (error) {
        console.log('Phantom not connected:', error);
      }
    }
  };

  const connectMetaMask = async () => {
    setIsConnecting(true);
    try {
      if (!window.ethereum) {
        alert('MetaMask is not installed. Please install MetaMask and try again.');
        return;
      }

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length > 0) {
        setMetamaskAddress(accounts[0]);
        onWalletConnected?.('metamask', accounts[0]);
        
        // Detect current network after connection
        await detectCurrentNetwork();
      }
    } catch (error) {
      console.error('Failed to connect MetaMask:', error);
      alert('Failed to connect to MetaMask. Please try again.');
    } finally {
      setIsConnecting(false);
    }
  };

  const addArcTestnet = async () => {
    setIsAddingNetwork(true);
    try {
      await addNetworkToMetaMask(ARC_TESTNET_CONFIG);
      await detectCurrentNetwork();
      alert('Arc Testnet has been added to MetaMask successfully!');
    } catch (error: any) {
      console.error('Failed to add Arc Testnet:', error);
      if (error.message.includes('rejected')) {
        alert('Please accept the network addition in MetaMask to continue.');
      } else {
        alert('Failed to add Arc Testnet. Please try again or add it manually.');
      }
    } finally {
      setIsAddingNetwork(false);
    }
  };

  const switchToArcTestnet = async () => {
    setIsAddingNetwork(true);
    try {
      await switchToNetwork(ARC_TESTNET_CONFIG.chainId);
      await detectCurrentNetwork();
    } catch (error: any) {
      console.error('Failed to switch to Arc Testnet:', error);
      if (error.message.includes('rejected')) {
        alert('Please accept the network switch in MetaMask to continue.');
      } else {
        alert('Failed to switch to Arc Testnet. Please try again.');
      }
    } finally {
      setIsAddingNetwork(false);
    }
  };

  const connectPhantomWallet = async () => {
    setIsConnecting(true);
    try {
      if (!window.solana) {
        alert('Phantom wallet is not installed. Please install Phantom and try again.');
        return;
      }

      const response = await window.solana.connect();
      if (response.publicKey) {
        const address = response.publicKey.toString();
        setPhantomAddress(address);
        onWalletConnected?.('phantom', address);
      }
    } catch (error) {
      console.error('Failed to connect Phantom:', error);
      alert('Failed to connect to Phantom. Please install Phantom wallet and try again.');
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectMetaMask = () => {
    setMetamaskAddress(null);
    onWalletDisconnected?.();
  };

  const disconnectPhantom = () => {
    setPhantomAddress(null);
    onWalletDisconnected?.();
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="text-center">🌉 Bridge Kit Wallet Connection</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* MetaMask Connection */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center text-white text-sm font-bold">
                M
              </div>
              <span className="font-medium">MetaMask (Arc Testnet)</span>
            </div>
            
            {metamaskAddress ? (
              <div className="space-y-2">
                <div className="text-sm text-green-600 bg-green-50 p-2 rounded border">
                  ✅ Connected: {formatAddress(metamaskAddress)}
                </div>
                {/* Network Status and Controls */}
                <div className="space-y-2">
                  {currentNetwork && (
                    <div className="text-xs p-2 rounded border bg-blue-50 border-blue-200">
                      <div className="font-medium text-blue-800">Current Network:</div>
                      <div className="text-blue-600">{currentNetwork.chainName}</div>
                    </div>
                  )}
                  
                  {currentNetwork?.chainId !== ARC_TESTNET_CONFIG.chainId && (
                    <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded border">
                      <div className="font-medium mb-1">⚠️ Not on Arc Testnet</div>
                      <div className="mb-2">For the best experience, switch to Arc Testnet where USDC is the native currency.</div>
                      <div className="flex gap-2">
                        <Button 
                          onClick={switchToArcTestnet}
                          disabled={isAddingNetwork}
                          className="text-xs bg-blue-500 text-white hover:bg-blue-600 px-2 py-1 h-6"
                          size="sm"
                        >
                          {isAddingNetwork ? 'Switching...' : 'Switch to Arc Testnet'}
                        </Button>
                        <Button 
                          onClick={addArcTestnet}
                          disabled={isAddingNetwork}
                          className="text-xs bg-amber-500 text-white hover:bg-amber-600 px-2 py-1 h-6"
                          size="sm"
                        >
                          {isAddingNetwork ? 'Adding...' : 'Add Arc Testnet'}
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {currentNetwork?.chainId === ARC_TESTNET_CONFIG.chainId && (
                    <div className="text-xs text-green-600 bg-green-50 p-2 rounded border">
                      ✅ Perfect! You're on Arc Testnet - USDC transfers work seamlessly here.
                    </div>
                  )}
                  
                  <Button 
                    onClick={() => window.ethereum?.request({ method: 'wallet_requestPermissions', params: [{ eth_accounts: {} }] })}
                    className="w-full text-xs bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200 h-7"
                    size="sm"
                  >
                    Switch Account in MetaMask
                  </Button>
                </div>
                <Button 
                  onClick={disconnectMetaMask}
                  className="w-full border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm px-3 py-1"
                >
                  Disconnect
                </Button>
              </div>
            ) : (
              <Button 
                onClick={connectMetaMask}
                disabled={isConnecting}
                className="w-full bg-orange-500 hover:bg-orange-600"
              >
                {isConnecting ? 'Connecting...' : 'Connect MetaMask'}
              </Button>
            )}
          </div>

          {/* Phantom Connection */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-white text-sm font-bold">
                P
              </div>
              <span className="font-medium">Phantom (Solana)</span>
            </div>
            
            {phantomAddress ? (
              <div className="space-y-2">
                <div className="text-sm text-green-600 bg-green-50 p-2 rounded border">
                  ✅ Connected: {formatAddress(phantomAddress)}
                </div>
                <Button 
                  onClick={disconnectPhantom}
                  className="w-full border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm px-3 py-1"
                >
                  Disconnect
                </Button>
              </div>
            ) : (
              <Button 
                onClick={connectPhantomWallet}
                disabled={isConnecting}
                className="w-full bg-purple-500 hover:bg-purple-600"
              >
                {isConnecting ? 'Connecting...' : 'Connect Phantom'}
              </Button>
            )}
          </div>
        </div>

        {/* Connection Status */}
        {(phantomAddress && metamaskAddress) && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-center">
            <span className="text-green-700 font-medium">
              🚀 Ready for Bridge Kit transfers! Both wallets connected.
            </span>
          </div>
        )}

        {(!phantomAddress || !metamaskAddress) && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-center text-sm text-blue-700">
            Connect both wallets to enable seamless Solana ↔ Arc transfers via Bridge Kit
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// TypeScript declarations for wallet objects  
declare global {
  interface Window {
    ethereum?: any;
  }
}
