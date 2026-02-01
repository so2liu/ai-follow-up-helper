const fs = require('fs');

// Create a simple PNG icon (minimal valid PNG)
function createIcon(size) {
  // Create a simple blue square PNG
  const { createCanvas } = require('canvas');
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  
  // Blue background
  ctx.fillStyle = '#4A90D9';
  ctx.fillRect(0, 0, size, size);
  
  // White plus sign
  ctx.fillStyle = '#FFFFFF';
  const center = size / 2;
  const barWidth = size * 0.15;
  const barLength = size * 0.5;
  
  ctx.fillRect(center - barWidth / 2, center - barLength / 2, barWidth, barLength);
  ctx.fillRect(center - barLength / 2, center - barWidth / 2, barLength, barWidth);
  
  return canvas.toBuffer('image/png');
}

// For now, create placeholder icons using a different approach
