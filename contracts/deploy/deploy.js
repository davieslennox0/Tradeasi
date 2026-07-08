const { ethers } = require("hardhat");
const fs = require("fs");

// Arc testnet constants (docs.arc.io, verified July 2026)
const USDC = process.env.USDC_ADDRESS || "0x3600000000000000000000000000000000000000";
const USYC = process.env.USYC_TOKEN_ADDRESS || "0xe9185F0c5F296Ed1797AaE4238D26CCaBEadb86C";
const USYC_TELLER = process.env.USYC_TELLER_ADDRESS || "0x9fdF14c5B14173D74C08Af27AebFf39240dC105A";

async function main() {
  const [deployer] = await ethers.getSigners();
  const agent = process.env.AGENT_ADDRESS || deployer.address;

  console.log(`Deployer: ${deployer.address}`);
  console.log(`Agent signer: ${agent}`);
  console.log(`Balance: ${ethers.formatEther(await ethers.provider.getBalance(deployer.address))} USDC (native)`);

  const account = await (await ethers.getContractFactory("TradeasiAccount")).deploy();
  await account.waitForDeployment();
  console.log(`TradeasiAccount: ${await account.getAddress()}`);

  const vault = await (await ethers.getContractFactory("TradeasiVault")).deploy(USDC, agent);
  await vault.waitForDeployment();
  console.log(`TradeasiVault:   ${await vault.getAddress()}`);

  const stream = await (await ethers.getContractFactory("TradeasiStream")).deploy(USDC, agent);
  await stream.waitForDeployment();
  console.log(`TradeasiStream:  ${await stream.getAddress()}`);

  const credit = await (await ethers.getContractFactory("TradeasiCredit")).deploy(agent);
  await credit.waitForDeployment();
  console.log(`TradeasiCredit:  ${await credit.getAddress()}`);

  const yieldc = await (await ethers.getContractFactory("TradeasiYield")).deploy(USDC, USYC, USYC_TELLER, agent);
  await yieldc.waitForDeployment();
  console.log(`TradeasiYield:   ${await yieldc.getAddress()}`);

  const addresses = {
    chainId: 5042002,
    ACCOUNT_ADDRESS: await account.getAddress(),
    VAULT_ADDRESS: await vault.getAddress(),
    STREAM_ADDRESS: await stream.getAddress(),
    CREDIT_ADDRESS: await credit.getAddress(),
    YIELD_ADDRESS: await yieldc.getAddress(),
  };
  fs.writeFileSync("deployed-addresses.json", JSON.stringify(addresses, null, 2));
  console.log("\nSaved to deployed-addresses.json");
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
