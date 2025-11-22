/**
 * Dog Ears and Nose Filter
 * Overlays dog ears and nose on detected face landmarks
 */

class DogEarsFilter {
    constructor() {
        this.dogEarsImage = null;
        this.dogNoseImage = null;
        this.isLoaded = false;
        this.loadAssets();
    }

    /**
     * Load base64 encoded dog assets
     */
    async loadAssets() {
        try {
            // Base64 encoded dog ears (simplified SVG converted to PNG)
            const dogEarsBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAALEgAACxIB0t1+/AAAABx0RVh0U29mdHdhcmUAQWRvYmUgRmlyZXdvcmtzIENTNui8sowAAAAWdEVYdENyZWF0aW9uIFRpbWUAMTEvMjIvMjWL5vpBAAAAUklEQVR4nO3BMQEAAADCoPVPbQ0PoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8GcbNAAEXhJqzAAAASUVORK5CYII=';

            // Base64 encoded dog nose (simplified SVG converted to PNG)
            const dogNoseBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAALEgAACxIB0t1+/AAAABx0RVh0U29mdHdhcmUAQWRvYmUgRmlyZXdvcmtzIENTNui8sowAAAAWdEVYdENyZWF0aW9uIFRpbWUAMTEvMjIvMjWL5vpBAAAAY0lEQVRoge2YQQ6AMAzE6v//8ywJCBWTdqedWx45J3MAAAAAAAAAAAAAAKjNzCgfq91z8r3OsWrS7k0AAAAAAAAAAACA/fNgn5ub9qQfq2TbKwDqQQDUgwCoR/0BWJ35RlutB/ANAAAAAAAAAAAAAAAAAA==';

            // Create image elements
            this.dogEarsImage = new Image();
            this.dogNoseImage = new Image();

            // Load ears
            await new Promise((resolve, reject) => {
                this.dogEarsImage.onload = resolve;
                this.dogEarsImage.onerror = reject;
                this.dogEarsImage.src = dogEarsBase64;
            });

            // Load nose
            await new Promise((resolve, reject) => {
                this.dogNoseImage.onload = resolve;
                this.dogNoseImage.onerror = reject;
                this.dogNoseImage.src = dogNoseBase64;
            });

            this.isLoaded = true;
            console.log('Dog filter assets loaded successfully');

        } catch (error) {
            console.error('Failed to load dog filter assets:', error);
            this.createFallbackAssets();
        }
    }

    /**
     * Create fallback assets using canvas drawing
     */
    createFallbackAssets() {
        // Create dog ears using canvas
        const earsCanvas = document.createElement('canvas');
        earsCanvas.width = 128;
        earsCanvas.height = 128;
        const earsCtx = earsCanvas.getContext('2d');

        // Draw stylized dog ears
        earsCtx.fillStyle = '#8B4513'; // Brown color
        earsCtx.beginPath();
        // Left ear
        earsCtx.ellipse(25, 40, 20, 35, -0.3, 0, 2 * Math.PI);
        earsCtx.fill();

        // Right ear
        earsCtx.beginPath();
        earsCtx.ellipse(103, 40, 20, 35, 0.3, 0, 2 * Math.PI);
        earsCtx.fill();

        // Inner ear (pink)
        earsCtx.fillStyle = '#FFB6C1';
        earsCtx.beginPath();
        earsCtx.ellipse(25, 40, 12, 20, -0.3, 0, 2 * Math.PI);
        earsCtx.fill();

        earsCtx.beginPath();
        earsCtx.ellipse(103, 40, 12, 20, 0.3, 0, 2 * Math.PI);
        earsCtx.fill();

        this.dogEarsImage = new Image();
        this.dogEarsImage.src = earsCanvas.toDataURL();

        // Create dog nose using canvas
        const noseCanvas = document.createElement('canvas');
        noseCanvas.width = 48;
        noseCanvas.height = 32;
        const noseCtx = noseCanvas.getContext('2d');

        // Draw dog nose
        noseCtx.fillStyle = '#000000';
        noseCtx.beginPath();
        noseCtx.ellipse(24, 16, 16, 12, 0, 0, 2 * Math.PI);
        noseCtx.fill();

        // Nose highlight
        noseCtx.fillStyle = '#404040';
        noseCtx.beginPath();
        noseCtx.ellipse(20, 12, 6, 4, 0, 0, 2 * Math.PI);
        noseCtx.fill();

        this.dogNoseImage = new Image();
        this.dogNoseImage.src = noseCanvas.toDataURL();

        this.isLoaded = true;
        console.log('Dog filter fallback assets created');
    }

