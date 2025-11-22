/**
 * Face Mesh Helper Utilities
 * Provides helper functions for MediaPipe FaceMesh landmark processing
 */

class FaceMeshHelper {
    /**
     * MediaPipe FaceMesh landmark indices for key facial features
     */
    static LANDMARK_INDICES = {
        // Face outline
        FACE_OVAL: [
            10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
            397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
            172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109
        ],

        // Left eye
        LEFT_EYE: [
            33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246
        ],

        // Right eye  
        RIGHT_EYE: [
            362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398
        ],

        // Left eyebrow
        LEFT_EYEBROW: [70, 63, 105, 66, 107, 55, 65, 52, 53, 46],

        // Right eyebrow
        RIGHT_EYEBROW: [296, 334, 293, 300, 276, 283, 282, 295, 285, 336],

        // Nose
        NOSE: [1, 2, 5, 4, 6, 168, 8, 9, 10, 151, 195, 197, 196, 3, 51, 48, 115, 131, 134, 102, 48, 64],

        // Lips outer
        LIPS_OUTER: [
            61, 84, 17, 314, 405, 320, 307, 375, 321, 308, 324, 318,
            402, 317, 14, 87, 178, 88, 95, 185, 40, 39, 37, 0, 267,
            269, 270, 267, 271, 272
        ],

        // Lips inner
        LIPS_INNER: [
            78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415,
            310, 311, 312, 13, 82, 81, 80, 78
        ],

        // Forehead
        FOREHEAD: [9, 10, 151, 337, 299, 333, 298, 301],

        // Left cheek
        LEFT_CHEEK: [116, 117, 118, 119, 120, 121, 126, 142, 36, 205, 206, 207, 213, 192, 147],

        // Right cheek
        RIGHT_CHEEK: [345, 346, 347, 348, 349, 350, 451, 452, 453, 464, 435, 410, 454, 323, 361],

        // Chin
        CHIN: [18, 175, 199, 428, 262, 431, 172, 136, 150, 149, 176, 148, 152, 377, 400, 378, 379, 365, 397, 288, 361, 323]
    };

    /**
     * Convert normalized landmarks to canvas coordinates
     */
    static landmarksToCanvas(landmarks, canvasWidth, canvasHeight) {
        return landmarks.map(landmark => ({
            x: landmark.x * canvasWidth,
            y: landmark.y * canvasHeight,
            z: landmark.z || 0
        }));
    }

    /**
     * Get landmarks for a specific facial feature
     */
    static getFeatureLandmarks(landmarks, featureName) {
        const indices = this.LANDMARK_INDICES[featureName];
        if (!indices) return [];

        return indices.map(index => landmarks[index]).filter(Boolean);
    }

    /**
     * Calculate the center point of a set of landmarks
     */
    static calculateCenter(landmarks) {
        if (!landmarks || landmarks.length === 0) return null;

        let sumX = 0, sumY = 0, sumZ = 0;
        for (const landmark of landmarks) {
            sumX += landmark.x;
            sumY += landmark.y;
            sumZ += landmark.z || 0;
        }

        return {
            x: sumX / landmarks.length,
            y: sumY / landmarks.length,
            z: sumZ / landmarks.length
        };
    }

