/**
 * Network utilities for wallet connection and network switching
 */

export interface NetworkConfig {
  chainId: string;
  chainName: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  rpcUrls: string[];
  blockExplorerUrls?: string[];
}

// Arc Testnet configuration for MetaMask
export const ARC_TESTNET_CONFIG: NetworkConfig = {
  chainId: '0x4CE312', // 5042002 in hex
  chainName: 'Arc Testnet',
  nativeCurrency: {
    name: 'USDC',
    symbol: 'USDC',
    decimals: 18,
  },
  rpcUrls: ['https://rpc.testnet.arc.network'],
  blockExplorerUrls: ['https://testnet.arcscan.app/'],
};

// Ethereum Sepolia configuration
export const ETH_SEPOLIA_CONFIG: NetworkConfig = {
  chainId: '0xaa36a7', // 11155111 in hex
  chainName: 'Sepolia test network',
  nativeCurrency: {
    name: 'SepoliaETH',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: ['https://sepolia.infura.io/v3/', 'https://rpc.sepolia.org'],
  blockExplorerUrls: ['https://sepolia.etherscan.io'],
};

// Base Sepolia configuration
export const BASE_SEPOLIA_CONFIG: NetworkConfig = {
  chainId: '0x14a34', // 84532 in hex
  chainName: 'Base Sepolia',
  nativeCurrency: {
    name: 'Ethereum',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: ['https://sepolia.base.org'],
  blockExplorerUrls: ['https://sepolia-explorer.base.org'],
};

/**
 * Add a network to MetaMask
 */
export async function addNetworkToMetaMask(networkConfig: NetworkConfig): Promise<boolean> {
  if (typeof window === 'undefined' || !window.ethereum) {
    console.error('MetaMask not available');
    return false;
  }

  try {
    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [networkConfig],
    });
    return true;
  } catch (error: any) {
    console.error('Failed to add network:', error);
    
    // User rejected the request
    if (error.code === 4001) {
      throw new Error('User rejected adding the network to MetaMask');
    }
    
    // Network already exists, try to switch to it
    if (error.code === -32602) {
      return switchToNetwork(networkConfig.chainId);
    }
    
    throw error;
  }
}

/**
 * Switch to a specific network in MetaMask
 */
export async function switchToNetwork(chainId: string): Promise<boolean> {
  if (typeof window === 'undefined' || !window.ethereum) {
    console.error('MetaMask not available');
    return false;
  }

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId }],
    });
    return true;
  } catch (error: any) {
    console.error('Failed to switch network:', error);
    
    // User rejected the request
    if (error.code === 4001) {
      throw new Error('User rejected switching networks in MetaMask');
    }
    
    // Network not added to MetaMask
    if (error.code === 4902) {
      throw new Error('Network not added to MetaMask. Please add it first.');
    }
    
    throw error;
  }
}

/**
 * Get the current network chain ID from MetaMask
 */
export async function getCurrentChainId(): Promise<string | null> {
  if (typeof window === 'undefined' || !window.ethereum) {
    return null;
  }

  try {
    const chainId = await window.ethereum.request({ method: 'eth_chainId' });
    return chainId;
  } catch (error) {
    console.error('Failed to get current chain ID:', error);
    return null;
  }
}

/**
 * Check if the current network matches the expected chain ID
 */
export async function isOnCorrectNetwork(expectedChainId: string): Promise<boolean> {
  const currentChainId = await getCurrentChainId();
  return currentChainId === expectedChainId;
}

/**
 * Get network configuration by chain ID
 */
export function getNetworkConfig(chainId: number): NetworkConfig | null {
  switch (chainId) {
    case 5042002:
      return ARC_TESTNET_CONFIG;
    case 11155111:
      return ETH_SEPOLIA_CONFIG;
    case 84532:
      return BASE_SEPOLIA_CONFIG;
    default:
      return null;
  }
}

/**
 * Ensure the user is on the correct network, prompt to add/switch if needed
 */
export async function ensureCorrectNetwork(chainId: number): Promise<boolean> {
  const networkConfig = getNetworkConfig(chainId);
  if (!networkConfig) {
    throw new Error(`Unsupported network: ${chainId}`);
  }

  const isCorrect = await isOnCorrectNetwork(networkConfig.chainId);
  if (isCorrect) {
    return true;
  }

  // Try to switch to the network first
  try {
    await switchToNetwork(networkConfig.chainId);
    return true;
  } catch (switchError: any) {
    // If switch failed because network is not added, add it
    if (switchError.message.includes('Network not added')) {
      await addNetworkToMetaMask(networkConfig);
      return true;
    }
    throw switchError;
  }
}
