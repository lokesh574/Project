/**
 * Beauty Smoothing Filter
 * Applies skin smoothing and enhancement effects
 */

class BeautyFilter {
    constructor() {
        this.tempCanvas = null;
        this.tempCtx = null;
        this.isLoaded = true;
        this.setupTempCanvas();
    }

    /**
     * Setup temporary canvas for processing
     */
    setupTempCanvas() {
        this.tempCanvas = document.createElement('canvas');
        this.tempCtx = this.tempCanvas.getContext('2d');
        console.log('Beauty filter initialized successfully');
    }

    /**
     * Apply beauty smoothing filter
     */
    apply(ctx, landmarks, settings, canvasWidth, canvasHeight) {
        if (!this.isLoaded) return;

        try {
            const smoothing = settings.smoothing || 0.7;

            // Get face region
            const faceRegion = this.getFaceRegion(landmarks, canvasWidth, canvasHeight);
            if (!faceRegion) return;

            // Apply skin smoothing
            this.applySkinSmoothing(ctx, faceRegion, smoothing);

            // Apply subtle enhancements
            this.applyBeautyEnhancements(ctx, landmarks, canvasWidth, canvasHeight, smoothing);

        } catch (error) {
            console.error('Error applying beauty filter:', error);
        }
    }

    /**
     * Get face region bounds
     */
    getFaceRegion(landmarks, canvasWidth, canvasHeight) {
        try {
            // Key face outline points from MediaPipe FaceMesh
            const faceOutlineIndices = [
                10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
                397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
                172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109
            ];

            let minX = 1, minY = 1, maxX = 0, maxY = 0;
            let validPoints = 0;

            for (const index of faceOutlineIndices) {
                if (landmarks[index]) {
                    const x = landmarks[index].x;
                    const y = landmarks[index].y;

                    minX = Math.min(minX, x);
                    minY = Math.min(minY, y);
                    maxX = Math.max(maxX, x);
                    maxY = Math.max(maxY, y);
                    validPoints++;
                }
            }

            if (validPoints < 10) return null;

            // Add padding
            const padding = 0.05;
            minX = Math.max(0, minX - padding);
            minY = Math.max(0, minY - padding);
            maxX = Math.min(1, maxX + padding);
            maxY = Math.min(1, maxY + padding);

            return {
                x: minX * canvasWidth,
                y: minY * canvasHeight,
                width: (maxX - minX) * canvasWidth,
                height: (maxY - minY) * canvasHeight
            };

        } catch (error) {
            console.error('Error getting face region:', error);
            return null;
        }
    }

    /**
     * Apply skin smoothing using blur and overlay
     */
    applySkinSmoothing(ctx, faceRegion, intensity) {
        try {
            // Ensure temp canvas is right size
            if (this.tempCanvas.width !== faceRegion.width ||
                this.tempCanvas.height !== faceRegion.height) {
                this.tempCanvas.width = faceRegion.width;
                this.tempCanvas.height = faceRegion.height;
            }

            // Extract face region
            const imageData = ctx.getImageData(
                faceRegion.x,
                faceRegion.y,
                faceRegion.width,
                faceRegion.height
            );

            // Apply smoothing effect
            const smoothedData = this.gaussianBlur(imageData, intensity * 3);

            // Blend smoothed version with original
            const blendedData = this.blendImageData(imageData, smoothedData, intensity * 0.6);

            // Put back the processed image
            ctx.putImageData(blendedData, faceRegion.x, faceRegion.y);

        } catch (error) {
            console.error('Error applying skin smoothing:', error);
        }
    }

