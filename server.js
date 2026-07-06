const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(__dirname));

// Storage settings for Multer (Uploaded files)
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Organize files under subfolders named by applicant's Whatsapp or UTR
        const sanitizeHeader = (req.body.utr || 'general').replace(/[^a-zA-Z0-9]/g, '');
        const uploadPath = path.join(__dirname, 'uploads', sanitizeHeader);
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// JSON file to store database submissions
const DB_FILE = path.join(__dirname, 'submissions.json');

function saveSubmission(data) {
    let submissions = [];
    if (fs.existsSync(DB_FILE)) {
        try {
            submissions = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
        } catch (e) {
            submissions = [];
        }
    }
    submissions.push({
        id: Date.now(),
        submittedAt: new Date().toISOString(),
        ...data
    });
    fs.writeFileSync(DB_FILE, JSON.stringify(submissions, null, 4));
}

// 1. Submit Domicile Application
app.post('/api/submit-domicile', upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'aadhar', maxCount: 1 },
    { name: 'marksheet10', maxCount: 1 },
    { name: 'marksheet12', maxCount: 1 }
]), (req, res) => {
    try {
        const filesInfo = {};
        for (const fieldName in req.files) {
            filesInfo[fieldName] = path.relative(__dirname, req.files[fieldName][0].path);
        }

        const submissionData = {
            type: 'Domicile',
            fullName: req.body.fullName,
            whatsapp: req.body.whatsapp,
            email: req.body.email,
            address: req.body.address,
            utr: req.body.utr,
            files: filesInfo
        };

        saveSubmission(submissionData);
        res.json({ success: true, message: 'Domicile application received successfully!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error processing application.' });
    }
});

// 2. Submit Caste Application
app.post('/api/submit-caste', upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'aadhar', maxCount: 1 },
    { name: 'declaration', maxCount: 1 },
    { name: 'casteproof', maxCount: 1 }
]), (req, res) => {
    try {
        const filesInfo = {};
        for (const fieldName in req.files) {
            filesInfo[fieldName] = path.relative(__dirname, req.files[fieldName][0].path);
        }

        const submissionData = {
            type: 'Caste',
            fullName: req.body.fullName,
            fatherName: req.body.fatherName,
            motherName: req.body.motherName,
            gender: req.body.gender,
            category: req.body.category,
            caste: req.body.caste,
            whatsapp: req.body.whatsapp,
            email: req.body.email,
            address: req.body.address,
            utr: req.body.utr,
            files: filesInfo
        };

        saveSubmission(submissionData);
        res.json({ success: true, message: 'Caste application received successfully!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error processing application.' });
    }
});

// 3. Submit Income Application
app.post('/api/submit-income', upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'aadhar', maxCount: 1 },
    { name: 'declaration', maxCount: 1 },
    { name: 'incomeproof', maxCount: 1 }
]), (req, res) => {
    try {
        const filesInfo = {};
        for (const fieldName in req.files) {
            filesInfo[fieldName] = path.relative(__dirname, req.files[fieldName][0].path);
        }

        const submissionData = {
            type: 'Income',
            fullName: req.body.fullName,
            fatherName: req.body.fatherName,
            motherName: req.body.motherName,
            whatsapp: req.body.whatsapp,
            email: req.body.email,
            occupation: req.body.occupation,
            annualIncome: req.body.annualIncome,
            incomeSource: req.body.incomeSource,
            address: req.body.address,
            utr: req.body.utr,
            files: filesInfo
        };

        saveSubmission(submissionData);
        res.json({ success: true, message: 'Income application received successfully!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error processing application.' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
