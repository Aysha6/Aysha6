import express from 'express';
import { predictAndSendReport, getPatientsByUserId, getAllPatients } from '../controller/patientController.js';

const router = express.Router();

router.post('/predict', predictAndSendReport);

router.get('/patients', getAllPatients);

router.get('/user/:userId', getPatientsByUserId);

export default router; 