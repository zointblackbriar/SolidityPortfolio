const hre = require("hardhat");

async function main() {
  const lotteryAddress = process.env.LOTTERY_ADDRESS;
  if (!lotteryAddress) {
    throw new Error("Please set LOTTERY_ADDRESS in your .env file");
  }

  const Lottery = await hre.ethers.getContractFactory("Lottery");
  const lottery = Lottery.attach(lotteryAddress);

  const tx = await lottery.requestRandomWinner();
  console.log("Requested randomness, tx hash:", tx.hash);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});