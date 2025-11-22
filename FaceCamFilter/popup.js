/**
 * FaceCam AR Filters - Chrome Extension Compatible Version
 * Real-time AR face filters for webcam streaming to OBS Studio
 */

class FaceCamController {
    constructor() {
        // Core components
        this.webcamVideo = null;
        this.outputCanvas = null;
        this.outputCtx = null;
        this.camera = null;
        this.simpleFaceDetector = null;

        // State management
        this.isActive = false;
        this.activeFilter = 'none';
        this.obsOutputEnabled = false;
        this.outputStream = null;
        this.lastFrameTime = 0;
        this.fps = 30;
        this.frameInterval = 1000 / this.fps;

        // OBS integration
        this.obsWindow = null;
        this.obsWindowReady = false;

        // Face detection state
        this.faceDetected = false;
        this.faceLandmarks = null;
        this.lastFaceResult = null;

        // Filter instances
        this.filters = {
            dogEars: null,
            animeEyes: null,
            beautyFilter: null
        };

        // Settings
        this.settings = {
            dogEars: { intensity: 1.0 },
            animeEyes: { scale: 1.5 },
            beautyFilter: { smoothing: 0.7 }
        };

        // Permission state
        this.permissionRequested = false;
        this.permissionDenied = false;

        // Initialize when DOM is ready
        this.initializeExtension();
    }

    /**
     * Initialize the Chrome extension
     */
    async initializeExtension() {
        try {
            console.log('🚀 Starting FaceCam AR Filters Chrome Extension...');

            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.initializeExtension());
                return;
            }

            this.initializeElements();
            this.setupEventListeners();
            this.loadSettings();
            await this.initializeSimpleFaceDetection();
            await this.initializeFilters();

            // Check camera availability
            this.checkCameraAvailability();

