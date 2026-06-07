import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import userRoutes from './routes/user.route.js';
import CleanupService from './services/cleanup.service.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const __dirname = dirname(fileURLToPath(import.meta.url));
const clientDistPath = join(__dirname, 'client', 'dist');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(clientDistPath));

// Routes
app.use('/api/users', userRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend API is active' });
});

// Serve frontend for any other request
app.get('*', (req, res) => {
  res.sendFile(join(clientDistPath, 'index.html'));
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cinestream', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB');
  
  // Start cleanup service after successful MongoDB connection
  CleanupService.startCleanupJob();
  
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
});