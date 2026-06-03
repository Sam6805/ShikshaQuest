const mongoose = require('mongoose')

const offlineSyncQueueSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    clientId: { type: String, required: true, index: true }, // stable per-device id
    itemId: { type: String, required: true }, // client-side unique id for idempotency
    type: { type: String, enum: ['quiz_result', 'progress_update'], required: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    status: { type: String, enum: ['pending', 'applied', 'failed'], default: 'pending' },
    lastError: { type: String, default: '' },
  },
  { timestamps: true },
)

offlineSyncQueueSchema.index({ userId: 1, clientId: 1, itemId: 1 }, { unique: true })

const OfflineSyncQueue = mongoose.model('OfflineSyncQueue', offlineSyncQueueSchema)

module.exports = { OfflineSyncQueue }

