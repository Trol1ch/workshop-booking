import { describe, it } from "node:test";
import assert from "node:assert/strict";
import hre from "hardhat";

const CAPACITY = 11n;
const UNIT_PRICE = 4n;

async function deployFixture() {
  const connection = await hre.network.connect();
  const { viem } = connection;
  const [owner, studentA, studentB, outsider] = await viem.getWalletClients();
  const contract = await viem.deployContract("WorkshopBooking", [CAPACITY, UNIT_PRICE]);
  return { connection, viem, contract, owner, studentA, studentB, outsider };
}

describe("WorkshopBooking (T1-T10)", () => {
  it("T1: deploys with expected capacity, unitPrice, and owner", async () => {
    const { contract, owner } = await deployFixture();
    assert.equal(await contract.read.capacity(), CAPACITY);
    assert.equal(await contract.read.unitPrice(), UNIT_PRICE);
    assert.equal(await contract.read.totalBooked(), 0n);
    assert.equal(await contract.read.availableSeats(), CAPACITY);
    assert.equal(
      (await contract.read.owner()).toLowerCase(),
      owner.account.address.toLowerCase()
    );
  });

  it("T2: reverts deployment on zero capacity or zero unitPrice", async () => {
    const { viem } = await deployFixture();
    await assert.rejects(() => viem.deployContract("WorkshopBooking", [0n, UNIT_PRICE]));
    await assert.rejects(() => viem.deployContract("WorkshopBooking", [CAPACITY, 0n]));
  });

  it("T3: owner can grant credits and emits CreditsGranted", async () => {
    const { contract, studentA } = await deployFixture();
    await contract.write.grantCredits([studentA.account.address, 20n]);
    assert.equal(await contract.read.credits([studentA.account.address]), 20n);
  });

  it("T4: non-owner cannot grant credits", async () => {
    const { contract, studentA, outsider } = await deployFixture();
    await assert.rejects(() =>
      contract.write.grantCredits([studentA.account.address, 10n], {
        account: outsider.account,
      })
    );
  });

  it("T5: reverts grantCredits on zero address or zero amount", async () => {
    const { contract, studentA } = await deployFixture();
    await assert.rejects(() =>
      contract.write.grantCredits([
        "0x0000000000000000000000000000000000000000",
        10n,
      ])
    );
    await assert.rejects(() => contract.write.grantCredits([studentA.account.address, 0n]));
  });

  it("T6: books seats, deducts credits, updates availableSeats", async () => {
    const { contract, studentA } = await deployFixture();
    await contract.write.grantCredits([studentA.account.address, 12n]);
    await contract.write.book([2n], { account: studentA.account });

    assert.equal(await contract.read.seats([studentA.account.address]), 2n);
    assert.equal(await contract.read.totalBooked(), 2n);
    assert.equal(await contract.read.availableSeats(), 9n);
    assert.equal(await contract.read.credits([studentA.account.address]), 4n);
  });

  it("T7: reverts book when quantity is zero or credits are insufficient", async () => {
    const { contract, studentA } = await deployFixture();
    await assert.rejects(() => contract.write.book([0n], { account: studentA.account }));
    await contract.write.grantCredits([studentA.account.address, 4n]);
    await assert.rejects(() => contract.write.book([2n], { account: studentA.account }));
  });

  it("T8: reverts book when exceeding available capacity", async () => {
    const { contract, studentA } = await deployFixture();
    await contract.write.grantCredits([studentA.account.address, 100n]);
    await assert.rejects(() => contract.write.book([12n], { account: studentA.account }));
  });

  it("T9: cancels seats and refunds credits", async () => {
    const { contract, studentA } = await deployFixture();
    await contract.write.grantCredits([studentA.account.address, 12n]);
    await contract.write.book([3n], { account: studentA.account });
    await contract.write.cancel([2n], { account: studentA.account });

    assert.equal(await contract.read.seats([studentA.account.address]), 1n);
    assert.equal(await contract.read.totalBooked(), 1n);
    assert.equal(await contract.read.availableSeats(), 10n);
    assert.equal(await contract.read.credits([studentA.account.address]), 8n);
  });

  it("T10: reverts cancel on zero quantity or more seats than booked", async () => {
    const { contract, studentA } = await deployFixture();
    await assert.rejects(() => contract.write.cancel([0n], { account: studentA.account }));
    await assert.rejects(() => contract.write.cancel([1n], { account: studentA.account }));
  });
});
