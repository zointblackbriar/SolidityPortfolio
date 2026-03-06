// SPDX-License-Identifier: MIT
pragma solidity ^0.8.9;

import "@chainlink/contracts/src/v0.8/vrf/interfaces/VRFCoordinatorV2Interface.sol";
import "@chainlink/contracts/src/v0.8/vrf/VRFConsumerBaseV2.sol";

/// @title A simple lottery that picks a random winner using Chainlink VRF
/// @notice Players enter by sending ETH, owner then triggers requestRandomWords()
/// @dev Requires funding the contract with LINK on testnets
contract Lottery is VRFConsumerBaseV2 {
    address public manager;
    address[] public players;
    
    // Chainlink VRF variables
    VRFCoordinatorV2Interface private immutable vrfCoordinator;
    uint64 private immutable s_subscriptionId;
    bytes32 private immutable keyHash;
    uint32 private callbackGasLimit = 100000;
    uint16 private constant REQUEST_CONFIRMATIONS = 3;
    uint32 private constant NUM_WORDS =  1;

    address public recentWinner;
    uint256 public randomness;

    event PlayerEntered(address indexed player);
    event RequestedRandomness(uint256 requestId);
    event WinnerPicked(address indexed winner, uint256 amount);

    constructor(
        address _vrfCoordinator,
        uint64 _subscriptionId,
        bytes32 _keyHash
    ) VRFConsumerBaseV2(_vrfCoordinator) {
        manager = msg.sender;
        vrfCoordinator = VRFCoordinatorV2Interface(_vrfCoordinator);
        s_subscriptionId = _subscriptionId;
        keyHash = _keyHash;
    }

    modifier onlyManager() {
        require(msg.sender == manager, "Only manager can call");
        _;
    }

    function enter() public payable {
        require(msg.value > .01 ether, "Minimum ETH not met");
        players.push(msg.sender);
        emit PlayerEntered(msg.sender);
    }

    function getPlayers() public view returns (address[] memory) {
        return players;
    }

    function balance() public view returns (uint256) {
        return address(this).balance;
    }

    // manager calls to request randomness and pick winner
    function requestRandomWinner() public onlyManager {
        require(players.length > 0, "No players registered");
        uint256 requestId = vrfCoordinator.requestRandomWords(
            keyHash,
            s_subscriptionId,
            REQUEST_CONFIRMATIONS,
            callbackGasLimit,
            NUM_WORDS
        );
        emit RequestedRandomness(requestId);
    }

    // callback function used by VRF Coordinator
    function fulfillRandomWords(
        uint256, /* requestId */
        uint256[] memory randomWords
    ) internal override {
        randomness = randomWords[0];
        uint256 index = randomness % players.length;
        recentWinner = players[index];
        payable(recentWinner).transfer(address(this).balance);
        emit WinnerPicked(recentWinner, address(this).balance);
        // reset
        players = new address[](0);
    }

    // utility function for testing
    function pickWinnerForTest(uint256 randomValue) public onlyManager {
        require(players.length > 0, "No players");
        uint256 index = randomValue % players.length;
        recentWinner = players[index];
        payable(recentWinner).transfer(address(this).balance);
        players = new address[](0);
    }
}
