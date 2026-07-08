const mongoose = require('mongoose');

module.exports = mongoose.model('Cart', {
    userId: String,
    items: [
        {
            productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
            quantity: Number
        }
    ]
});