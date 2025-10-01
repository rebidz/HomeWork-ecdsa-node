const express = require("express");

const keccak256 = require("ethereum-cryptography/keccak.js").keccak256;
const secp256k1 = require("ethereum-cryptography/secp256k1").secp256k1;
const { utf8ToBytes } = require("ethereum-cryptography/utils");

const app = express();
const cors = require("cors");
const port = 3042;

app.use(cors());
app.use(express.json());

const balances = {
  "0330a1a1033c520ac42c0ad5af720f62567511b2000a4e8193038287743f16def9": 100,
  "020d80c4b23f7bdbf1d0de7927a65d5af5cb249d780ea58f14d06f1b9b1c2c858c": 50,
  "02b73e7a9a7397f6dd1d4ae968fefdf8246b0af9f6cb603812b6c03d26f47cbd5d": 75,
};

app.get("/balance/:address", (req, res) => {
  const { address } = req.params;
  const balance = balances[address] || 0;
  res.send({ balance });
});

app.post("/send", (req, res) => {
  const { sender, recipient, amount, hexSign } = req.body;
  console.log({ sender, recipient, amount, hexSign });

  const TransactionData = { sender, recipient, amount };

  const OrderData = JSON.stringify(TransactionData);
  const Hash = keccak256(utf8ToBytes(OrderData));

  const isSigned = secp256k1.verify(hexSign, Hash, sender);
  console.log("Is signed: ", isSigned);

  if (isSigned) {
    setInitialBalance(sender);
    setInitialBalance(recipient);

    if (balances[sender] < amount) {
      res.status(400).send({message: "Not enough funds!"});
    } else {
      balances[sender] -= amount;
      balances[recipient] += amount;
      res.send({balance: balances[sender]});
    }
  }
  else {
    res.status(400).send({ message: "Not signed!" });
  }
});

app.listen(port, () => {
  console.log(`Listening on port ${port}!`);
});

function setInitialBalance(address) {
  if (!balances[address]) {
    balances[address] = 0;
  }
}
