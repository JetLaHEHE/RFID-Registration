const Rfid = require('../models/rfid');

module.exports = {
  async assignToApplication(applicationId) {
    const sticker = await Rfid.findAvailable();
    if (!sticker) {
      throw new Error('No available RFID stickers in inventory');
    }
    return await Rfid.assign(sticker.serial_number, applicationId);
  },
};
