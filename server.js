const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware Connection Pipeline
app.use(cors()); 
app.use(express.json());

// 1. Establish Native MongoDB Database Connection
const mongoURI = 'mongodb://127.0.0.1:27017/akashUniversity';
mongoose.connect(mongoURI)
  .then(() => console.log('✅ Connected safely to MongoDB via Mongoose engine.'))
  .catch(err => console.error('❌ MongoDB local connection error details:', err));

// 2. Map schema explicitly to all fields inside the UI Form
const applicantSchema = new mongoose.Schema({
  // Section 1 fields
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  dob: String,
  gender: String,
  category: String,
  email: { type: String, required: true },
  phone: String,
  nationality: String,
  aadhaar: String,
  address: String,
  
  // Section 2 fields
  board10: String,
  school10: String,
  year10: String,
  marks10: String,
  roll10: String,
  board12: String,
  school12: String,
  year12: String,
  marks12: String,
  pcm: String,
  jeeScore: String,
  jeeRank: String,
  otherScore: String,
  
  // Section 3 fields
  stream: String,
  city1: String,
  city2: String,
  examDate: String,
  examSlot: String,
  medium: String,

  // Payment + Registration details
  paymentMethod: String,
  applicationNumber: String,
  submittedAt: { type: Date, default: Date.now }
});

const Applicant = mongoose.model('Applicant', applicantSchema);

// 3. Database Collection Writing Route Endpoint
app.post('/api/register', async (req, res) => {
  try {
    console.log(`📥 Inbound submission received from: ${req.body.firstName} ${req.body.lastName}`);
    
    // Create database object instantiation mapping
    const newApplicant = new Applicant(req.body);
    
    // Commit document entry down to local collection index
    const savedDocument = await newApplicant.save();
    console.log(`💾 Entry written systematically. Generated ID: ${savedDocument._id}`);
    
    res.status(201).json({ success: true, message: 'Document successfully committed.' });
  } catch (error) {
    console.error('❌ Server failed to save record:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Run execution listener loop
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 System server online on endpoint: http://localhost:${PORT}`);
});