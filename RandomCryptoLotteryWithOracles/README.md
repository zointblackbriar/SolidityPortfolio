# Random Crypto Lottery with Oracles

This project demonstrates a simple decentralized lottery contract written in Solidity that uses Chainlink VRF (Verifiable Random Function) to obtain secure randomness when picking a winner.

## Features

- Players enter by sending ETH to the contract
- Manager (deployer) can request randomness from Chainlink VRF
- Winner receives entire contract balance

## Setup

1. Clone repository and install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your Infura key, Rinkeby private key, Chainlink VRF coordinator address, subscription ID and key hash.

3. Compile contracts:
   ```bash
   npx hardhat compile
   ```

4. Run tests locally (Hardhat network):
   ```bash
   npm test
   ```

5. To deploy to a testnet (e.g. Rinkeby):
   ```bash
   npx hardhat run scripts/deploy.js --network rinkeby
   ```

   Make sure the deployed contract is funded with LINK and that your Chainlink VRF subscription has enough funds before calling `requestRandomWinner()`.

6. After deployment you can use the helper scripts:
   ```bash
   LOTTERY_ADDRESS=<deployed address> npx hardhat run scripts/requestRandomWinner.js --network rinkeby
   ```
   This triggers a randomness request; a Chainlink node will fulfill the VRF callback automatically.

   To enter the lottery, simply send ETH to the contract address from any wallet, e.g. using `ethers.js` or Remix.

## License

MIT
