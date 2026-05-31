module.exports = {
  async sendStatusUpdate(user, application) {
    console.log(`[NOTIFY] User ${user.name} (${user.email}): Your application ${application.reference_no} is now "${application.status}"`);
  },

  async sendPaymentConfirmation(user, payment) {
    console.log(`[NOTIFY] User ${user.name} (${user.email}): Payment ${payment.reference_no} received. Amount: ₱${payment.amount}`);
  },

  async sendRfidAssigned(user, serialNumber) {
    console.log(`[NOTIFY] User ${user.name} (${user.email}): RFID sticker ${serialNumber} assigned to you.`);
  },
};
