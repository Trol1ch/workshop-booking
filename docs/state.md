| Variable    | Type                        | Purpose                                                                  | Who can change it                                                                                                                 |

| ----------- | --------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------                              |

| capacity    | uint256                     | Maximum number of places at the workshop                                 | No one, the value is set once when the contract is created                                                                        |

| unitPrice   | uint256	                    | Price in credits of one seat                                             | No one, the value is set once in the constructor and there is no setter. It is a regular storage variable, so every read costs gas|

| totalBooked | uint256                     | Total number of seats booked by all students                             | Nobody directly; it changes only inside book (increases) and cancel (decreases), called by students                               |

| credits     | mapping(address => uint256) | Credit balance of each student                                           | The owner adds credits through grantCredits; book and cancel change them when called by that student                              |

| seats       | mapping(address => uint256) | Number of seats booked by each student                                   | Only the student themselves, through book and cancel, for their own address (msg.sender)                                          |

| owner       | address                     | Administrator of the contract, the only one allowed to call grantCredits | The current owner, through transferOwnership or renounceOwnership (Ownable from OpenZeppelin)                                     |