    /**
     * Calculate distance between two landmarks
     */
    static distance(landmark1, landmark2) {
        const dx = landmark1.x - landmark2.x;
        const dy = landmark1.y - landmark2.y;
        const dz = (landmark1.z || 0) - (landmark2.z || 0);
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    /**
     * Calculate angle between three landmarks
     */
    static angle(landmark1, landmark2, landmark3) {
        const v1x = landmark1.x - landmark2.x;
        const v1y = landmark1.y - landmark2.y;
        const v2x = landmark3.x - landmark2.x;
        const v2y = landmark3.y - landmark2.y;

        const dot = v1x * v2x + v1y * v2y;
        const mag1 = Math.sqrt(v1x * v1x + v1y * v1y);
        const mag2 = Math.sqrt(v2x * v2x + v2y * v2y);

        if (mag1 === 0 || mag2 === 0) return 0;

        return Math.acos(Math.max(-1, Math.min(1, dot / (mag1 * mag2))));
    }

    /**
     * Get bounding box for a set of landmarks
     */
    static getBoundingBox(landmarks) {
        if (!landmarks || landmarks.length === 0) return null;

        let minX = landmarks[0].x;
        let minY = landmarks[0].y;
        let maxX = landmarks[0].x;
        let maxY = landmarks[0].y;

        for (const landmark of landmarks) {
            minX = Math.min(minX, landmark.x);
            minY = Math.min(minY, landmark.y);
            maxX = Math.max(maxX, landmark.x);
            maxY = Math.max(maxY, landmark.y);
        }

        return {
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY
        };
    }

    /**
     * Check if a point is inside a polygon defined by landmarks
     */
    static isPointInPolygon(point, polygonLandmarks) {
        let inside = false;
        const x = point.x, y = point.y;

        for (let i = 0, j = polygonLandmarks.length - 1; i < polygonLandmarks.length; j = i++) {
            const xi = polygonLandmarks[i].x, yi = polygonLandmarks[i].y;
            const xj = polygonLandmarks[j].x, yj = polygonLandmarks[j].y;

            if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
                inside = !inside;
            }
        }

        return inside;
    }

    /**
     * Smooth landmarks using moving average
     */
    static smoothLandmarks(currentLandmarks, previousLandmarks, smoothingFactor = 0.7) {
        if (!previousLandmarks) return currentLandmarks;

        return currentLandmarks.map((current, index) => {
            const previous = previousLandmarks[index];
            if (!previous) return current;

            return {
                x: previous.x * smoothingFactor + current.x * (1 - smoothingFactor),
                y: previous.y * smoothingFactor + current.y * (1 - smoothingFactor),
                z: (previous.z || 0) * smoothingFactor + (current.z || 0) * (1 - smoothingFactor)
            };
        });
    }

    /**
     * Calculate face orientation (pitch, yaw, roll)
     */
    static calculateFaceOrientation(landmarks) {
        try {
            // Key points for orientation calculation
            const noseTip = landmarks[1];
            const chinBottom = landmarks[175];
            const leftCheek = landmarks[234];
            const rightCheek = landmarks[454];

            if (!noseTip || !chinBottom || !leftCheek || !rightCheek) {
                return { pitch: 0, yaw: 0, roll: 0 };
            }

            // Calculate yaw (left-right rotation)
            const leftDistance = this.distance(noseTip, leftCheek);
            const rightDistance = this.distance(noseTip, rightCheek);
            const yaw = Math.atan2(rightDistance - leftDistance, (leftDistance + rightDistance) / 2);

            // Calculate pitch (up-down rotation)
            const verticalDistance = this.distance(noseTip, chinBottom);
            const pitch = Math.atan2(noseTip.y - chinBottom.y, verticalDistance);

            // Calculate roll (tilt rotation)
            const eyeVector = {
                x: rightCheek.x - leftCheek.x,
                y: rightCheek.y - leftCheek.y
            };
            const roll = Math.atan2(eyeVector.y, eyeVector.x);

            return { pitch, yaw, roll };

        } catch (error) {
            console.error('Error calculating face orientation:', error);
            return { pitch: 0, yaw: 0, roll: 0 };
        }
    }

    /**
     * Detect facial expressions
     */
    static detectExpressions(landmarks) {
        try {
            const expressions = {
                smile: this.detectSmile(landmarks),
                eyesClosed: this.detectEyesClosed(landmarks),
                mouthOpen: this.detectMouthOpen(landmarks),
                eyebrowsRaised: this.detectEyebrowsRaised(landmarks)
            };

            return expressions;

        } catch (error) {
            console.error('Error detecting expressions:', error);
            return {
                smile: 0,
                eyesClosed: false,
                mouthOpen: 0,
                eyebrowsRaised: false
            };
        }
    }

