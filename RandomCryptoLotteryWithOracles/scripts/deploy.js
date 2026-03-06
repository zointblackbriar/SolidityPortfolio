const hre = require("hardhat");

async function main() {
  const Lottery = await hre.ethers.getContractFactory("Lottery");

  // replace with your own values from Chainlink VRF subscription
  const vrfCoordinator = process.env.VRF_COORDINATOR;
  const subscriptionId = process.env.VRF_SUBSCRIPTION_ID;
  const keyHash = process.env.KEY_HASH;

  const lottery = await Lottery.deploy(vrfCoordinator, subscriptionId, keyHash);
  await lottery.deployed();

  console.log("Lottery deployed to:", lottery.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
