// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title TradeasiAccount — business account + @handle registry
contract TradeasiAccount {
    mapping(bytes32 => address) public handles; // @handle → wallet
    mapping(address => string) public names;    // wallet → @handle
    mapping(address => bool) public registered;

    event BusinessRegistered(address wallet, string handle);

    function register(string calldata handle) external {
        bytes32 key = keccak256(abi.encodePacked(handle));
        require(handles[key] == address(0), "Handle taken");
        require(!registered[msg.sender], "Already registered");
        handles[key] = msg.sender;
        names[msg.sender] = handle;
        registered[msg.sender] = true;
        emit BusinessRegistered(msg.sender, handle);
    }

    function resolve(string calldata handle) external view returns (address) {
        return handles[keccak256(abi.encodePacked(handle))];
    }
}
