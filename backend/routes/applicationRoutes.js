const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const applicationController = require('../controllers/applicationController');

router.post('/apply/:jobId', authMiddleware, applicationController.applyToJob);

router.get('/my', authMiddleware, applicationController.getMyApplications);

router.get('/job/:jobId', authMiddleware, applicationController.getApplicationsByJob)

router.patch('/:id/status',authMiddleware, applicationController.updateApplicationStatus)

module.exports = router;