    /**
     * Apply Gaussian blur to image data
     */
    gaussianBlur(imageData, radius) {
        const data = new Uint8ClampedArray(imageData.data);
        const width = imageData.width;
        const height = imageData.height;
        const kernel = this.createGaussianKernel(radius);
        const kernelSize = kernel.length;
        const half = Math.floor(kernelSize / 2);

        // Horizontal pass
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                let r = 0, g = 0, b = 0, a = 0, weightSum = 0;

                for (let i = 0; i < kernelSize; i++) {
                    const xi = Math.min(Math.max(x - half + i, 0), width - 1);
                    const index = (y * width + xi) * 4;
                    const weight = kernel[i];

                    r += imageData.data[index] * weight;
                    g += imageData.data[index + 1] * weight;
                    b += imageData.data[index + 2] * weight;
                    a += imageData.data[index + 3] * weight;
                    weightSum += weight;
                }

                const index = (y * width + x) * 4;
                data[index] = r / weightSum;
                data[index + 1] = g / weightSum;
                data[index + 2] = b / weightSum;
                data[index + 3] = a / weightSum;
            }
        }

        // Vertical pass
        const tempData = new Uint8ClampedArray(data);
        for (let x = 0; x < width; x++) {
            for (let y = 0; y < height; y++) {
                let r = 0, g = 0, b = 0, a = 0, weightSum = 0;

                for (let i = 0; i < kernelSize; i++) {
                    const yi = Math.min(Math.max(y - half + i, 0), height - 1);
                    const index = (yi * width + x) * 4;
                    const weight = kernel[i];

                    r += tempData[index] * weight;
                    g += tempData[index + 1] * weight;
                    b += tempData[index + 2] * weight;
                    a += tempData[index + 3] * weight;
                    weightSum += weight;
                }

                const index = (y * width + x) * 4;
                data[index] = r / weightSum;
                data[index + 1] = g / weightSum;
                data[index + 2] = b / weightSum;
                data[index + 3] = a / weightSum;
            }
        }

        return new ImageData(data, width, height);
    }

    /**
     * Create Gaussian kernel for blur
     */
    createGaussianKernel(radius) {
        const size = Math.ceil(radius) * 2 + 1;
        const kernel = new Array(size);
        const sigma = radius / 3;
        const twoSigmaSquare = 2 * sigma * sigma;
        const sqrtTwoPiSigma = Math.sqrt(twoSigmaSquare * Math.PI);

        let sum = 0;
        for (let i = 0; i < size; i++) {
            const x = i - Math.floor(size / 2);
            kernel[i] = Math.exp(-(x * x) / twoSigmaSquare) / sqrtTwoPiSigma;
            sum += kernel[i];
        }

        // Normalize
        for (let i = 0; i < size; i++) {
            kernel[i] /= sum;
        }

        return kernel;
    }

    /**
     * Blend two image data objects
     */
    blendImageData(original, processed, intensity) {
        const data = new Uint8ClampedArray(original.data.length);

        for (let i = 0; i < original.data.length; i += 4) {
            // Blend RGB channels
            data[i] = original.data[i] * (1 - intensity) + processed.data[i] * intensity;
            data[i + 1] = original.data[i + 1] * (1 - intensity) + processed.data[i + 1] * intensity;
            data[i + 2] = original.data[i + 2] * (1 - intensity) + processed.data[i + 2] * intensity;
            data[i + 3] = original.data[i + 3]; // Keep original alpha
        }

        return new ImageData(data, original.width, original.height);
    }

    /**
     * Apply additional beauty enhancements
     */
    applyBeautyEnhancements(ctx, landmarks, canvasWidth, canvasHeight, intensity) {
        // Enhance eyes
        this.enhanceEyes(ctx, landmarks, canvasWidth, canvasHeight, intensity);

        // Enhance lips
        this.enhanceLips(ctx, landmarks, canvasWidth, canvasHeight, intensity);

        // Add subtle glow
        this.addSubtleGlow(ctx, landmarks, canvasWidth, canvasHeight, intensity);
    }

    /**
     * Enhance eyes brightness
     */
    enhanceEyes(ctx, landmarks, canvasWidth, canvasHeight, intensity) {
        try {
            const eyeRegions = this.getEyeRegions(landmarks, canvasWidth, canvasHeight);

            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.globalAlpha = intensity * 0.3;

            for (const region of eyeRegions) {
                const gradient = ctx.createRadialGradient(
                    region.x + region.width / 2,
                    region.y + region.height / 2,
                    0,
                    region.x + region.width / 2,
                    region.y + region.height / 2,
                    Math.max(region.width, region.height) / 2
                );
                gradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
                gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

                ctx.fillStyle = gradient;
                ctx.fillRect(region.x, region.y, region.width, region.height);
            }

            ctx.restore();
        } catch (error) {
            console.error('Error enhancing eyes:', error);
        }
    }

    /**
     * Get eye regions
     */
    getEyeRegions(landmarks, canvasWidth, canvasHeight) {
        const regions = [];

        // Left eye
        const leftEyeIndices = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
        const leftEyeRegion = this.getRegionFromIndices(landmarks, leftEyeIndices, canvasWidth, canvasHeight);
        if (leftEyeRegion) regions.push(leftEyeRegion);

        // Right eye
        const rightEyeIndices = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398];
        const rightEyeRegion = this.getRegionFromIndices(landmarks, rightEyeIndices, canvasWidth, canvasHeight);
        if (rightEyeRegion) regions.push(rightEyeRegion);

        return regions;
    }

    /**
     * Enhance lips color and definition
     */
    enhanceLips(ctx, landmarks, canvasWidth, canvasHeight, intensity) {
        try {
            const lipIndices = [
                61, 84, 17, 314, 405, 320, 307, 375, 321, 308, 324, 318,
                402, 317, 14, 87, 178, 88, 95, 185, 40, 39, 37, 0, 267,
                269, 270, 267, 271, 272, 271, 270, 269, 267, 272
            ];

            const lipRegion = this.getRegionFromIndices(landmarks, lipIndices, canvasWidth, canvasHeight);
            if (!lipRegion) return;

            ctx.save();
            ctx.globalCompositeOperation = 'multiply';
            ctx.globalAlpha = intensity * 0.2;

            const gradient = ctx.createLinearGradient(
                lipRegion.x,
                lipRegion.y,
                lipRegion.x,
                lipRegion.y + lipRegion.height
            );
            gradient.addColorStop(0, 'rgba(255, 200, 200, 0.3)');
            gradient.addColorStop(1, 'rgba(255, 150, 150, 0.1)');

            ctx.fillStyle = gradient;
            ctx.fillRect(lipRegion.x, lipRegion.y, lipRegion.width, lipRegion.height);

            ctx.restore();
        } catch (error) {
            console.error('Error enhancing lips:', error);
        }
    }

    /**
     * Add subtle glow effect
     */
    addSubtleGlow(ctx, landmarks, canvasWidth, canvasHeight, intensity) {
        try {
            const faceRegion = this.getFaceRegion(landmarks, canvasWidth, canvasHeight);
            if (!faceRegion) return;

            ctx.save();
            ctx.globalCompositeOperation = 'soft-light';
            ctx.globalAlpha = intensity * 0.15;

            const gradient = ctx.createRadialGradient(
                faceRegion.x + faceRegion.width / 2,
                faceRegion.y + faceRegion.height / 2,
                0,
                faceRegion.x + faceRegion.width / 2,
                faceRegion.y + faceRegion.height / 2,
                Math.max(faceRegion.width, faceRegion.height) / 2
            );
            gradient.addColorStop(0, 'rgba(255, 245, 235, 0.4)');
            gradient.addColorStop(1, 'rgba(255, 245, 235, 0)');

            ctx.fillStyle = gradient;
            ctx.fillRect(faceRegion.x, faceRegion.y, faceRegion.width, faceRegion.height);

            ctx.restore();
        } catch (error) {
            console.error('Error adding glow:', error);
        }
    }

    /**
     * Get region bounds from landmark indices
     */
    getRegionFromIndices(landmarks, indices, canvasWidth, canvasHeight) {
        let minX = 1, minY = 1, maxX = 0, maxY = 0;
        let validPoints = 0;

        for (const index of indices) {
            if (landmarks[index]) {
                const x = landmarks[index].x;
                const y = landmarks[index].y;

                minX = Math.min(minX, x);
                minY = Math.min(minY, y);
                maxX = Math.max(maxX, x);
                maxY = Math.max(maxY, y);
                validPoints++;
            }
        }

        if (validPoints < 3) return null;

        return {
            x: minX * canvasWidth,
            y: minY * canvasHeight,
            width: (maxX - minX) * canvasWidth,
            height: (maxY - minY) * canvasHeight
        };
    }

    /**
     * Get filter name
     */
    getName() {
        return 'Beauty Smoothing';
    }

    /**
     * Get filter description
     */
    getDescription() {
        return 'Applies skin smoothing and beauty enhancement effects';
    }

    /**
     * Check if filter is ready
     */
    isReady() {
        return this.isLoaded;
    }
}

// Make available globally
window.BeautyFilter = BeautyFilter;