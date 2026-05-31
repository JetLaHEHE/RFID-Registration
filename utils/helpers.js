const { v4: uuidv4 } = require('uuid');

module.exports = {
  generateReferenceNo() {
    const prefix = 'RFID';
    const suffix = uuidv4().split('-')[0].toUpperCase();
    return `${prefix}-${suffix}`;
  },

  generatePaymentRef() {
    const prefix = 'PAY';
    const suffix = uuidv4().split('-')[0].toUpperCase();
    return `${prefix}-${suffix}`;
  },

  formatDate(date) {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-PH', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  },
};
