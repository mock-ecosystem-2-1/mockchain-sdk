/**
 * mockchain-sdk — a tiny deterministic in-memory SDK used as a stand-in for a
 * real chain SDK so documentation examples can be executed end-to-end without
 * a live RPC, wallet, or gas.
 *
 * Surface area mirrors a real client SDK on purpose:
 *   - VERSION                          string
 *   - Client.connect(rpcUrl)           -> Client
 *   - client.getBalance(address)       -> Promise<bigint>
 *   - client.sendTransaction(to, amt)  -> Promise<string>   (tx hash)
 *   - Wallet.fromPrivateKey(pk)        -> Wallet
 *   - wallet.address                   string
 *   - wallet.sign(message)             -> string
 *
 * Determinism: every operation is a pure function of its inputs and a small
 * in-process ledger seeded from address hashes. Examples can assert on
 * concrete values.
 */

export const VERSION = "1.0.0";

const MASK_64 = (1n << 64n) - 1n;

function fnv1a64(input: string): bigint {
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  for (let i = 0; i < input.length; i++) {
    hash ^= BigInt(input.charCodeAt(i));
    hash = (hash * prime) & MASK_64;
  }
  return hash;
}

function hex(value: bigint, width: number): string {
  let h = value.toString(16);
  if (h.length < width) h = h.padStart(width, "0");
  return h.slice(-width);
}

interface LedgerEntry {
  balance: bigint;
  nonce: number;
}

const LEDGER: Map<string, LedgerEntry> = new Map();

function entry(address: string): LedgerEntry {
  let e = LEDGER.get(address);
  if (e) return e;
  e = { balance: fnv1a64(`balance:${address}`) % 1_000_000n, nonce: 0 };
  LEDGER.set(address, e);
  return e;
}

export interface TransactionReceipt {
  hash: string;
  from: string;
  to: string;
  amount: bigint;
  nonce: number;
}

export class Client {
  readonly rpcUrl: string;

  private constructor(rpcUrl: string) {
    this.rpcUrl = rpcUrl;
  }

  static connect(rpcUrl: string): Client {
    if (!rpcUrl) throw new Error("Client.connect requires an rpcUrl");
    return new Client(rpcUrl);
  }

  async getBalance(address: string): Promise<bigint> {
    if (!address) throw new Error("getBalance requires an address");
    return entry(address).balance;
  }

  async sendTransaction(to: string, amount: bigint, from = "0x" + hex(fnv1a64("default-sender"), 40)): Promise<string> {
    if (!to) throw new Error("sendTransaction requires a 'to' address");
    if (typeof amount !== "bigint") throw new Error("amount must be a bigint");
    if (amount <= 0n) throw new Error("amount must be positive");
    const src = entry(from);
    const dst = entry(to);
    src.nonce += 1;
    dst.balance += amount;
    src.balance = src.balance >= amount ? src.balance - amount : 0n;
    const hash = "0x" + hex(fnv1a64(`tx:${from}:${to}:${amount}:${src.nonce}`), 64);
    return hash;
  }
}

export class Wallet {
  readonly address: string;
  private readonly privateKey: string;

  private constructor(privateKey: string) {
    if (!privateKey) throw new Error("Wallet.fromPrivateKey requires a key");
    this.privateKey = privateKey;
    this.address = "0x" + hex(fnv1a64(`addr:${privateKey}`), 40);
  }

  static fromPrivateKey(privateKey: string): Wallet {
    return new Wallet(privateKey);
  }

  sign(message: string): string {
    const h = fnv1a64(`${this.privateKey}|${message}`);
    return "0xsig" + hex(h, 16);
  }
}
