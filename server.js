const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, 'data');
const APPLICATIONS_FILE = path.join(DATA_DIR, 'career-applications.json');

app.use(express.static(__dirname));
app.use(express.json());

function ensureDataFile() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (!fs.existsSync(APPLICATIONS_FILE)) {
        fs.writeFileSync(APPLICATIONS_FILE, JSON.stringify([], null, 2), 'utf8');
    }
}

function readApplications() {
    ensureDataFile();
    const raw = fs.readFileSync(APPLICATIONS_FILE, 'utf8');
    try {
        return JSON.parse(raw);
    } catch {
        return [];
    }
}

function writeApplications(applications) {
    ensureDataFile();
    fs.writeFileSync(APPLICATIONS_FILE, JSON.stringify(applications, null, 2), 'utf8');
}

app.post('/api/careers/applications', (req, res) => {
    const { name, email, phone, position, message } = req.body || {};

    if (!name || !email || !phone) {
        return res.status(400).json({ error: 'Name, email and phone are required.' });
    }

    const applications = readApplications();

    const application = {
        id: Date.now().toString(),
        name,
        email,
        phone,
        position: position || 'General application',
        message: message || '',
        createdAt: new Date().toISOString()
    };

    applications.push(application);
    writeApplications(applications);

    res.status(201).json({ success: true });
});

app.get('/api/careers/applications', (req, res) => {
    const applications = readApplications();
    res.json(applications);
});

app.listen(PORT, () => {
    console.log(`Nzuza Attorneys site running at http://localhost:${PORT}`);
});

