import QRCode from 'qrcode';

export const generateHighResQRCode = async (
  url: string,
  title: string
): Promise<string> => {
  const CANVAS_SIZE = 1080;
  const PADDING = 80;
  const TEXT_AREA_HEIGHT = 200; // Space reserved for text at bottom
  
  // Create an off-screen canvas
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_SIZE;
  canvas.height = CANVAS_SIZE;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) throw new Error('Could not get canvas context');

  // 1. Fill Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // 2. Generate QR Code
  // We want the QR code to occupy the available space minus padding and text area
  const qrSize = CANVAS_SIZE - (PADDING * 2);
  // We actually need to make it a bit smaller to fit text, or shift it up
  // Let's set a specific size for the QR code image
  const targetQRSize = 800;
  
  try {
    const qrDataUrl = await QRCode.toDataURL(url, {
      width: targetQRSize,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    // Load QR into an image object to draw it
    const qrImage = new Image();
    await new Promise((resolve, reject) => {
      qrImage.onload = resolve;
      qrImage.onerror = reject;
      qrImage.src = qrDataUrl;
    });

    // 3. Draw QR Code Centered Horizontally, slightly up
    const qrX = (CANVAS_SIZE - targetQRSize) / 2;
    const qrY = (CANVAS_SIZE - targetQRSize - TEXT_AREA_HEIGHT) / 2 + (PADDING / 2); // Center in the "visual" top area
    
    ctx.drawImage(qrImage, qrX, qrY, targetQRSize, targetQRSize);

    // 4. Draw Title
    const upperTitle = title.toUpperCase();
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Dynamic font sizing to fit width
    let fontSize = 100;
    ctx.font = `bold ${fontSize}px Inter, sans-serif`;
    
    const maxTextWidth = CANVAS_SIZE - (PADDING * 2);
    let textWidth = ctx.measureText(upperTitle).width;

    while (textWidth > maxTextWidth && fontSize > 20) {
      fontSize -= 5;
      ctx.font = `bold ${fontSize}px Inter, sans-serif`;
      textWidth = ctx.measureText(upperTitle).width;
    }

    const textY = qrY + targetQRSize + (TEXT_AREA_HEIGHT / 2); // Center text in the remaining space
    
    ctx.fillText(upperTitle, CANVAS_SIZE / 2, textY);

    return canvas.toDataURL('image/png');

  } catch (error) {
    console.error("Error generating QR canvas:", error);
    throw error;
  }
};

export const downloadDataUrl = (dataUrl: string, filename: string) => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
