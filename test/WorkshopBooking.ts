import { describe, it } from "node:test";
import assert from "node:assert/strict";
import hre from "hardhat";
import { zeroAddress } from "viem";

const C = 11n;
const P = 4n;

// Одни и те же сценарии T1-T10 для обеих версий контракта
for (const name of ["WorkshopBooking", "WorkshopBookingImmutable"] as const) {
  // Свежий деплой для каждого теста
  async function fixture() {
    const { viem } = await hre.network.create();
    const [owner, a, b] = await viem.getWalletClients();
    const contract = await viem.deployContract(name, [C, P]);
    const asA = { account: a.account };
    const asB = { account: b.account };
    const A = a.account.address;
    const B = b.account.address;

    // Проверяет кредиты и места студента и общий счетчик
    async function expectState(who: `0x${string}`, credits: bigint, seats: bigint, total: bigint) {
      assert.equal(await contract.read.credits([who]), credits);
      assert.equal(await contract.read.seats([who]), seats);
      assert.equal(await contract.read.totalBooked(), total);
      assert.equal(await contract.read.availableSeats(), C - total);
    }

    return { viem, contract, owner, A, B, asA, asB, expectState };
  }

  describe(`${name} T1-T10`, () => {
    it("T1: constructor sets state and rejects zero values", async () => {
      const { viem, contract, owner } = await fixture();
      assert.equal((await contract.read.owner()).toLowerCase(), owner.account.address.toLowerCase());
      assert.equal(await contract.read.capacity(), C);
      assert.equal(await contract.read.unitPrice(), P);
      assert.equal(await contract.read.totalBooked(), 0n);
      assert.equal(await contract.read.availableSeats(), C);
      await viem.assertions.revertWith(viem.deployContract(name, [0n, P]), "capacity must be positive");
      await viem.assertions.revertWith(viem.deployContract(name, [C, 0n]), "unitPrice must be positive");
    });

    it("T2: owner grants credits and CreditsGranted is emitted", async () => {
      const { viem, contract, A } = await fixture();
      await viem.assertions.emitWithArgs(
        contract.write.grantCredits([A, 3n * P]), contract, "CreditsGranted", [A, 3n * P]);
      assert.equal(await contract.read.credits([A]), 3n * P);
    });

    it("T3: rejects grant from non-owner, to zero address and of zero amount", async () => {
      const { viem, contract, A, asA, expectState } = await fixture();
      await viem.assertions.revertWithCustomError(
        contract.write.grantCredits([A, P], asA), contract, "OwnableUnauthorizedAccount");
      await viem.assertions.revertWith(contract.write.grantCredits([zeroAddress, P]), "zero address");
      await viem.assertions.revertWith(contract.write.grantCredits([A, 0n]), "amount must be positive");
      assert.equal(await contract.read.credits([zeroAddress]), 0n);
      await expectState(A, 0n, 0n, 0n);
    });

    it("T4: first booking updates state and emits SeatsBooked", async () => {
      const { viem, contract, A, asA, expectState } = await fixture();
      await contract.write.grantCredits([A, 3n * P]);
      await viem.assertions.emitWithArgs(
        contract.write.book([2n], asA), contract, "SeatsBooked", [A, 2n, 2n * P]);
      await expectState(A, P, 2n, 2n);
    });

    it("T5: repeat booking accumulates and student B is unchanged", async () => {
      const { contract, A, B, asA, expectState } = await fixture();
      await contract.write.grantCredits([A, 3n * P]);
      await contract.write.grantCredits([B, 2n * P]);
      await contract.write.book([1n], asA);
      await contract.write.book([2n], asA);
      await expectState(A, 0n, 3n, 3n);
      await expectState(B, 2n * P, 0n, 3n);
    });

    it("T6: rejects book(0)", async () => {
      const { viem, contract, A, asA, expectState } = await fixture();
      await contract.write.grantCredits([A, P]);
      await viem.assertions.revertWith(contract.write.book([0n], asA), "quantity must be positive");
      await expectState(A, P, 0n, 0n);
    });

    it("T7: rejects booking without enough credits", async () => {
      const { viem, contract, A, asA, expectState } = await fixture();
      await contract.write.grantCredits([A, P]);
      await viem.assertions.revertWith(contract.write.book([2n], asA), "insufficient credits");
      await expectState(A, P, 0n, 0n);
    });

    it("T8: rejects booking above remaining capacity", async () => {
      const { viem, contract, A, asA, expectState } = await fixture();
      await contract.write.grantCredits([A, (C + 1n) * P]);
      await viem.assertions.revertWith(contract.write.book([C + 1n], asA), "not enough seats");
      await expectState(A, (C + 1n) * P, 0n, 0n);
    });

    it("T9: partial cancellation refunds credits and emits SeatsCancelled", async () => {
      const { viem, contract, A, asA, expectState } = await fixture();
      await contract.write.grantCredits([A, 3n * P]);
      await contract.write.book([2n], asA);
      await viem.assertions.emitWithArgs(
        contract.write.cancel([1n], asA), contract, "SeatsCancelled", [A, 1n, P]);
      await expectState(A, 2n * P, 1n, 1n);
    });

    it("T10: rejects cancel(0), too many seats and no booking", async () => {
      const { viem, contract, A, B, asA, asB, expectState } = await fixture();
      await contract.write.grantCredits([A, 3n * P]);
      await contract.write.book([2n], asA);
      await viem.assertions.revertWith(contract.write.cancel([0n], asA), "quantity must be positive");
      await viem.assertions.revertWith(contract.write.cancel([3n], asA), "not enough booked seats");
      await viem.assertions.revertWith(contract.write.cancel([1n], asB), "not enough booked seats");
      await expectState(A, P, 2n, 2n);
      await expectState(B, 0n, 0n, 2n);
    });
  });
}