    /**
     * Apply dog ears and nose filter
     */
    apply(ctx, landmarks, settings, canvasWidth, canvasHeight) {
        if (!this.isLoaded) return;

        try {
            const intensity = settings.intensity || 1.0;

            // Get key face landmarks with correct MediaPipe indices
            const noseTip = landmarks[1]; // Nose tip
            const noseCenter = landmarks[168]; // Nose center
            const leftEyeOuter = landmarks[226]; // Left eye outer corner
            const rightEyeOuter = landmarks[446]; // Right eye outer corner  
            const foreheadCenter = landmarks[9]; // Forehead center
            const leftTemple = landmarks[132]; // Left temple
            const rightTemple = landmarks[361]; // Right temple

            if (!noseTip || !leftEyeOuter || !rightEyeOuter || !foreheadCenter) {
                console.log('Missing required landmarks for dog filter');
                return;
            }

            // Convert normalized coordinates to canvas coordinates
            const noseX = (noseCenter || noseTip).x * canvasWidth;
            const noseY = (noseCenter || noseTip).y * canvasHeight;
            const leftEyeX = leftEyeOuter.x * canvasWidth;
            const leftEyeY = leftEyeOuter.y * canvasHeight;
            const rightEyeX = rightEyeOuter.x * canvasWidth;
            const rightEyeY = rightEyeOuter.y * canvasHeight;
            const foreheadX = foreheadCenter.x * canvasWidth;
            const foreheadY = foreheadCenter.y * canvasHeight;

            // Calculate face width and position for ears
            const faceWidth = Math.abs(rightEyeX - leftEyeX);
            const earSize = faceWidth * 1.2; // Bigger ears
            const earOffsetY = (foreheadY - leftEyeY) * 1.5; // Higher positioning

            // Set global alpha for intensity
            ctx.globalAlpha = intensity;

            // Draw dog ears
            if (this.dogEarsImage) {
                const earsWidth = earSize * 1.8;
                const earsHeight = earSize * 1.4;
                const earsX = foreheadX - earsWidth / 2;
                const earsY = foreheadY - earsHeight / 2 - earOffsetY;

                ctx.drawImage(
                    this.dogEarsImage,
                    earsX,
                    earsY,
                    earsWidth,
                    earsHeight
                );
            }

            // Draw dog nose
            if (this.dogNoseImage) {
                const noseSize = faceWidth * 0.25; // Bigger nose
                const noseWidth = noseSize * 1.6;
                const noseHeight = noseSize * 1.2;
                const noseDrawX = noseX - noseWidth / 2;
                const noseDrawY = noseY - noseHeight / 2;

                ctx.drawImage(
                    this.dogNoseImage,
                    noseDrawX,
                    noseDrawY,
                    noseWidth,
                    noseHeight
                );
            }

            // Reset alpha
            ctx.globalAlpha = 1.0;

        } catch (error) {
            console.error('Error applying dog ears filter:', error);
        }
    }

    /**
     * Get filter name
     */
    getName() {
        return 'Dog Ears & Nose';
    }

    /**
     * Get filter description
     */
    getDescription() {
        return 'Adds cute dog ears and nose overlay to your face';
    }

    /**
     * Check if filter is ready
     */
    isReady() {
        return this.isLoaded;
    }
}

// Make available globally
window.DogEarsFilter = DogEarsFilter;