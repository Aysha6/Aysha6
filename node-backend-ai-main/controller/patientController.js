import Patient from '../models/patientModel.js';
import axios from 'axios';
import nodemailer from 'nodemailer';
import fs from 'fs';
import { mkdir } from 'fs/promises';
import puppeteer from 'puppeteer';

const transporter = nodemailer.createTransport({
    host: process.env.SMPT_HOST,
    port: process.env.SMPT_PORT,
    auth: {
        user: process.env.SMPT_USER,
        pass: process.env.SMPT_PASS
    }
});

const generatePDF = async (patientData) => {
    try {
        // Ensure temp directory exists
        await mkdir('./temp', { recursive: true });
        const pdfPath = `./temp/${patientData._id}.pdf`;

        // Launch browser
        const browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        
        const page = await browser.newPage();

        // Create HTML content
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        padding: 40px;
                        line-height: 1.6;
                    }
                    .header {
                        text-align: center;
                        color: #2c3e50;
                        margin-bottom: 30px;
                    }
                    .patient-info {
                        margin-bottom: 20px;
                    }
                    .prediction {
                        margin-top: 30px;
                        padding: 15px;
                        background-color: ${patientData.predictionResult.includes('High') ? '#ffebee' : '#e8f5e9'};
                        border-radius: 5px;
                    }
                </style>
            </head>
            <body>
                <h1 class="header">Heart Disease Prediction Report</h1>
                <div class="patient-info">
                    <p><strong>Patient Name:</strong> ${patientData.name}</p>
                    <p><strong>Email:</strong> ${patientData.email}</p>
                    <p><strong>Age:</strong> ${patientData.age}</p>
                    <p><strong>Blood Pressure:</strong> ${patientData.trestbps}</p>
                    <p><strong>Cholesterol:</strong> ${patientData.chol}</p>
                </div>
                <div class="prediction">
                    <h2>Prediction Result:</h2>
                    <p>${patientData.predictionResult}</p>
                </div>
            </body>
            </html>
        `;

        // Set content and generate PDF
        await page.setContent(htmlContent);
        await page.pdf({
            path: pdfPath,
            format: 'A4',
            margin: {
                top: '20px',
                right: '20px',
                bottom: '20px',
                left: '20px'
            }
        });

        // Close browser
        await browser.close();

        return pdfPath;
    } catch (error) {
        console.error('PDF generation error:', error);
        throw error;
    }
};

const sendEmail = async (email, pdfPath, patientName) => {
    try {
        await transporter.sendMail({
            from: process.env.SENDER_MAIL,
            to: email,
            subject: 'Your Heart Disease Prediction Report',
            text: `Dear ${patientName},\n\nPlease find attached your heart disease prediction report.\n\nBest regards,\nMedical Team`,
            attachments: [{
                filename: 'report.pdf',
                path: pdfPath
            }]
        });

        // Delete the temporary PDF file
        fs.unlinkSync(pdfPath);
    } catch (error) {
        console.error('Email sending failed:', error);
        throw error;
    }
};

export const predictAndSendReport = async (req, res) => {
    try {
        const {
            name, email, input_data, userId
        } = req.body;

        // Validate input data including userId
        if (!name || !email || !input_data || !userId || input_data.length !== 13) {
            return res.status(400).json({
                success: false,
                message: 'Invalid input data or missing userId'
            });
        }

        // Create patient record with userId
        const patient = new Patient({
            userId,
            name,
            email,
            age: Number(input_data[0]),
            sex: Number(input_data[1]),
            cp: Number(input_data[2]),
            trestbps: Number(input_data[3]),
            chol: Number(input_data[4]),
            fbs: Number(input_data[5]),
            restecg: Number(input_data[6]),
            thalach: Number(input_data[7]),
            exang: Number(input_data[8]),
            oldpeak: Number(input_data[9]),
            slope: Number(input_data[10]),
            ca: Number(input_data[11]),
            thal: Number(input_data[12])
        });
        console.log("Starting prediction...");
        
        // Make prediction request to Python model
        const response = await axios.post(process.env.AI_API_URL, {
            input_data
        });
        console.log("Prediction response:", response.data);
        if (response.data && !response.data.error) {
            // Set prediction result
            patient.predictionResult = response.data.message

            // Save patient data and wait for it to complete
            const savedPatient = await patient.save();
            console.log('Saved patient data:', savedPatient); // Debug log

            // Generate PDF with saved data
            // const pdfPath = await generatePDF(savedPatient);

            // Send email
            // await sendEmail(email, pdfPath, name);

            res.status(200).json({
                success: true,
                message: 'Prediction made and report sent successfully',
                data: savedPatient
            });
        } else {
            res.status(400).json({
                success: false,
                message: response.data.message || 'Prediction failed',
                data: response.data
            });
        }
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing request',
            error: error.message
        });
    }
};

export const getPatientsByUserId = async (req, res) => {
    try {
        const { userId } = req.params;

        // Validate userId
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: 'User ID is required'
            });
        }

        // Find all patients for this userId
        const patients = await Patient.find({ userId })
            .sort({ createdAt: -1 }); // Sort by newest first

        if (!patients || patients.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No records found for this user'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Patient records retrieved successfully',
            data: patients
        });

    } catch (error) {
        console.error('Error fetching patient records:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching patient records',
            error: error.message
        });
    }
};

// Optional: Get all patients (with pagination)
export const getAllPatients = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const patients = await Patient.find()
            .sort({ createdAt: -1 }) // Sort by newest first
            .skip(skip)
            .limit(limit);

        const total = await Patient.countDocuments();

        res.status(200).json({
            success: true,
            message: 'Patients retrieved successfully',
            data: {
                patients,
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalRecords: total
            }
        });

    } catch (error) {
        console.error('Error fetching patients:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching patient records',
            error: error.message
        });
    }
};