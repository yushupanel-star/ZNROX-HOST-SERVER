const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 3000;

const STORAGE = path.join(__dirname, "sites");

fs.mkdirSync(STORAGE, { recursive: true });

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 1024 * 1024
    }
});

// SERVER STATUS

app.get("/", (req, res) => {
    res.json({
        status: "ONLINE",
        server: "ZNROX HOST",
        version: "1.0.0"
    });
});

// PUBLISH WEBSITE

app.post("/api/publish", upload.single("website"), (req, res) => {

    const username = (req.body.username || "").trim();

    if (!/^[a-zA-Z0-9_-]{3,30}$/.test(username)) {
        return res.status(400).json({
            success: false,
            message: "Invalid username"
        });
    }

    if (!req.file ||
        ![".html", ".htm"].includes(
            path.extname(req.file.originalname).toLowerCase()
        )) {
        return res.status(400).json({
            success: false,
            message: "Select an HTML file"
        });
    }

    const folder = path.join(STORAGE, username);

    fs.mkdirSync(folder, { recursive: true });

    fs.writeFileSync(
        path.join(folder, "index.html"),
        req.file.buffer
    );

    const baseUrl = process.env.PUBLIC_BASE_URL ||
        `${req.protocol}://${req.get("host")}`;

    res.json({
        success: true,
        message: "Website published successfully!",
        url: baseUrl + "/" + username
    });

});

// OPEN WEBSITE

app.get("/:username", (req, res) => {

    const username = req.params.username;

    if (!/^[a-zA-Z0-9_-]{3,30}$/.test(username)) {
        return res.status(400).send("Invalid username");
    }

    const file = path.join(
        STORAGE,
        username,
        "index.html"
    );

    if (!fs.existsSync(file)) {
        return res.status(404).send("Website not found");
    }

    res.setHeader(
        "Content-Security-Policy",
        "sandbox allow-scripts allow-forms"
    );

    res.sendFile(file);

});

app.listen(PORT, "0.0.0.0", () => {
    console.log("ZNROX HOST SERVER RUNNING");
});
