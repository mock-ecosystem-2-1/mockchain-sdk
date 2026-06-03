# mockchain-sdk

A tiny, **deterministic, in-memory** stand-in SDK used by the documentation of
the `mockchain` test ecosystem. Every public method is a pure function of its
inputs and a small in-process ledger seeded from address hashes — so docs
examples can run end-to-end with no live RPC, wallet, or gas.

```ts
import { Client, Wallet, VERSION } from "mockchain-sdk";

const client = Client.connect("https://rpc.mockchain.invalid");
console.log(`mockchain-sdk@${VERSION} -> ${client.rpcUrl}`);

const balance = await client.getBalance("0xAAA0000000000000000000000000000000000001");
console.log(`balance = ${balance}`);

const wallet = Wallet.fromPrivateKey("0xdeadbeefcafebabe");
console.log(`signed = ${wallet.sign("hello")}`);
```

## API surface

| Symbol | Purpose |
|---|---|
| `VERSION` | Package semver string (`"1.0.0"`). |
| `Client.connect(rpcUrl)` | Build a `Client` bound to a URL. Throws on empty URL. |
| `client.rpcUrl` | The URL passed to `connect`. |
| `client.getBalance(address)` | Returns a deterministic `bigint` balance for `address`. |
| `client.sendTransaction(to, amount, from?)` | Returns a `0x…` 32-byte tx hash. Throws on bad input. |
| `Wallet.fromPrivateKey(pk)` | Build a `Wallet` deterministically derived from `pk`. |
| `wallet.address` | A `0x…` 20-byte address derived from `pk`. |
| `wallet.sign(message)` | Returns `"0xsig…"` deterministic signature. |

## Build / test

```bash
npm install
npm run build
npm test
```

## License

MIT.
