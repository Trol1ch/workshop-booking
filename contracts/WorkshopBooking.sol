// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract WorkshopBooking is Ownable {
	uint256 public capacity;
	uint256 public unitPrice;
	uint256 public totalBooked;
	mapping(address => uint256) public credits;
	mapping(address => uint256) public seats;
    constructor(uint256 capacity_, uint256 unitPrice_) Ownable(msg.sender) {
require(capacity_ > 0, "capacity must be positive");
require(unitPrice_ > 0, "unitPrice must be positive");
capacity = capacity_;
unitPrice = unitPrice_;}
}