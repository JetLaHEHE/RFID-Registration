const Payment = require('../models/payment');
const Application = require('../models/application');
const { generatePaymentRef } = require('../utils/helpers');

const RFID_STICKER_PRICE = 150.00;

module.exports = {
  async createOnlinePayment(applicationId) {
    const ref = generatePaymentRef();
    return await Payment.create({
      applicationId,
      referenceNo: ref,
      amount: RFID_STICKER_PRICE,
      method: 'online',
    });
  },

  async createOtcPayment(applicationId) {
    const ref = generatePaymentRef();
    return await Payment.create({
      applicationId,
      referenceNo: ref,
      amount: RFID_STICKER_PRICE,
      method: 'otc',
    });
  },

  async verifyPayment(paymentId, verifiedBy) {
    const payment = await Payment.verify(paymentId, verifiedBy);
    await Application.updateStatus(payment.application_id, 'completed', verifiedBy, 'Payment verified');
    return payment;
  },

  RFID_STICKER_PRICE,
};
