// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

library BookingMathImmutable {
    function totalCost(uint256 quantity, uint256 unitPrice) internal pure returns (uint256) {
        return quantity * unitPrice;
    }
}

contract WorkshopBookingImmutable is Ownable {
    using BookingMathImmutable for uint256;

    uint256 public capacity;
    uint256 public immutable unitPrice;
    uint256 public totalBooked;

    mapping(address => uint256) public credits;
    mapping(address => uint256) public seats;

    event CreditsGranted(address indexed student, uint256 amount);
    event SeatsBooked(address indexed student, uint256 quantity, uint256 cost);
    event SeatsCancelled(address indexed student, uint256 quantity, uint256 refund);

    modifier positiveQuantity(uint256 quantity) {
        require(quantity > 0, "quantity must be positive");
        _;
    }

    constructor(uint256 capacity_, uint256 unitPrice_) Ownable(msg.sender) {
        require(capacity_ > 0, "capacity must be positive");
        require(unitPrice_ > 0, "unitPrice must be positive");
        capacity = capacity_;
        unitPrice = unitPrice_;
    }

    function grantCredits(address student, uint256 amount) external onlyOwner {
        require(student != address(0), "zero address");
        require(amount > 0, "amount must be positive");
        credits[student] += amount;
        emit CreditsGranted(student, amount);
    }

    function availableSeats() public view returns (uint256) {
        return capacity - totalBooked;
    }

    function book(uint256 quantity) external positiveQuantity(quantity) {
        require(quantity <= availableSeats(), "not enough seats");
        uint256 cost = quantity.totalCost(unitPrice);
        require(credits[msg.sender] >= cost, "insufficient credits");

        credits[msg.sender] -= cost;
        seats[msg.sender] += quantity;
        totalBooked += quantity;

        emit SeatsBooked(msg.sender, quantity, cost);
    }

    function cancel(uint256 quantity) external positiveQuantity(quantity) {
        require(seats[msg.sender] >= quantity, "not enough booked seats");
        uint256 refund = quantity.totalCost(unitPrice);

        seats[msg.sender] -= quantity;
        totalBooked -= quantity;
        credits[msg.sender] += refund;

        emit SeatsCancelled(msg.sender, quantity, refund);
    }
}
