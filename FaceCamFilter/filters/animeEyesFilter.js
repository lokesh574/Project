/**
 * Anime Big Eyes Filter
 * Enlarges and stylizes eyes for anime-like effect
 */

class AnimeEyesFilter {
    constructor() {
        this.eyeShineImage = null;
        this.isLoaded = false;
        this.loadAssets();
    }

    /**
     * Load eye shine assets
     */
    async loadAssets() {
        try {
            // Create eye shine effect using canvas
            const shineCanvas = document.createElement('canvas');
            shineCanvas.width = 32;
            shineCanvas.height = 32;
            const shineCtx = shineCanvas.getContext('2d');

            // Create radial gradient for shine
            const gradient = shineCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
            gradient.addColorStop(0.6, 'rgba(255, 255, 255, 0.4)');
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

            shineCtx.fillStyle = gradient;
            shineCtx.fillRect(0, 0, 32, 32);

            this.eyeShineImage = new Image();
            this.eyeShineImage.src = shineCanvas.toDataURL();

            this.isLoaded = true;
            console.log('Anime eyes filter assets loaded successfully');

        } catch (error) {
            console.error('Failed to load anime eyes filter assets:', error);
            this.isLoaded = true; // Continue without shine effect
        }
    }

    /**
     * Apply anime big eyes filter
     */
    apply(ctx, landmarks, settings, canvasWidth, canvasHeight) {
        if (!this.isLoaded) return;

        try {
            const scale = settings.scale || 1.5;

            // Get eye landmarks
            const leftEyeCenter = this.getEyeCenter(landmarks, 'left');
            const rightEyeCenter = this.getEyeCenter(landmarks, 'right');
            const leftEyePoints = this.getEyeContour(landmarks, 'left');
            const rightEyePoints = this.getEyeContour(landmarks, 'right');

            if (!leftEyeCenter || !rightEyeCenter) return;

            // Convert to canvas coordinates
            const leftEyeX = leftEyeCenter.x * canvasWidth;
            const leftEyeY = leftEyeCenter.y * canvasHeight;
            const rightEyeX = rightEyeCenter.x * canvasWidth;
            const rightEyeY = rightEyeCenter.y * canvasHeight;

            // Calculate eye dimensions
            const leftEyeWidth = this.getEyeWidth(leftEyePoints, canvasWidth);
            const leftEyeHeight = this.getEyeHeight(leftEyePoints, canvasHeight);
            const rightEyeWidth = this.getEyeWidth(rightEyePoints, canvasWidth);
            const rightEyeHeight = this.getEyeHeight(rightEyePoints, canvasHeight);

            // Save current state
            ctx.save();

            // Apply anime eye effect to left eye
            this.drawAnimeEye(
                ctx,
                leftEyeX,
                leftEyeY,
                leftEyeWidth * scale,
                leftEyeHeight * scale,
                leftEyePoints,
                canvasWidth,
                canvasHeight
            );

            // Apply anime eye effect to right eye
            this.drawAnimeEye(
                ctx,
                rightEyeX,
                rightEyeY,
                rightEyeWidth * scale,
                rightEyeHeight * scale,
                rightEyePoints,
                canvasWidth,
                canvasHeight
            );

            // Restore state
            ctx.restore();

        } catch (error) {
            console.error('Error applying anime eyes filter:', error);
        }
    }

    /**
     * Draw anime-style eye
     */
    drawAnimeEye(ctx, centerX, centerY, width, height, eyePoints, canvasWidth, canvasHeight) {
        // Create eye shape path
        ctx.beginPath();

        // Draw eye contour with enhanced shape
        if (eyePoints && eyePoints.length > 0) {
            const firstPoint = eyePoints[0];
            ctx.moveTo(firstPoint.x * canvasWidth, firstPoint.y * canvasHeight);

            for (let i = 1; i < eyePoints.length; i++) {
                ctx.lineTo(eyePoints[i].x * canvasWidth, eyePoints[i].y * canvasHeight);
            }
            ctx.closePath();

            // Create scaling transform
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.scale(1.3, 1.5); // Make eyes bigger and more oval
            ctx.translate(-centerX, -centerY);

            // Fill with enhanced eye effect
            const eyeGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, Math.max(width, height) / 2);
            eyeGradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
            eyeGradient.addColorStop(0.7, 'rgba(135, 206, 250, 0.2)');
            eyeGradient.addColorStop(1, 'rgba(0, 100, 200, 0.1)');

            ctx.fillStyle = eyeGradient;
            ctx.fill();

            ctx.restore();
        }

