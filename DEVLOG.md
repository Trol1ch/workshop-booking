# Development log

| Date | Commit | What changed | Why / notes |
|---|---|---|---|
| 29.12 | dd09dd1 | Hardhat 3 project, OpenZeppelin 5 | Project setup |
| 29.12 | 6f1feb3 | Diagram and state table | Design (Part A) |
| 29.12 | 73c7ab5 | State variables and constructor checks | Fixed two missing semicolons reported by the compiler |
| 29.12 | c1050a5 | BookingMath, events, book, cancel | Core contract; fixed a file encoding (BOM) problem |
| 29.12 | 5c50b3a, 390fe2d | First tests, state and gas notes | |
| 30.12 | c9de214, a902415, 36fd581, c2a8a49 | README, immutable variant, deploy/gas script, gas notes | `deploymentTransaction` returned undefined, so the script deploys through the wallet client and reads the receipt |
| 30.12 | 8d4a5fc, 180b436 | First history export and report draft | Draft report was rendered incorrectly and later replaced |
| 30.12 | 46dae13 | `totalCost` -> `cost`, event field `cost` -> `totalCost` | Names did not match the specification |
| 30.12 | c2e26c4 | Removed Hardhat template files | They were counted in the test run |
| 30.12 | 0815580, 9681b0e, 883b18a | Regrouped tests to the T1-T3 scenarios, added checks | Tests did not follow the assignment table |
| 30.12 | a6db02a | Full T1-T10 for both versions, coverage output | Missing scenarios, events and unchanged-state checks |
| 30.12 | abc3953 | Event logs and state after every operation | Required by D1 |
| 30.12 | final | `BookingMath` moved to `contracts/BookingMath.sol`, shared by both versions; report updated | The assignment asks for separate source files; tests rerun (20 passing), deployment gas and hashes remeasured |
