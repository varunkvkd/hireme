const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const errorHandler = require('./middleware/errorHandler');

const userRoute = require('./routes/userRoutes');
const profileRoute = require('./routes/profileRoutes');
const jobRoute = require('./routes/jobRoutes');
const applicationRoute = require('./routes/applicationRoutes');

dotenv.config();
require('./db');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', userRoute);
app.use('/api/profile', profileRoute);
app.use('/api/jobs', jobRoute);
app.use('/api/applications', applicationRoute);
app.use(errorHandler);
app.get('/', (req, res) => {
  res.json({ message: 'Backend is running' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`App is running @localhost:${PORT}`);
});
