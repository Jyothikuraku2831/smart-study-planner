
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Authentication routes
app.use('/api/auth', authRoutes);

// Authentication Middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];

    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            message: 'Access denied. Please login.'
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                message: 'Invalid or expired token.'
            });
        }

        req.user = user;
        next();
    });
}

// Study Session Schema
const sessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    subject: {
        type: String,
        required: true
    },
    topic: {
        type: String,
        required: true
    },
    date: {
        type: String,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    duration: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        default: 'Pending'
    }
}, {
    timestamps: true,
    toJSON: {
        transform: (doc, ret) => {
            ret.id = ret._id.toString();
            delete ret._id;
            delete ret.__v;
            delete ret.userId;
            return ret;
        }
    }
});

const Session = mongoose.model('Session', sessionSchema);

// Test API
app.get('/', (req, res) => {
    res.send('Smart Study Planner Backend is Running!');
});

// GET all sessions of logged-in user
app.get('/api/sessions', authenticateToken, async (req, res) => {
    try {
        const sessions = await Session.find({
            userId: req.user.userId
        }).sort({ createdAt: -1 });

        res.json(sessions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ADD new session
app.post('/api/sessions', authenticateToken, async (req, res) => {
    try {
        const { subject, topic, date, time, duration } = req.body;

        const newSession = new Session({
            userId: req.user.userId,
            subject,
            topic,
            date,
            time,
            duration
        });

        const savedSession = await newSession.save();

        res.status(201).json(savedSession);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// UPDATE session
app.put('/api/sessions/:id', authenticateToken, async (req, res) => {
    try {
        const { subject, topic, date, time, duration } = req.body;

        const updatedSession = await Session.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.userId
            },
            { subject, topic, date, time, duration },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedSession) {
            return res.status(404).json({
                message: 'Session not found'
            });
        }

        res.json(updatedSession);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// MARK session as completed
app.patch('/api/sessions/:id/complete', authenticateToken, async (req, res) => {
    try {
        const session = await Session.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.userId
            },
            { status: 'Completed' },
            { new: true }
        );

        if (!session) {
            return res.status(404).json({
                message: 'Session not found'
            });
        }

        res.json(session);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE session
app.delete('/api/sessions/:id', authenticateToken, async (req, res) => {
    try {
        const deletedSession = await Session.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!deletedSession) {
            return res.status(404).json({
                message: 'Session not found'
            });
        }

        res.json({
            message: 'Session deleted successfully'
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Connect MongoDB and start server
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB Connected Successfully!');

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(error => {
        console.error('MongoDB Connection Error:', error);
    });
