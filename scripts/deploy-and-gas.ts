import hre from "hardhat";
import fs from "node:fs";

const CAPACITY = 11n;
const UNIT_PRICE = 4n;

async function deployContractWithReceipt(
  hreInstance: typeof hre,
  viem: any,
  walletClient: any,
  publicClient: any,
  contractName: string,
  args: bigint[]
) {
  const artifact = await hreInstance.artifacts.readArtifact(contractName);
  const hash = await walletClient.deployContract({
    abi: artifact.abi,
    bytecode: artifact.bytecode as `0x${string}`,
    args,
  });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  const contract = await viem.getContractAt(contractName as any, receipt.contractAddress!);
  return { contract, receipt };
}

async function main() {
  const connection = await hre.network.create();
  const { viem } = connection;
  const publicClient = await viem.getPublicClient();
  const [owner, studentA] = await viem.getWalletClients();
  const chainId = await publicClient.getChainId();

  const lines: string[] = [];
  lines.push(`chainId=${chainId}`);
  lines.push(`owner=${owner.account.address}`);
  lines.push(`studentA=${studentA.account.address}`);
  lines.push(`capacity=${CAPACITY} unitPrice=${UNIT_PRICE}`);

  // D1: baseline deployment + grant 3*P, book(2), cancel(1)
  const { contract: baseContract, receipt: baseDeployReceipt } = await deployContractWithReceipt(
    hre,
    viem,
    owner,
    publicClient,
    "WorkshopBooking",
    [CAPACITY, UNIT_PRICE]
  );
  lines.push(`D1_BASE_DEPLOY address=${baseContract.address} tx=${baseDeployReceipt.transactionHash} gasUsed=${baseDeployReceipt.gasUsed}`);

  const grantHash = await baseContract.write.grantCredits([studentA.account.address, 3n * UNIT_PRICE]);
  const grantReceipt = await publicClient.waitForTransactionReceipt({ hash: grantHash });
  lines.push(`D1_GRANT tx=${grantHash} gasUsed=${grantReceipt.gasUsed} creditsA=${await baseContract.read.credits([studentA.account.address])}`);

  const book2Hash = await baseContract.write.book([2n], { account: studentA.account });
  const book2Receipt = await publicClient.waitForTransactionReceipt({ hash: book2Hash });
  lines.push(`D1_BOOK_2 tx=${book2Hash} gasUsed=${book2Receipt.gasUsed} seatsA=${await baseContract.read.seats([studentA.account.address])} totalBooked=${await baseContract.read.totalBooked()} avail=${await baseContract.read.availableSeats()} creditsA=${await baseContract.read.credits([studentA.account.address])}`);

  const cancel1Hash = await baseContract.write.cancel([1n], { account: studentA.account });
  const cancel1Receipt = await publicClient.waitForTransactionReceipt({ hash: cancel1Hash });
  lines.push(`D1_CANCEL_1 tx=${cancel1Hash} gasUsed=${cancel1Receipt.gasUsed} seatsA=${await baseContract.read.seats([studentA.account.address])} totalBooked=${await baseContract.read.totalBooked()} avail=${await baseContract.read.availableSeats()} creditsA=${await baseContract.read.credits([studentA.account.address])}`);

  // D2: controlled comparison (fresh deploy + grant 3*P + first book(1))
  const { contract: base2, receipt: base2Receipt } = await deployContractWithReceipt(
    hre,
    viem,
    owner,
    publicClient,
    "WorkshopBooking",
    [CAPACITY, UNIT_PRICE]
  );
  await base2.write.grantCredits([studentA.account.address, 3n * UNIT_PRICE]);
  const baseBook1Hash = await base2.write.book([1n], { account: studentA.account });
  const baseBook1Receipt = await publicClient.waitForTransactionReceipt({ hash: baseBook1Hash });

  const { contract: imm, receipt: immReceipt } = await deployContractWithReceipt(
    hre,
    viem,
    owner,
    publicClient,
    "WorkshopBookingImmutable",
    [CAPACITY, UNIT_PRICE]
  );
  await imm.write.grantCredits([studentA.account.address, 3n * UNIT_PRICE]);
  const immBook1Hash = await imm.write.book([1n], { account: studentA.account });
  const immBook1Receipt = await publicClient.waitForTransactionReceipt({ hash: immBook1Hash });

  lines.push(`D2_BASE_DEPLOY gasUsed=${base2Receipt.gasUsed} BASE_BOOK_1 gasUsed=${baseBook1Receipt.gasUsed}`);
  lines.push(`D2_IMM_DEPLOY  gasUsed=${immReceipt.gasUsed} IMM_BOOK_1  gasUsed=${immBook1Receipt.gasUsed}`);

  const out = lines.join("\n") + "\n";
  fs.writeFileSync("artifacts/d1-d2-trace.txt", out, "utf8");
  console.log(out);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
