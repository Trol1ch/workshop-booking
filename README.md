# WorkshopBooking (Blockchain Practices, Assignment 2)

- Student: Sagadiyev Muslim Bolatuly, ID `240119` (`n = 19`)
- Parameters: `capacity C = 10 + (19 mod 6) = 11`, `unitPrice P = 1 + (19 mod 4) = 4`
- Tools: Node.js 26.15.1, Hardhat 3.25.0, Solidity 0.8.39 (EVM `osaka`), OpenZeppelin Contracts 5.6.1, viem 2.58.15
- Exact dependency versions are locked in `package-lock.json`

## Setup and run (PowerShell)

```powershell
npm ci
npx hardhat build
npx hardhat test                              # T1-T10 for both versions (20 tests)
npx hardhat test --coverage                   # tests with coverage
npx hardhat run scripts/deploy-and-gas.ts     # local deployment (D1) and gas comparison (D2)
```

The first build downloads the Solidity compiler, so an internet connection is needed.
The script writes its trace to `docs/d1-d2-trace.txt`. Only local test accounts are used.

## Layout

- `contracts/WorkshopBooking.sol` - baseline contract
- `contracts/BookingMath.sol` - library with `cost(quantity, price)`, used by both versions
- `contracts/WorkshopBookingImmutable.sol` - same behaviour, `unitPrice` is `immutable`
- `test/WorkshopBooking.ts` - T1-T10, run against both contracts
- `scripts/deploy-and-gas.ts` - deployment, interaction trace and gas measurement
- `docs/` - diagram, state notes, gas notes and saved outputs