    /**
     * Detect smile intensity (0-1)
     */
    static detectSmile(landmarks) {
        const leftMouth = landmarks[61];
        const rightMouth = landmarks[291];
        const upperLip = landmarks[13];
        const lowerLip = landmarks[14];

        if (!leftMouth || !rightMouth || !upperLip || !lowerLip) return 0;

        const mouthWidth = this.distance(leftMouth, rightMouth);
        const mouthHeight = this.distance(upperLip, lowerLip);
        const ratio = mouthWidth / mouthHeight;

        // Normalize and clamp smile intensity
        return Math.max(0, Math.min(1, (ratio - 2.5) / 2));
    }

    /**
     * Detect if eyes are closed
     */
    static detectEyesClosed(landmarks) {
        const leftEyeTop = landmarks[159];
        const leftEyeBottom = landmarks[145];
        const rightEyeTop = landmarks[386];
        const rightEyeBottom = landmarks[374];

        if (!leftEyeTop || !leftEyeBottom || !rightEyeTop || !rightEyeBottom) return false;

        const leftEyeHeight = this.distance(leftEyeTop, leftEyeBottom);
        const rightEyeHeight = this.distance(rightEyeTop, rightEyeBottom);

        const threshold = 0.01; // Adjust based on testing
        return leftEyeHeight < threshold && rightEyeHeight < threshold;
    }

    /**
     * Detect mouth open amount (0-1)
     */
    static detectMouthOpen(landmarks) {
        const upperLip = landmarks[13];
        const lowerLip = landmarks[14];
        const leftMouth = landmarks[61];
        const rightMouth = landmarks[291];

        if (!upperLip || !lowerLip || !leftMouth || !rightMouth) return 0;

        const mouthHeight = this.distance(upperLip, lowerLip);
        const mouthWidth = this.distance(leftMouth, rightMouth);
        const ratio = mouthHeight / mouthWidth;

        // Normalize mouth open amount
        return Math.max(0, Math.min(1, ratio * 3));
    }

    /**
     * Detect if eyebrows are raised
     */
    static detectEyebrowsRaised(landmarks) {
        const leftBrow = landmarks[70];
        const rightBrow = landmarks[296];
        const leftEye = landmarks[159];
        const rightEye = landmarks[386];

        if (!leftBrow || !rightBrow || !leftEye || !rightEye) return false;

        const leftDistance = this.distance(leftBrow, leftEye);
        const rightDistance = this.distance(rightBrow, rightEye);
        const averageDistance = (leftDistance + rightDistance) / 2;

        const threshold = 0.04; // Adjust based on testing
        return averageDistance > threshold;
    }

    /**
     * Draw landmark points for debugging
     */
    static drawLandmarks(ctx, landmarks, canvasWidth, canvasHeight, options = {}) {
        const {
            color = '#00FF00',
            size = 1,
            showIndices = false,
            indices = null
        } = options;

        ctx.fillStyle = color;

        const landmarksToDraw = indices ?
            indices.map(i => landmarks[i]).filter(Boolean) :
            landmarks;

        landmarksToDraw.forEach((landmark, index) => {
            const x = landmark.x * canvasWidth;
            const y = landmark.y * canvasHeight;

            ctx.beginPath();
            ctx.arc(x, y, size, 0, 2 * Math.PI);
            ctx.fill();

            if (showIndices) {
                ctx.fillText(index.toString(), x + 3, y + 3);
            }
        });
    }

    /**
     * Draw connections between landmarks
     */
    static drawConnections(ctx, landmarks, connections, canvasWidth, canvasHeight, options = {}) {
        const {
            color = '#00FF00',
            lineWidth = 1,
            alpha = 1
        } = options;

        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.globalAlpha = alpha;

        for (const [start, end] of connections) {
            const startLandmark = landmarks[start];
            const endLandmark = landmarks[end];

            if (!startLandmark || !endLandmark) continue;

            ctx.beginPath();
            ctx.moveTo(startLandmark.x * canvasWidth, startLandmark.y * canvasHeight);
            ctx.lineTo(endLandmark.x * canvasWidth, endLandmark.y * canvasHeight);
            ctx.stroke();
        }

        ctx.globalAlpha = 1;
    }
}

// Make available globally
window.FaceMeshHelper = FaceMeshHelper;