# Contract State & Invariants — WorkshopBooking

## Assignment Parameters
- Student ID: `240119` (`n = 19`)
- `capacity`: `11`
- `unitPrice`: `4`
- `totalBooked`: `0` (initial)

## Storage Layout
- `capacity` (`uint256`): maximum bookable seats.
- `unitPrice` (`uint256`): credit cost per seat.
- `totalBooked` (`uint256`): currently active booked seats across all students.
- `credits` (`mapping(address => uint256)`): available credit balance per student.
- `seats` (`mapping(address => uint256)`): active seats booked per student.

## Invariants
1. `totalBooked <= capacity` and `availableSeats() == capacity - totalBooked`.
2. `credits[address(0)]` is never granted via `grantCredits`.
3. `book(quantity)` and `cancel(quantity)` revert when `quantity == 0`.
4. `cancel(quantity)` refunds `quantity * unitPrice` and never exceeds `seats[msg.sender]`.

## Commits
- `c1050a5`: Complete WorkshopBooking contract with BookingMath, events, book, and cancel
- `5c50b3a`: Add T1-T10 unit tests for WorkshopBooking
