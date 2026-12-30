# DEVLOG

- 2026-12-29 (`c1050a5`): Implemented `WorkshopBooking.sol` with `BookingMath`, events, `book`, and `cancel`; fixed PowerShell UTF-8 BOM encoding.
- 2026-12-29 (`5c50b3a`): Added `T1–T10` unit tests in `test/WorkshopBooking.ts`.
- 2026-12-29 (`390fe2d`): Added initial `docs/state.md` and `docs/gas.md`.
- 2026-12-30 (`c9de214`): Added `README.md` with parameters (`240119`, `n = 19`, `C = 11`, `P = 4`) and setup commands.
- 2026-12-30 (`a902415`): Added `WorkshopBookingImmutable.sol` with `immutable unitPrice`.
- 2026-12-30 (`36fd581`): Added `scripts/deploy-and-gas.ts` using Hardhat 3 `network.create()` and `viem.getContractAt` after `deploymentTransaction` returned undefined.
