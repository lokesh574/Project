/**
 * Canvas Utilities
 * Helper functions for canvas manipulation and image processing
 */

class CanvasUtils {
    /**
     * Create a new canvas element with specified dimensions
     */
    static createCanvas(width, height) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        return canvas;
    }

    /**
     * Clone a canvas element
     */
    static cloneCanvas(originalCanvas) {
        const clonedCanvas = this.createCanvas(originalCanvas.width, originalCanvas.height);
        const clonedCtx = clonedCanvas.getContext('2d');
        clonedCtx.drawImage(originalCanvas, 0, 0);
        return clonedCanvas;
    }

    /**
     * Resize canvas maintaining aspect ratio
     */
    static resizeCanvas(canvas, maxWidth, maxHeight, maintainAspectRatio = true) {
        const ctx = canvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        let newWidth = maxWidth;
        let newHeight = maxHeight;

        if (maintainAspectRatio) {
            const aspectRatio = canvas.width / canvas.height;

            if (maxWidth / maxHeight > aspectRatio) {
                newWidth = maxHeight * aspectRatio;
            } else {
                newHeight = maxWidth / aspectRatio;
            }
        }

        // Create temporary canvas
        const tempCanvas = this.createCanvas(newWidth, newHeight);
        const tempCtx = tempCanvas.getContext('2d');

        // Draw original canvas to temp canvas (scaled)
        tempCtx.drawImage(canvas, 0, 0, newWidth, newHeight);

        // Update original canvas
        canvas.width = newWidth;
        canvas.height = newHeight;
        ctx.drawImage(tempCanvas, 0, 0);

        return canvas;
    }

    /**
     * Apply filter to canvas using CSS filter syntax
     */
    static applyFilter(canvas, filter) {
        const ctx = canvas.getContext('2d');
        const originalFilter = ctx.filter;

        ctx.filter = filter;
        const tempCanvas = this.cloneCanvas(canvas);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(tempCanvas, 0, 0);

        ctx.filter = originalFilter;
        return canvas;
    }

    /**
     * Convert canvas to blob
     */
    static async canvasToBlob(canvas, type = 'image/png', quality = 0.8) {
        return new Promise(resolve => {
            canvas.toBlob(resolve, type, quality);
        });
    }

    /**
     * Download canvas as image file
     */
    static downloadCanvas(canvas, filename = 'download.png', type = 'image/png') {
        const link = document.createElement('a');
        link.download = filename;
        link.href = canvas.toDataURL(type);

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    /**
     * Create image from data URL
     */
    static async createImageFromDataURL(dataURL) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = dataURL;
        });
    }

    /**
     * Get canvas as ImageData
     */
    static getImageData(canvas, x = 0, y = 0, width = null, height = null) {
        const ctx = canvas.getContext('2d');
        width = width || canvas.width;
        height = height || canvas.height;
        return ctx.getImageData(x, y, width, height);
    }

    /**
     * Put ImageData back to canvas
     */
    static putImageData(canvas, imageData, x = 0, y = 0) {
        const ctx = canvas.getContext('2d');
        ctx.putImageData(imageData, x, y);
    }

    /**
     * Clear canvas
     */
    static clearCanvas(canvas, x = 0, y = 0, width = null, height = null) {
        const ctx = canvas.getContext('2d');
        width = width || canvas.width;
        height = height || canvas.height;
        ctx.clearRect(x, y, width, height);
    }

    /**
     * Fill canvas with color
     */
    static fillCanvas(canvas, color, x = 0, y = 0, width = null, height = null) {
        const ctx = canvas.getContext('2d');
        width = width || canvas.width;
        height = height || canvas.height;

        ctx.fillStyle = color;
        ctx.fillRect(x, y, width, height);
    }

    /**
     * Create gradient
     */
    static createGradient(ctx, type, coordinates, colorStops) {
        let gradient;

        if (type === 'linear') {
            gradient = ctx.createLinearGradient(...coordinates);
        } else if (type === 'radial') {
            gradient = ctx.createRadialGradient(...coordinates);
        } else {
            throw new Error('Invalid gradient type. Use "linear" or "radial".');
        }

        colorStops.forEach(stop => {
            gradient.addColorStop(stop.position, stop.color);
        });

        return gradient;
    }

    /**
     * Draw rounded rectangle
     */
    static drawRoundedRect(ctx, x, y, width, height, radius = 5) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }

    /**
     * Draw circle
     */
    static drawCircle(ctx, x, y, radius, fill = true, stroke = false) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI);

        if (fill) ctx.fill();
        if (stroke) ctx.stroke();
    }

    /**
     * Draw ellipse
     */
    static drawEllipse(ctx, x, y, radiusX, radiusY, rotation = 0, fill = true, stroke = false) {
        ctx.beginPath();
        ctx.ellipse(x, y, radiusX, radiusY, rotation, 0, 2 * Math.PI);

        if (fill) ctx.fill();
        if (stroke) ctx.stroke();
    }

    /**
     * Draw star shape
     */
    static drawStar(ctx, x, y, spikes, outerRadius, innerRadius, rotation = 0) {
        let rot = Math.PI / 2 * 3 + rotation;
        const step = Math.PI / spikes;

        ctx.beginPath();
        ctx.moveTo(x, y - outerRadius);

        for (let i = 0; i < spikes; i++) {
            ctx.lineTo(
                x + Math.cos(rot) * outerRadius,
                y + Math.sin(rot) * outerRadius
            );
            rot += step;

            ctx.lineTo(
                x + Math.cos(rot) * innerRadius,
                y + Math.sin(rot) * innerRadius
            );
            rot += step;
        }

        ctx.lineTo(x, y - outerRadius);
        ctx.closePath();
    }

    /**
     * Apply blend mode between two canvases
     */
    static blend(baseCanvas, overlayCanvas, blendMode = 'source-over', opacity = 1) {
        const resultCanvas = this.cloneCanvas(baseCanvas);
        const resultCtx = resultCanvas.getContext('2d');

        resultCtx.globalAlpha = opacity;
        resultCtx.globalCompositeOperation = blendMode;
        resultCtx.drawImage(overlayCanvas, 0, 0);

        resultCtx.globalAlpha = 1;
        resultCtx.globalCompositeOperation = 'source-over';

        return resultCanvas;
    }

    /**
     * Crop canvas to specified region
     */
    static cropCanvas(canvas, x, y, width, height) {
        const croppedCanvas = this.createCanvas(width, height);
        const croppedCtx = croppedCanvas.getContext('2d');

        croppedCtx.drawImage(
            canvas,
            x, y, width, height,
            0, 0, width, height
        );

        return croppedCanvas;
    }

    /**
     * Flip canvas horizontally or vertically
     */
    static flipCanvas(canvas, horizontal = true, vertical = false) {
        const flippedCanvas = this.cloneCanvas(canvas);
        const flippedCtx = flippedCanvas.getContext('2d');

        flippedCtx.scale(horizontal ? -1 : 1, vertical ? -1 : 1);
        flippedCtx.drawImage(
            canvas,
            horizontal ? -canvas.width : 0,
            vertical ? -canvas.height : 0
        );

        return flippedCanvas;
    }

    /**
     * Rotate canvas by angle (in radians)
     */
    static rotateCanvas(canvas, angle) {
        const rotatedCanvas = this.createCanvas(canvas.width, canvas.height);
        const rotatedCtx = rotatedCanvas.getContext('2d');

        rotatedCtx.translate(canvas.width / 2, canvas.height / 2);
        rotatedCtx.rotate(angle);
        rotatedCtx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);

        return rotatedCanvas;
    }

    /**
     * Get pixel color at coordinates
     */
    static getPixelColor(canvas, x, y) {
        const ctx = canvas.getContext('2d');
        const imageData = ctx.getImageData(x, y, 1, 1);
        const data = imageData.data;

        return {
            r: data[0],
            g: data[1],
            b: data[2],
            a: data[3]
        };
    }

    /**
     * Set pixel color at coordinates
     */
    static setPixelColor(canvas, x, y, color) {
        const ctx = canvas.getContext('2d');
        const imageData = ctx.createImageData(1, 1);
        const data = imageData.data;

        data[0] = color.r;
        data[1] = color.g;
        data[2] = color.b;
        data[3] = color.a !== undefined ? color.a : 255;

        ctx.putImageData(imageData, x, y);
    }

    /**
     * Convert RGB to HSL
     */
    static rgbToHsl(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0; // Achromatic
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }

        return { h: h * 360, s: s * 100, l: l * 100 };
    }

    /**
     * Convert HSL to RGB
     */
    static hslToRgb(h, s, l) {
        h /= 360;
        s /= 100;
        l /= 100;

        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
        };

        let r, g, b;

        if (s === 0) {
            r = g = b = l; // Achromatic
        } else {
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1 / 3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1 / 3);
        }

        return {
            r: Math.round(r * 255),
            g: Math.round(g * 255),
            b: Math.round(b * 255)
        };
    }

    /**
     * Analyze canvas for performance metrics
     */
    static analyzeCanvas(canvas) {
        const ctx = canvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        let totalPixels = 0;
        let opaquePixels = 0;
        let averageColor = { r: 0, g: 0, b: 0 };

        for (let i = 0; i < data.length; i += 4) {
            totalPixels++;

            if (data[i + 3] > 128) { // Alpha > 50%
                opaquePixels++;
            }

            averageColor.r += data[i];
            averageColor.g += data[i + 1];
            averageColor.b += data[i + 2];
        }

        averageColor.r = Math.round(averageColor.r / totalPixels);
        averageColor.g = Math.round(averageColor.g / totalPixels);
        averageColor.b = Math.round(averageColor.b / totalPixels);

        return {
            totalPixels,
            opaquePixels,
            transparency: (totalPixels - opaquePixels) / totalPixels,
            averageColor,
            dimensions: { width: canvas.width, height: canvas.height },
            aspectRatio: canvas.width / canvas.height
        };
    }
}

// Make available globally
window.CanvasUtils = CanvasUtils;