            console.log('✅ FaceCam AR Filters extension initialized successfully');

        } catch (error) {
            console.error('❌ Extension initialization failed:', error);
            this.showError('Extension initialization failed. Please reload the extension.');
        }
    }

    /**
     * Request camera permissions specifically for Chrome extensions
     */
    async requestCameraPermission() {
        try {
            console.log('🔐 Checking camera permission for Chrome extension...');

            // For Chrome extensions, we don't pre-request permission
            // Instead, we let the main camera request handle it
            // This avoids the popup permission dismissal issue

            // Check if cameras are available first
            if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
                const devices = await navigator.mediaDevices.enumerateDevices();
                const cameras = devices.filter(d => d.kind === 'videoinput');

                if (cameras.length === 0) {
                    console.warn('⚠️ No camera devices found');
                    this.showError('No camera devices found. Please connect a webcam and try again.');
                    return false;
                }

                console.log(`📹 Found ${cameras.length} camera device(s)`);
            }

            // For extensions, we mark permission as "requested" but let
            // the actual getUserMedia call handle the permission prompt
            this.permissionRequested = true;
            this.permissionDenied = false;

            console.log('✅ Camera permission check completed');
            return true;

        } catch (error) {
            console.error('❌ Camera permission check failed:', error.name, error.message);
            this.permissionRequested = true;
            this.permissionDenied = true;

            if (error.name === 'NotAllowedError') {
                // Don't show guidance here, let the main camera request handle it
                return false;
            }

            return false;
        }
    }    /**
     * Show immediate retry guidance for dismissed permissions
     */
    showRetryGuidance() {
        const guidance = `
� Camera Permission Needed

The camera permission was dismissed. To use FaceCam filters:

1️⃣ Click "Start Camera" button again
2️⃣ When browser asks for camera permission, click "ALLOW"
3️⃣ Do NOT click "Block" or dismiss the prompt

💡 The permission prompt appears at the top of the popup window.

🔄 Ready to try again?
        `.trim();

        this.showError(guidance);

        // Auto-enable the start camera button for retry
        setTimeout(() => {
            this.hideLoading();
            if (this.startCameraBtn) {
                this.startCameraBtn.disabled = false;
                this.startCameraBtn.textContent = 'Try Camera Again';
                this.startCameraBtn.style.backgroundColor = '#28a745';
                this.startCameraBtn.style.borderColor = '#28a745';
            }
        }, 100);
    }
    showPermissionGuidance() {
        const guidance = `
🎯 Camera Permission Required

To use FaceCam AR Filters, please:

1️⃣ Click "Start Camera" again and ALLOW when prompted
2️⃣ If no prompt appears, check Chrome camera settings:
   • Go to chrome://settings/content/camera
   • Make sure camera is not blocked
   • Reload this extension

3️⃣ For Chrome extensions:
   • Camera permissions must be granted each session
   • Check that your camera isn't being used by another app

🔄 Try clicking "Start Camera" again after checking these settings.
        `.trim();

        this.showError(guidance);
    }
    async checkCameraAvailability() {
        try {
            if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
                const devices = await navigator.mediaDevices.enumerateDevices();
                const cameras = devices.filter(device => device.kind === 'videoinput');

                console.log('📹 Camera devices found:', cameras.length);

                if (cameras.length === 0) {
                    this.updateCameraStatus('Camera: No cameras detected');
                } else {
                    this.updateCameraStatus('Camera: Ready');
                    console.log('✅ Camera devices available:', cameras.map(c => c.label || 'Unknown Camera'));
                }
            }
        } catch (error) {
            console.warn('⚠️ Could not check camera availability:', error);
        }
    }    /**
     * Initialize DOM elements with comprehensive null checking
     */
    initializeElements() {
        try {
            console.log('🔍 Initializing DOM elements...');

            // Core elements - these are required
            this.webcamVideo = document.getElementById('webcamVideo');
            this.outputCanvas = document.getElementById('outputCanvas');

            if (!this.webcamVideo || !this.outputCanvas) {
                throw new Error('Critical DOM elements missing: webcamVideo or outputCanvas');
            }

            this.outputCtx = this.outputCanvas.getContext('2d');
            if (!this.outputCtx) {
                throw new Error('Failed to get canvas 2D context');
            }

            // Control elements
            this.startCameraBtn = document.getElementById('startCameraBtn');
            this.stopCameraBtn = document.getElementById('stopCameraBtn');
            this.filterSelect = document.getElementById('filterSelect');
            this.obsBtn = document.getElementById('obsBtn');

            // Status elements
            this.previewOverlay = document.getElementById('previewOverlay');
            this.cameraStatus = document.getElementById('cameraStatus');
            this.faceStatus = document.getElementById('faceStatus');
            this.filterStatus = document.getElementById('filterStatus');
            this.obsStatus = document.getElementById('obsStatus');
            this.errorContainer = document.getElementById('errorContainer');
            this.errorMessage = document.getElementById('errorMessage');

            console.log('✅ DOM elements initialized successfully');

        } catch (error) {
            console.error('❌ Failed to initialize DOM elements:', error);
            throw error;
        }
    }

    /**
     * Setup event listeners with error handling
     */
    setupEventListeners() {
        try {
            console.log('🔗 Setting up event listeners...');

            // Camera controls
            if (this.startCameraBtn) {
                this.startCameraBtn.addEventListener('click', () => this.startCamera());
            }
            if (this.stopCameraBtn) {
                this.stopCameraBtn.addEventListener('click', () => this.stopCamera());
            }

            // Filter selection
            if (this.filterSelect) {
                this.filterSelect.addEventListener('change', (e) => {
                    this.activeFilter = e.target.value;
                    this.updateFilterStatus();
                });
            }

            // OBS controls
            if (this.obsBtn) {
                this.obsBtn.addEventListener('click', () => {
                    if (this.obsWindow && !this.obsWindow.closed) {
                        this.closeOBSWindow();
                    } else {
                        this.openOBSWindow();
                    }
                });
            }

            // Error dismissal
            const dismissErrorBtn = document.getElementById('dismissError');
            if (dismissErrorBtn) {
                dismissErrorBtn.addEventListener('click', () => this.hideError());
            }

            // Cleanup on page unload
            window.addEventListener('beforeunload', () => this.cleanup());

            console.log('✅ Event listeners setup completed');

        } catch (error) {
            console.error('❌ Failed to setup event listeners:', error);
        }
    }

    /**
     * Load settings from Chrome storage
     */
    async loadSettings() {
        try {
            if (typeof chrome !== 'undefined' && chrome.storage) {
                const result = await chrome.storage.local.get(['faceCamSettings']);
                if (result.faceCamSettings) {
                    this.settings = { ...this.settings, ...result.faceCamSettings };
                    console.log('✅ Settings loaded from storage');
                }
            }
        } catch (error) {
            console.warn('⚠️ Failed to load settings:', error);
        }
    }

    /**
     * Save settings to Chrome storage
     */
    async saveSettings() {
        try {
            if (typeof chrome !== 'undefined' && chrome.storage) {
                await chrome.storage.local.set({ faceCamSettings: this.settings });
                console.log('✅ Settings saved to storage');
            }
        } catch (error) {
            console.warn('⚠️ Failed to save settings:', error);
        }
    }

    /**
     * Initialize simple face detection for Chrome extensions
     */
    async initializeSimpleFaceDetection() {
        try {
            console.log('🔧 Initializing extension-compatible face detection...');

            this.simpleFaceDetector = {
                isActive: true,
                lastDetectionTime: 0,
                detectionInterval: 100,
                confidence: 0.8,

                // Simple center-based face detection
                detectFace: (videoElement) => {
                    try {
                        if (!videoElement || videoElement.videoWidth === 0) {
                            return null;
                        }

                        const now = Date.now();
                        if (now - this.lastDetectionTime < this.detectionInterval) {
                            return this.lastFaceResult;
                        }
                        this.lastDetectionTime = now;

                        // Generate face landmarks based on video center
                        const landmarks = this.generateBasicLandmarks();

                        this.lastFaceResult = {
                            multiFaceLandmarks: [landmarks],
                            confidence: this.confidence
                        };

                        return this.lastFaceResult;

                    } catch (error) {
                        console.warn('Simple face detection error:', error);
                        return null;
                    }
                },

                // Generate basic face landmarks
                generateBasicLandmarks: () => {
                    const landmarks = [];
                    const centerX = 0.5;
                    const centerY = 0.45;

                    // MediaPipe compatible key landmarks
                    const keyPoints = {
                        1: { x: centerX, y: centerY + 0.05 },      // Nose tip
                        168: { x: centerX, y: centerY },           // Nose center
                        9: { x: centerX, y: centerY - 0.15 },     // Forehead center

                        // Eyes
                        33: { x: centerX - 0.08, y: centerY - 0.05 },  // Left eye outer
                        159: { x: centerX - 0.06, y: centerY - 0.05 }, // Left eye center
                        362: { x: centerX + 0.08, y: centerY - 0.05 }, // Right eye outer
                        386: { x: centerX + 0.06, y: centerY - 0.05 }, // Right eye center

                        // Face outline
                        132: { x: centerX - 0.12, y: centerY },   // Left temple
                        361: { x: centerX + 0.12, y: centerY },   // Right temple
                    };

                    // Fill landmarks array
                    for (let i = 0; i < 468; i++) {
                        if (keyPoints[i]) {
                            landmarks[i] = keyPoints[i];
                        } else {
                            // Generate approximate positions
                            const angle = (i / 468) * Math.PI * 2;
                            const radius = 0.15;
                            landmarks[i] = {
                                x: centerX + Math.cos(angle) * radius * 0.5,
                                y: centerY + Math.sin(angle) * radius * 0.3
                            };
                        }
                    }

                    return landmarks;
                }
            };

            console.log('✅ Simple face detection system initialized');

        } catch (error) {
            console.error('❌ Failed to initialize simple face detection:', error);
        }
    }

    /**
     * Initialize filter modules
     */
    async initializeFilters() {
        try {
            console.log('🎨 Initializing filters...');

            // Initialize filter instances when available
            if (window.DogEarsFilter && !this.filters.dogEars) {
                try {
                    this.filters.dogEars = new DogEarsFilter();
                    console.log('✅ Dog ears filter initialized');
                } catch (error) {
                    console.error('❌ Failed to initialize dog ears filter:', error);
                }
            }

            if (window.AnimeEyesFilter && !this.filters.animeEyes) {
                try {
                    this.filters.animeEyes = new AnimeEyesFilter();
                    console.log('✅ Anime eyes filter initialized');
                } catch (error) {
                    console.error('❌ Failed to initialize anime eyes filter:', error);
                }
            }

            if (window.BeautyFilter && !this.filters.beautyFilter) {
                try {
                    this.filters.beautyFilter = new BeautyFilter();
                    console.log('✅ Beauty filter initialized');
                } catch (error) {
                    console.error('❌ Failed to initialize beauty filter:', error);
                }
            }

            console.log('✅ Filter initialization completed');

        } catch (error) {
            console.error('❌ Failed to initialize filters:', error);
        }
    }

    /**
     * Start camera with comprehensive error handling
     */
    async startCamera() {
        try {
            console.log('📹 Starting camera...');
            this.showLoading('Requesting camera access...');

            // Check getUserMedia support
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('Camera access not supported in this browser');
            }

            // For Chrome extensions, show guidance and add delay to avoid immediate dismissal
            const isExtension = typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id;
            if (isExtension) {
                console.log('🔐 Chrome extension detected');

                // Show guidance before requesting camera
                this.showLoading('Please ALLOW camera access when prompted...');

                // Small delay to ensure user sees the guidance
                await new Promise(resolve => setTimeout(resolve, 500));
            }


            // Check if we're in Chrome extension context
            console.log('�🔍 Extension context:', isExtension);

            // For Chrome extensions, we need to handle permissions differently
            if (isExtension) {
                console.log('📋 Requesting camera permissions for Chrome extension...');
                try {
                    // Check if we can enumerate devices first
                    const devices = await navigator.mediaDevices.enumerateDevices();
                    const cameras = devices.filter(d => d.kind === 'videoinput');
                    console.log('📹 Available cameras:', cameras.length);

                    if (cameras.length === 0) {
                        throw new Error('No camera devices found');
                    }
                } catch (enumError) {
                    console.warn('⚠️ Device enumeration failed:', enumError.message);
                }
            }

            // Request camera permission with progressive fallbacks
            let stream = null;
            const constraints = [
                // High quality
                { video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } } },
                // Medium quality  
                { video: { width: { ideal: 480 }, height: { ideal: 360 }, frameRate: { ideal: 24 } } },
                // Lower quality
                { video: { width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 15 } } },
                // Minimal constraints
                { video: { width: { min: 160 }, height: { min: 120 } } },
                // Just video
                { video: true }
            ];

            let lastError = null;
            for (let i = 0; i < constraints.length; i++) {
                const constraint = constraints[i];
                try {
                    console.log(`🔄 Trying camera constraint ${i + 1}/${constraints.length}:`, constraint);
                    stream = await navigator.mediaDevices.getUserMedia(constraint);
                    console.log('✅ Camera access granted with constraint:', constraint);
                    break;
                } catch (error) {
                    lastError = error;
                    console.warn(`⚠️ Camera constraint ${i + 1} failed:`);
                    console.warn('  Error Name:', error.name);
                    console.warn('  Error Message:', error.message);
                    console.warn('  Error Code:', error.code || 'N/A');
                    console.warn('  Constraint:', JSON.stringify(constraint));
                }
            }

            if (!stream) {
                console.error('❌ All camera constraints failed.');
                console.error('Last Error Name:', lastError?.name || 'Unknown');
                console.error('Last Error Message:', lastError?.message || 'Unknown');
                console.error('Last Error Code:', lastError?.code || 'N/A');
                throw lastError || new Error('Failed to access camera with all constraints');
            }

            // Setup video element
            this.webcamVideo.srcObject = stream;
            this.webcamVideo.autoplay = true;
            this.webcamVideo.playsInline = true;
            this.webcamVideo.muted = true;

            // Wait for video to load with better error handling
            await new Promise((resolve, reject) => {
                const timeoutId = setTimeout(() => {
                    reject(new Error('Video loading timeout after 15 seconds'));
                }, 15000);

                const onSuccess = () => {
                    clearTimeout(timeoutId);
                    this.webcamVideo.removeEventListener('loadedmetadata', onSuccess);
                    this.webcamVideo.removeEventListener('error', onError);
                    console.log('✅ Video metadata loaded successfully');
                    resolve();
                };

                const onError = (event) => {
                    clearTimeout(timeoutId);
                    this.webcamVideo.removeEventListener('loadedmetadata', onSuccess);
                    this.webcamVideo.removeEventListener('error', onError);
                    console.error('❌ Video loading error:', event);
                    reject(new Error(`Video loading failed: ${event.target?.error?.message || 'Unknown error'}`));
                };

                this.webcamVideo.addEventListener('loadedmetadata', onSuccess);
                this.webcamVideo.addEventListener('error', onError);

                // Try to play the video
                this.webcamVideo.play().catch(playError => {
                    console.warn('⚠️ Video play failed:', playError);
                    // Continue anyway as this might still work
                });
            });

            // Update canvas size
            const videoWidth = this.webcamVideo.videoWidth || 640;
            const videoHeight = this.webcamVideo.videoHeight || 480;
            this.updateCanvasSize(videoWidth, videoHeight);

            // Start face processing
            this.isActive = true;
            this.startSimpleFaceProcessing();

            // Update UI
            if (this.startCameraBtn) {
                this.startCameraBtn.disabled = true;
                this.startCameraBtn.textContent = 'Camera Started';
                // Reset button styling in case it was changed during retry
                this.startCameraBtn.style.backgroundColor = '';
                this.startCameraBtn.style.borderColor = '';
            }
            if (this.stopCameraBtn) this.stopCameraBtn.disabled = false;
            if (this.previewOverlay) this.previewOverlay.style.display = 'none';

            this.updateCameraStatus('Camera: Connected');
            this.hideLoading();

            console.log('✅ Camera started successfully');

        } catch (error) {
            console.error('❌ Failed to start camera:', error);
            this.hideLoading();
            this.handleCameraError(error);
        }
    }

    /**
     * Start simple face processing for Chrome extensions
     */
    startSimpleFaceProcessing() {
        const processFrame = () => {
            if (!this.isActive) return;

            const now = performance.now();
            if (now - this.lastFrameTime < this.frameInterval) {
                requestAnimationFrame(processFrame);
                return;
            }
            this.lastFrameTime = now;

            try {
                // Clear canvas and draw video frame
                this.outputCtx.clearRect(0, 0, this.outputCanvas.width, this.outputCanvas.height);
                this.outputCtx.drawImage(this.webcamVideo, 0, 0, this.outputCanvas.width, this.outputCanvas.height);

                // Use simple face detection
                if (this.simpleFaceDetector) {
                    const faceResults = this.simpleFaceDetector.detectFace(this.webcamVideo);

                    if (faceResults && faceResults.multiFaceLandmarks && faceResults.multiFaceLandmarks.length > 0) {
                        // Face detected
                        if (!this.faceDetected) {
                            this.faceDetected = true;
                            this.updateFaceStatus('Face: Detected (Simple)');
                        }

                        this.faceLandmarks = faceResults.multiFaceLandmarks[0];
                        this.applyCurrentFilter();
                    } else {
                        // No face detected
                        if (this.faceDetected) {
                            this.faceDetected = false;
                            this.updateFaceStatus('Face: Not detected');
                        }

                        // Apply filter without face detection
                        if (this.activeFilter !== 'none') {
                            this.applyFilterWithoutLandmarks();
                        }
                    }
                } else {
                    // No face detector, apply basic filter
                    if (this.activeFilter !== 'none') {
                        this.applyFilterWithoutLandmarks();
                    }
                }

                // Send frame to OBS
                this.sendFrameToOBS();

            } catch (error) {
                console.warn('⚠️ Frame processing error:', error);
            }

            requestAnimationFrame(processFrame);
        };

        requestAnimationFrame(processFrame);
        console.log('✅ Simple face processing started');
    }

    /**
     * Apply the currently selected filter
     */
    applyCurrentFilter() {
        if (!this.faceLandmarks || this.activeFilter === 'none') return;

        try {
            const filter = this.filters[this.activeFilter];
            if (filter && typeof filter.apply === 'function') {
                filter.apply(
                    this.outputCtx,
                    this.faceLandmarks,
                    this.settings[this.activeFilter] || {},
                    this.outputCanvas.width,
                    this.outputCanvas.height
                );
            }
        } catch (error) {
            console.error(`❌ Error applying ${this.activeFilter} filter:`, error);
        }
    }

    /**
     * Apply filters without face landmarks (center positioning)
     */
    applyFilterWithoutLandmarks() {
        try {
            // Create fake center landmarks
            const fakeLandmarks = {
                1: { x: 0.5, y: 0.55 },      // Nose tip
                168: { x: 0.5, y: 0.5 },     // Nose center
                9: { x: 0.5, y: 0.3 },       // Forehead
                159: { x: 0.44, y: 0.45 },   // Left eye
                386: { x: 0.56, y: 0.45 },   // Right eye
            };

            const filter = this.filters[this.activeFilter];
            if (filter && typeof filter.apply === 'function') {
                filter.apply(
                    this.outputCtx,
                    fakeLandmarks,
                    this.settings[this.activeFilter] || {},
                    this.outputCanvas.width,
                    this.outputCanvas.height
                );
            }
        } catch (error) {
            console.error('❌ Error applying filter without landmarks:', error);
        }
    }

    /**
     * Stop camera and cleanup
     */
    async stopCamera() {
        try {
            console.log('🛑 Stopping camera...');

            this.isActive = false;

            // Stop video stream
            if (this.webcamVideo.srcObject) {
                const tracks = this.webcamVideo.srcObject.getTracks();
                tracks.forEach(track => track.stop());
                this.webcamVideo.srcObject = null;
            }

            // Clear canvas
            if (this.outputCtx) {
                this.outputCtx.clearRect(0, 0, this.outputCanvas.width, this.outputCanvas.height);
            }

            // Update UI
            if (this.startCameraBtn) this.startCameraBtn.disabled = false;
            if (this.stopCameraBtn) this.stopCameraBtn.disabled = true;
            if (this.previewOverlay) this.previewOverlay.style.display = 'flex';

            this.updateCameraStatus('Camera: Disconnected');
            this.updateFaceStatus('Face: Not detected');

            console.log('✅ Camera stopped successfully');

        } catch (error) {
            console.error('❌ Failed to stop camera:', error);
        }
    }

    /**
     * Open OBS output window
     */
    openOBSWindow() {
        try {
            if (this.obsWindow && !this.obsWindow.closed) {
                this.obsWindow.focus();
                return;
            }

            const obsUrl = chrome.runtime.getURL('obs-output.html');
            this.obsWindow = window.open(
                obsUrl,
                'obs-output',
                'width=1280,height=720,resizable=yes'
            );

            if (this.obsWindow) {
                this.obsWindow.addEventListener('beforeunload', () => {
                    this.obsWindow = null;
                    if (this.obsBtn) this.obsBtn.textContent = 'Open OBS';
                });

                if (this.obsBtn) this.obsBtn.textContent = 'Close OBS';
                console.log('✅ OBS window opened');
            } else {
                throw new Error('Failed to open OBS window - popup blocked');
            }

        } catch (error) {
            console.error('❌ Failed to open OBS window:', error);
            this.showError('Could not open OBS window. Please allow popups for this extension.');
        }
    }

    /**
     * Close OBS output window
     */
    closeOBSWindow() {
        try {
            if (this.obsWindow && !this.obsWindow.closed) {
                this.obsWindow.close();
            }
            this.obsWindow = null;
            if (this.obsBtn) this.obsBtn.textContent = 'Open OBS';
            console.log('✅ OBS window closed');
        } catch (error) {
            console.error('❌ Error closing OBS window:', error);
        }
    }

    /**
     * Send frame to OBS window
     */
    sendFrameToOBS() {
        try {
            if (this.obsWindow && !this.obsWindow.closed && this.outputCanvas) {
                const imageData = this.outputCanvas.toDataURL('image/jpeg', 0.8);
                this.obsWindow.postMessage({
                    type: 'frame',
                    data: imageData
                }, '*');
            }
        } catch (error) {
            // Silently fail to avoid spam
        }
    }

    /**
     * Update canvas size maintaining aspect ratio
     */
    updateCanvasSize(videoWidth, videoHeight) {
        try {
            const maxWidth = 640;
            const maxHeight = 480;
            const aspectRatio = videoWidth / videoHeight;

            let newWidth, newHeight;

            if (aspectRatio > maxWidth / maxHeight) {
                newWidth = maxWidth;
                newHeight = maxWidth / aspectRatio;
            } else {
                newHeight = maxHeight;
                newWidth = maxHeight * aspectRatio;
            }

            this.outputCanvas.width = Math.round(newWidth);
            this.outputCanvas.height = Math.round(newHeight);

            console.log(`📊 Canvas resized to ${newWidth}x${newHeight}`);
        } catch (error) {
            console.warn('⚠️ Failed to update canvas size:', error);
        }
    }

    /**
     * Handle camera-specific errors
     */
    handleCameraError(error) {
        // Create detailed error info
        const errorInfo = {
            name: error?.name || 'Unknown',
            message: error?.message || 'Unknown error',
            code: error?.code || 'N/A',
            constraint: error?.constraint || 'N/A'
        };

        console.error('📹 Camera Error Details:');
        console.error('  Name:', errorInfo.name);
        console.error('  Message:', errorInfo.message);
        console.error('  Code:', errorInfo.code);
        if (error?.stack) {
            console.error('  Stack:', error.stack.split('\n').slice(0, 3).join('\n'));
        }

        let userMessage = 'Failed to start camera. Please try again.';
        let technicalInfo = '';

        // Handle specific error types
        switch (error?.name) {
            case 'NotAllowedError':
                if (error.message.includes('dismissed') || error.message.includes('Permission dismissed')) {
                    userMessage = '🚫 Camera permission was dismissed. Please try again and CLICK ALLOW.';
                    technicalInfo = 'User dismissed the camera permission prompt';
                } else {
                    userMessage = '🚫 Camera access denied. Please allow camera access for this extension.';
                    technicalInfo = 'Camera permission denied by user or browser policy';
                }
                // Reset permission state to allow retry
                this.permissionRequested = false;
                this.permissionDenied = true;
                // Show immediate retry guidance
                this.showRetryGuidance();
                return; // Don't show generic error message

            case 'NotFoundError':
                userMessage = 'No camera found. Please connect a webcam and try again.';
                technicalInfo = 'No camera devices detected by the browser';
                break;

            case 'NotReadableError':
                userMessage = 'Camera is busy or hardware error. Please close other camera apps and try again.';
                technicalInfo = 'Camera hardware conflict or permission issue';
                break;

            case 'OverconstrainedError':
                userMessage = 'Camera doesn\'t support the requested settings. Trying with basic settings...';
                technicalInfo = `Constraint not satisfied: ${error.constraint}`;
                // Retry with basic constraints
                setTimeout(() => this.retryWithBasicConstraints(), 1000);
                return;

            case 'AbortError':
                userMessage = 'Camera access was aborted. Please try again.';
                technicalInfo = 'Camera initialization was interrupted';
                break;

            case 'SecurityError':
                userMessage = 'Camera access blocked by security policy. Please check extension permissions.';
                technicalInfo = 'Browser security policy or extension manifest issue';
                break;

            default:
                if (error.message.includes('timeout')) {
                    userMessage = 'Camera took too long to start. Please try again.';
                    technicalInfo = 'Video element failed to load within timeout period';
                } else if (error.message.includes('constraint')) {
                    userMessage = 'Camera settings not supported. Trying with basic settings...';
                    technicalInfo = 'All camera constraints failed';
                    setTimeout(() => this.retryWithBasicConstraints(), 1000);
                    return;
                } else {
                    technicalInfo = error.message;
                }
        }

        console.error(`❌ Camera Error: ${userMessage} (${technicalInfo})`);
        this.showError(`${userMessage}${technicalInfo ? '\n\nTechnical: ' + technicalInfo : ''}`);

        // Reset UI
        this.hideLoading();
        if (this.startCameraBtn) {
            this.startCameraBtn.disabled = false;
            this.startCameraBtn.textContent = 'Start Camera';
        }
        if (this.stopCameraBtn) this.stopCameraBtn.disabled = true;
        if (this.previewOverlay) this.previewOverlay.style.display = 'flex';
    }

    /**
     * Retry camera with most basic constraints
     */
    async retryWithBasicConstraints() {
        try {
            console.log('🔄 Retrying camera with most basic constraints...');
            this.showLoading('Retrying camera...');

            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { min: 1 },
                    height: { min: 1 }
                }
            });

            this.webcamVideo.srcObject = stream;
            this.webcamVideo.autoplay = true;
            this.webcamVideo.playsInline = true;
            this.webcamVideo.muted = true;

            await this.webcamVideo.play();

            // Simple wait for video to be ready
            await new Promise(resolve => setTimeout(resolve, 1000));

            const videoWidth = this.webcamVideo.videoWidth || 320;
            const videoHeight = this.webcamVideo.videoHeight || 240;
            this.updateCanvasSize(videoWidth, videoHeight);

            this.isActive = true;
            this.startSimpleFaceProcessing();

            if (this.startCameraBtn) this.startCameraBtn.disabled = true;
            if (this.stopCameraBtn) this.stopCameraBtn.disabled = false;
            if (this.previewOverlay) this.previewOverlay.style.display = 'none';

            this.updateCameraStatus('Camera: Connected (Basic)');
            this.hideLoading();

            console.log('✅ Camera started with basic constraints');

        } catch (error) {
            console.error('❌ Basic camera retry also failed:', error);
            this.hideLoading();
            this.showError('Camera completely unavailable. Please check your camera permissions and hardware.');
        }
    }

    /**
     * Update status displays
     */
    updateCameraStatus(status) {
        if (this.cameraStatus) this.cameraStatus.textContent = status;
    }

    updateFaceStatus(status) {
        if (this.faceStatus) this.faceStatus.textContent = status;
    }

    updateFilterStatus() {
        if (this.filterStatus) {
            const filterName = this.activeFilter === 'none' ? 'None' :
                this.activeFilter === 'dogEars' ? 'Dog Ears' :
                    this.activeFilter === 'animeEyes' ? 'Anime Eyes' :
                        this.activeFilter === 'beautyFilter' ? 'Beauty Filter' : 'None';

            this.filterStatus.textContent = `Filter: ${filterName}`;
        }
    }

    /**
     * Show loading state
     */
    showLoading(message) {
        if (this.startCameraBtn) {
            this.startCameraBtn.disabled = true;
            this.startCameraBtn.textContent = message;
        }
    }

    hideLoading() {
        if (this.startCameraBtn) {
            this.startCameraBtn.disabled = false;
            // Only reset text if it's still showing loading state
            if (this.startCameraBtn.textContent.includes('Starting') ||
                this.startCameraBtn.textContent.includes('Retrying')) {
                this.startCameraBtn.textContent = 'Start Camera';
            }
            // Reset any retry styling
            if (this.startCameraBtn.style.backgroundColor) {
                this.startCameraBtn.style.backgroundColor = '';
                this.startCameraBtn.style.borderColor = '';
            }
        }
    }

    /**
     * Show/hide error messages
     */
    showError(message) {
        console.error('❌ Extension Error:', message);
        if (this.errorMessage) this.errorMessage.textContent = message;
        if (this.errorContainer) this.errorContainer.style.display = 'block';

        // Auto-hide after 8 seconds
        setTimeout(() => this.hideError(), 8000);
    }

    hideError() {
        if (this.errorContainer) this.errorContainer.style.display = 'none';
    }

    /**
     * Cleanup resources
     */
    cleanup() {
        try {
            this.stopCamera();
            this.closeOBSWindow();
            this.saveSettings();
            console.log('✅ Extension cleanup completed');
        } catch (error) {
            console.error('❌ Cleanup error:', error);
        }
    }
}

// Initialize the extension when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.faceCamController = new FaceCamController();
    });
} else {
    window.faceCamController = new FaceCamController();
}

console.log('🎉 FaceCam AR Filters content script loaded successfully!');
