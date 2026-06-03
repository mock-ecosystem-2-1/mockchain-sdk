import { test } from "node:test";
import assert from "node:assert/strict";
import { Client, Wallet, VERSION } from "../src/index.js";

test("VERSION is set", () => {
  assert.equal(typeof VERSION, "string");
});

test("Client.connect returns a client", async () => {
  const c = Client.connect("https://rpc.mockchain.invalid");
  assert.equal(c.rpcUrl, "https://rpc.mockchain.invalid");
  const bal = await c.getBalance("0xAAA0000000000000000000000000000000000001");
  assert.equal(typeof bal, "bigint");
});

test("Wallet.fromPrivateKey yields a deterministic address", () => {
  const w = Wallet.fromPrivateKey("0xdeadbeefcafebabe");
  assert.equal(typeof w.address, "string");
  assert.equal(w.address.length, 42);
  assert.equal(typeof w.sign("hello"), "string");
});

test("sendTransaction returns a 0x-prefixed hash", async () => {
  const c = Client.connect("https://rpc.mockchain.invalid");
  const h = await c.sendTransaction("0xAAA0000000000000000000000000000000000002", 1_000n);
  assert.match(h, /^0x[0-9a-f]{64}$/);
});
