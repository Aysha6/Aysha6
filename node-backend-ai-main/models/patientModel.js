import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        index: true  // Add index for better query performance
    },
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true
    },
    sex: {
        type: Number,
        required: true
    },
    cp: {
        type: Number,
        required: true
    },
    trestbps: {
        type: Number,
        required: true
    },
    chol: {
        type: Number,
        required: true
    },
    fbs: {
        type: Number,
        required: true
    },
    restecg: {
        type: Number,
        required: true
    },
    thalach: {
        type: Number,
        required: true
    },
    exang: {
        type: Number,
        required: true
    },
    oldpeak: {
        type: Number,
        required: true
    },
    slope: {
        type: Number,
        required: true
    },
    ca: {
        type: Number,
        required: true
    },
    thal: {
        type: Number,
        required: true
    },
    predictionResult: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    timestamp: {
        type: Number,
        default: Date.now
    }
}, {
    timestamps: true  // This will automatically manage createdAt and updatedAt
});

export default mongoose.model('Patient', patientSchema); 