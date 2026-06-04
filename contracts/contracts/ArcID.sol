// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ArcID {
    struct Identity {
        address addr;
        string username;
        string displayName;
        string bio;
        string avatar; // IPFS hash or URL
        uint256 createdAt;
        uint256 updatedAt;
    }

    mapping(address => Identity) public identities;
    mapping(string => address) public usernameToAddr;
    mapping(string => bool) public usernameTaken;
    address[] public idList;

    function register(string calldata username, string calldata displayName, string calldata bio, string calldata avatar) external {
        require(bytes(identities[msg.sender].username).length == 0, "Already registered");
        require(!usernameTaken[username], "Username taken");
        require(bytes(username).length >= 3, "Username too short");
        usernameTaken[username] = true;
        usernameToAddr[username] = msg.sender;
        identities[msg.sender] = Identity(msg.sender, username, displayName, bio, avatar, block.timestamp, block.timestamp);
        idList.push(msg.sender);
    }

    function update(string calldata displayName, string calldata bio, string calldata avatar) external {
        require(bytes(identities[msg.sender].username).length > 0, "Not registered");
        Identity storage id = identities[msg.sender];
        id.displayName = displayName;
        id.bio = bio;
        id.avatar = avatar;
        id.updatedAt = block.timestamp;
    }

    function getIdentity(address addr) external view returns (Identity memory) { return identities[addr]; }
    function getByUsername(string calldata username) external view returns (Identity memory) {
        return identities[usernameToAddr[username]];
    }
    function getRecent(uint256 count) external view returns (Identity[] memory) {
        uint256 total = idList.length;
        uint256 n = count > total ? total : count;
        Identity[] memory result = new Identity[](n);
        for (uint256 i = 0; i < n; i++) result[i] = identities[idList[total - 1 - i]];
        return result;
    }
    function totalIdentities() external view returns (uint256) { return idList.length; }
}
