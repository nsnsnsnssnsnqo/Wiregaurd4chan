const express = require('express');
const { execSync } = require('child_process');
const app = express();
const port = process.env.PORT || 3000;

const SIGNATURE = "4chan";

function generateKeys() {
    try {
        const privateKey = execSync('wg genkey').toString().trim();
        const publicKey = execSync(`echo ${privateKey} | wg pubkey`).toString().trim();
        return { privateKey, publicKey };
    } catch {
        return null;
    }
}

app.get('/generate', (req, res) => {
    const keys = generateKeys();
    if (keys) {
        res.json({
            success: true,
            signature: SIGNATURE,
            privateKey: keys.privateKey,
            publicKey: keys.publicKey,
            timestamp: new Date().toISOString()
        });
    } else {
        res.status(500).json({ 
            success: false, 
            error: 'Failed to generate keys',
            signature: SIGNATURE
        });
    }
});

app.get('/pubkey', (req, res) => {
    const { privateKey } = req.query;
    if (!privateKey) {
        return res.status(400).json({
            success: false,
            error: 'privateKey required',
            signature: SIGNATURE
        });
    }
    try {
        const publicKey = execSync(`echo ${privateKey} | wg pubkey`).toString().trim();
        res.json({
            success: true,
            signature: SIGNATURE,
            privateKey: privateKey,
            publicKey: publicKey,
            timestamp: new Date().toISOString()
        });
    } catch {
        res.status(500).json({
            success: false,
            error: 'Invalid private key',
            signature: SIGNATURE
        });
    }
});

app.get('/', (req, res) => {
    res.json({
        name: "4chan WireGuard API",
        signature: SIGNATURE,
        endpoints: {
            generate: "/generate",
            pubkey: "/pubkey?privateKey=YOUR_PRIVATE_KEY"
        },
        timestamp: new Date().toISOString()
    });
});

app.listen(port, () => {
    console.log(`🔐 4chan WireGuard API running on port ${port}`);
});
