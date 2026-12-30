# Gas Report — WorkshopBooking

- Parameters: `capacity = 11`, `unitPrice = 4` (ID `240119`, `n = 19`)
- Compiler: `solc 0.8.39` (EVM target: `osaka`), local chainId `31337`

## D1 Trace (Baseline)
- Deploy: `976661` gas (`0x5fbdb2315678afecb367f032d93f642f64180aa3`, tx `0xbf68533c3d3fd673887cf877beb46e1bbf3ceeebe7427bd630dc109bcf015a06`)
- `grantCredits(12)`: `48588` gas (`creditsA = 12`)
- `book(2)`: `78649` gas (`seatsA = 2`, `totalBooked = 2`, `avail = 9`, `creditsA = 4`)
- `cancel(1)`: `42026` gas (`seatsA = 1`, `totalBooked = 1`, `avail = 10`, `creditsA = 8`)

## D2 Comparison (Baseline vs Immutable)
- Deploy: `976661` vs `973336` (`-3325`, `-0.34%`)
- First `book(1)` after `grantCredits(12)`: `78649` vs `76549` (`-2100`, `-2.67%`)
