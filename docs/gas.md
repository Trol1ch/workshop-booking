# Gas Report — WorkshopBooking

- Parameters: `capacity = 11`, `unitPrice = 4` (ID `240119`, `n = 19`)
- Compiler: `solc 0.8.39` (EVM target: `osaka`)
- Test suite: `npx hardhat test` (12 Node.js tests passing, including T1–T10)

## Notes
- `grantCredits`: writes `credits[student]` and emits `CreditsGranted`.
- `book`: checks `positiveQuantity`, available seats, `BookingMath.totalCost`, deducts `credits`, increments `seats` and `totalBooked`, emits `SeatsBooked`.
- `cancel`: checks `positiveQuantity` and booked `seats`, refunds `BookingMath.totalCost`, decrements `seats` and `totalBooked`, emits `SeatsCancelled`.
