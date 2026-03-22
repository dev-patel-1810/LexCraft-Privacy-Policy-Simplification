import mongoose from 'mongoose';

const analysisSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
    appName: {
        type: String,
        required: true
    },
    analysisDate: {
        type: Date,
        default: Date.now
    },
    fullAnalysis: {
        type: Object,
        required: true
    },
    briefSummary: {
        type: String,
        required: true
    },
    riskLevel: {
        type: String,
        enum: ['high', 'medium', 'low'],
        required: true
    },
    keyPoints: [{
        type: String
    }]
});

const Analysis = mongoose.model('Analysis', analysisSchema);
export default Analysis;