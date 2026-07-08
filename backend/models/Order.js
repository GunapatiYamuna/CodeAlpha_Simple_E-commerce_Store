const mongoose = require('mongoose');

module.exports = mongoose.model('Order', {
    userId: String,
    items: Array,
    totalPrice: Number
});