const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');

const generateQRCode = async (tableNumber) => {
  try {
    const sessionId = uuidv4();
    const qrData = `${process.env.FRONTEND_URL}/table/${tableNumber}?session=${sessionId}`;
    
    const qrCodeDataURL = await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      width: 256
    });

    return {
      qrCode: qrCodeDataURL,
      sessionId,
      url: qrData
    };
  } catch (error) {
    console.error('QR Code generation error:', error);
    throw new Error('Failed to generate QR code');
  }
};

const generateTableSession = () => {
  return uuidv4();
};

module.exports = {
  generateQRCode,
  generateTableSession
};