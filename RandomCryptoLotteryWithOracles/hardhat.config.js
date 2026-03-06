require("dotenv").config();
require("@nomiclabs/hardhat-waffle");

// You can load a .env file to keep secrets like API keys/private keys
// Create .env in the project root with INFURA_API_KEY, RINKEBY_PRIVATE_KEY, and VRF_COORDINATOR, etc.

module.exports = {
  solidity: {
    version: "0.8.9",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    hardhat: {
      chainId: 1337
    },
    rinkeby: {
      url: process.env.INFURA_API_KEY || "",
      accounts: process.env.RINKEBY_PRIVATE_KEY ? [process.env.RINKEBY_PRIVATE_KEY] : []
    }
  }
};