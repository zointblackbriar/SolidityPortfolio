const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Lottery", function () {
  let Lottery, lottery, owner, addr1, addr2;

  beforeEach(async function () {
    Lottery = await ethers.getContractFactory("Lottery");
    [owner, addr1, addr2] = await ethers.getSigners();
    // deploy with dummy VRF params since we won't call actual oracle in unit tests
    lottery = await Lottery.deploy(owner.address, 0, ethers.constants.HashZero);
    await lottery.deployed();
  });

  it("should allow players to enter and track players", async function () {
    await lottery.connect(addr1).enter({ value: ethers.utils.parseEther("0.02") });
    await lottery.connect(addr2).enter({ value: ethers.utils.parseEther("0.03") });

    const players = await lottery.getPlayers();
    expect(players.length).to.equal(2);
    expect(players[0]).to.equal(addr1.address);
    expect(players[1]).to.equal(addr2.address);
  });

  it("should not allow entry with insufficient ETH", async function () {
    await expect(lottery.connect(addr1).enter({ value: ethers.utils.parseEther("0.001") }))
      .to.be.revertedWith("Minimum ETH not met");
  });

  it("manager can pick a winner using test helper", async function () {
    await lottery.connect(addr1).enter({ value: ethers.utils.parseEther("0.02") });
    await lottery.connect(addr2).enter({ value: ethers.utils.parseEther("0.03") });

    // provide deterministic "random" number
    const randomVal = 1; // should pick addr2 because 1 % 2 == 1
    const initialBalance = await ethers.provider.getBalance(addr2.address);

    await lottery.pickWinnerForTest(randomVal);

    const winner = await lottery.recentWinner();
    expect(winner).to.equal(addr2.address);

    const finalBalance = await ethers.provider.getBalance(addr2.address);
    expect(finalBalance).to.be.above(initialBalance);

    const playersAfter = await lottery.getPlayers();
    expect(playersAfter.length).to.equal(0);
  });

  it("non-manager cannot request winner", async function () {
    await expect(lottery.connect(addr1).requestRandomWinner()).to.be.revertedWith("Only manager can call");
  });
});