        // Add eye highlights/shine
        if (this.eyeShineImage) {
            const shineSize = Math.min(width, height) * 0.3;
            const shineX = centerX - width * 0.2;
            const shineY = centerY - height * 0.2;

            ctx.globalAlpha = 0.7;
            ctx.drawImage(
                this.eyeShineImage,
                shineX - shineSize / 2,
                shineY - shineSize / 2,
                shineSize,
                shineSize
            );
            ctx.globalAlpha = 1.0;
        }

        // Add sparkle effects
        this.drawSparkles(ctx, centerX, centerY, width, height);
    }

    /**
     * Draw sparkle effects around eyes
     */
    drawSparkles(ctx, centerX, centerY, width, height) {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';

        // Draw small sparkles
        const sparkleCount = 3;
        const radius = Math.max(width, height) * 0.8;

        for (let i = 0; i < sparkleCount; i++) {
            const angle = (i / sparkleCount) * Math.PI * 2 + Date.now() * 0.005;
            const sparkleX = centerX + Math.cos(angle) * radius;
            const sparkleY = centerY + Math.sin(angle) * radius;

            this.drawStar(ctx, sparkleX, sparkleY, 3, 1.5, 0.7);
        }

        ctx.restore();
    }

    /**
     * Draw a star shape for sparkles
     */
    drawStar(ctx, x, y, spikes, outerRadius, innerRadius) {
        let rot = Math.PI / 2 * 3;
        let step = Math.PI / spikes;

        ctx.beginPath();
        ctx.moveTo(x, y - outerRadius);

        for (let i = 0; i < spikes; i++) {
            ctx.lineTo(x + Math.cos(rot) * outerRadius, y + Math.sin(rot) * outerRadius);
            rot += step;

            ctx.lineTo(x + Math.cos(rot) * innerRadius, y + Math.sin(rot) * innerRadius);
            rot += step;
        }

        ctx.lineTo(x, y - outerRadius);
        ctx.closePath();
        ctx.fill();
    }

    /**
     * Get eye center point
     */
    getEyeCenter(landmarks, eye) {
        if (eye === 'left') {
            // Left eye landmarks (from MediaPipe FaceMesh)
            const eyeIndices = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
            return this.calculateCenter(landmarks, eyeIndices);
        } else if (eye === 'right') {
            // Right eye landmarks
            const eyeIndices = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398];
            return this.calculateCenter(landmarks, eyeIndices);
        }
        return null;
    }

    /**
     * Get eye contour points
     */
    getEyeContour(landmarks, eye) {
        if (eye === 'left') {
            const eyeIndices = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
            return eyeIndices.map(i => landmarks[i]).filter(Boolean);
        } else if (eye === 'right') {
            const eyeIndices = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398];
            return eyeIndices.map(i => landmarks[i]).filter(Boolean);
        }
        return [];
    }

    /**
     * Calculate center point from multiple landmarks
     */
    calculateCenter(landmarks, indices) {
        if (!indices || indices.length === 0) return null;

        let sumX = 0, sumY = 0, count = 0;

        for (const index of indices) {
            if (landmarks[index]) {
                sumX += landmarks[index].x;
                sumY += landmarks[index].y;
                count++;
            }
        }

        if (count === 0) return null;

        return {
            x: sumX / count,
            y: sumY / count
        };
    }

    /**
     * Calculate eye width
     */
    getEyeWidth(eyePoints, canvasWidth) {
        if (!eyePoints || eyePoints.length === 0) return 30;

        let minX = eyePoints[0].x;
        let maxX = eyePoints[0].x;

        for (const point of eyePoints) {
            minX = Math.min(minX, point.x);
            maxX = Math.max(maxX, point.x);
        }

        return (maxX - minX) * canvasWidth;
    }

    /**
     * Calculate eye height
     */
    getEyeHeight(eyePoints, canvasHeight) {
        if (!eyePoints || eyePoints.length === 0) return 20;

        let minY = eyePoints[0].y;
        let maxY = eyePoints[0].y;

        for (const point of eyePoints) {
            minY = Math.min(minY, point.y);
            maxY = Math.max(maxY, point.y);
        }

        return (maxY - minY) * canvasHeight;
    }

    /**
     * Get filter name
     */
    getName() {
        return 'Anime Big Eyes';
    }

    /**
     * Get filter description
     */
    getDescription() {
        return 'Creates anime-style enlarged eyes with sparkle effects';
    }

    /**
     * Check if filter is ready
     */
    isReady() {
        return this.isLoaded;
    }
}

// Make available globally
window.AnimeEyesFilter = AnimeEyesFilter;