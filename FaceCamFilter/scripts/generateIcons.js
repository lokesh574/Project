/**
 * Extension Icon Generator
 * Creates placeholder icons using canvas for the Chrome extension
 */

function generateIcon(size, text = '🎭') {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#6366f1');
    gradient.addColorStop(1, '#8b5cf6');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    // Add rounded corners effect
    ctx.globalCompositeOperation = 'destination-in';
    ctx.beginPath();
    ctx.roundRect(0, 0, size, size, size * 0.2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    // Add emoji/text
    ctx.fillStyle = 'white';
    ctx.font = `${size * 0.5}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, size / 2, size / 2);

    return canvas.toDataURL('image/png');
}

// Generate icon data URLs for different sizes
const icons = {
    icon16: generateIcon(16, '🎭'),
    icon48: generateIcon(48, '🎭'),
    icon128: generateIcon(128, '🎭')
};

console.log('Generated icons:', icons);

// If running in browser, download icons
if (typeof document !== 'undefined') {
    Object.entries(icons).forEach(([name, dataUrl]) => {
        const link = document.createElement('a');
        link.download = `${name}.png`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });
}