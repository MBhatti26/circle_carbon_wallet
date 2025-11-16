# 🚀 Quick Setup Guide for Demo Users

This guide helps you set up the carbon credit marketplace demo on your own system with real wallet connections.

## 🎯 Demo Flow Overview

1. **Browse** carbon credit projects in the marketplace
2. **Connect** your MetaMask and Phantom wallets  
3. **Transfer** test USDC cross-chain (Solana ↔ EVM chains)
4. **Receive** carbon credits automatically after transfer
5. **View** your carbon credit balance in real-time

## 📋 Prerequisites

### Required Wallets
- **MetaMask** - For EVM chains (Ethereum Sepolia, Arc Testnet, Base Sepolia)
- **Phantom** - For Solana (Devnet for testing)

### Required Test Funds

#### For MetaMask (EVM Chains):
1. **Ethereum Sepolia Testnet:**
   - Get testnet ETH: [Sepolia Faucet](https://sepoliafaucet.com)
   - Get test USDC: [Circle Faucet](https://faucet.circle.com)

2. **Base Sepolia Testnet:**
   - Get testnet ETH: [Base Sepolia Faucet](https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet)
   - Get test USDC: [Circle Faucet](https://faucet.circle.com)

3. **Arc Testnet:**
   - Get testnet USDC: [Arc Faucet](https://faucet.arc.xyz)
   - Note: USDC is the native currency on Arc Testnet

#### For Phantom (Solana):
1. **Solana Devnet:**
   - Get SOL: [Solana Faucet](https://faucet.solana.com)
   - For USDC: Run the included `scripts/mint-devnet-usdc.js` script

## 🛠️ Setup Steps

### 1. Install and Run the App
```bash
git clone [repository-url]
cd circle-carbon-wallet
npm install
npm run dev
```

### 2. Connect Your Wallets
- The app will prompt you to connect both MetaMask and Phantom
- **MetaMask**: Used for EVM chains (Ethereum, Arc, Base, etc.)
- **Phantom**: Used for Solana Devnet

### 3. Add Networks to MetaMask
The app includes automatic network addition buttons:
- **Arc Testnet** - Click "Add Arc Testnet" when prompted
- **Ethereum Sepolia** - Usually already available
- **Base Sepolia** - Click "Add Base Sepolia" if needed

### 4. Get Test USDC
Follow the links in the app's "Need Test USDC?" section:

**Option A: Quick Test (Recommended)**
- Use the demo with mock USDC (burn works, attestation/mint simulated)
- Perfect for showcasing the full user experience

**Option B: Full CCTP Flow**
- Get real test USDC from faucets
- Experience the complete Circle CCTP protocol

## 🎮 Demo Scenarios

### Scenario 1: Solana → Arc Testnet
**Perfect for judges - showcases cross-ecosystem bridging**
1. Connect Phantom wallet (Solana Devnet)
2. Connect MetaMask wallet (Arc Testnet)  
3. Browse marketplace and select a carbon project
4. Initiate USDC transfer from Solana to Arc
5. Watch carbon credits automatically added to your account

### Scenario 2: Ethereum Sepolia → Arc Testnet  
**Great for traditional DeFi users**
1. Connect MetaMask (make sure you're on Ethereum Sepolia)
2. Get test USDC from Circle's faucet
3. Transfer to Arc Testnet
4. Receive carbon credits

### Scenario 3: Base Sepolia → Ethereum Sepolia
**Showcases EVM-to-EVM transfers**
1. Start with Base Sepolia testnet
2. Transfer USDC to Ethereum Sepolia
3. Carbon credits added to your account

## 🚨 Troubleshooting

### "MetaMask Not Connected"
- Ensure MetaMask is installed and unlocked
- Click "Connect MetaMask" and approve the connection
- Check that you're on the correct network

### "Phantom Not Connected" 
- Ensure Phantom wallet is installed
- Click "Connect Phantom" and approve the connection
- Make sure you're on Solana Devnet

### "Network Not Added"
- Use the "Add [Network]" buttons in the wallet connection section
- The app will guide you through adding networks automatically

### "Insufficient USDC Balance"
- Get test USDC from the faucets listed in the app
- For Solana: Use the `scripts/mint-devnet-usdc.js` script
- For EVM chains: Use Circle's faucet

### "Transfer Stuck"
- Check that both wallets are connected
- Ensure you have native tokens for gas fees (ETH, SOL, etc.)
- Try refreshing the page and reconnecting wallets

## 🌟 Demo Highlights for Judges

1. **Real Wallet Integration** - Connects to actual MetaMask and Phantom wallets
2. **Live Balance Fetching** - Shows real USDC balances from connected wallets  
3. **Network Management** - Automatically prompts to add/switch networks
4. **Cross-Chain Transfers** - Real CCTP integration with 15+ supported chains
5. **Carbon Credit Integration** - Automatic credit minting after successful transfers
6. **Real-Time Updates** - Carbon credit balance updates immediately
7. **User-Friendly Flow** - Clear guidance for wallet setup and network switching

## 🔗 Useful Links

- [Circle CCTP Documentation](https://developers.circle.com/stablecoins/docs/cctp-getting-started)
- [Arc Testnet Explorer](https://testnet.arcscan.app/)
- [Solana Devnet Explorer](https://explorer.solana.com/?cluster=devnet)
- [Ethereum Sepolia Explorer](https://sepolia.etherscan.io/)
- [Base Sepolia Explorer](https://sepolia-explorer.base.org/)

---

## 📞 Support

If you run into issues during the demo:
1. Check the browser console for detailed error logs
2. Ensure all wallets are properly connected
3. Verify you have test USDC on the source chain
4. Make sure you're on the correct network

The app includes extensive debugging information in the console to help troubleshoot connection and balance issues.
