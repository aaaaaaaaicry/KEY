const express = require("express");
const fs = require("fs");
const app = express();

let keys = {};

// carregar keys salvas
if (fs.existsSync("keys.json")) {
    keys = JSON.parse(fs.readFileSync("keys.json"));
}

function save() {
    fs.writeFileSync("keys.json", JSON.stringify(keys, null, 2));
}

// gerar key
app.get("/generate", (req, res) => {
    const key = Math.random().toString(36).substring(2, 10);

    keys[key] = {
        expire: Date.now() + 86400000, // 1 dia
        hwid: null
    };

    save();

    res.json({ key });
});

// validar key
app.get("/validate", (req, res) => {
    const { key, hwid } = req.query;

    if (!keys[key]) return res.send("invalid");
    if (Date.now() > keys[key].expire) return res.send("expired");

    if (!keys[key].hwid) {
        keys[key].hwid = hwid;
        save();
        return res.send("valid");
    }

    if (keys[key].hwid !== hwid) {
        return res.send("hwid mismatch");
    }

    res.send("valid");
});

app.listen(3000, () => console.log("Server ON"));
