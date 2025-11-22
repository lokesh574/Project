/**
 * FaceCam AR Filters - Content Script
 * 
 * CRITICAL: This content script NEVER accesses camera
 * All camera access happens ONLY in popup.js
 */

// Only inject minimal utilities if needed
if (!window.faceCamContentInjected) {
    window.faceCamContentInjected = true;
    
    console.log('📄 FaceCam content script loaded - No camera access');
    
    // Listen for messages from popup (if needed)
    window.addEventListener('message', (event) => {
        // Handle cross-origin messages if needed
        if (event.data?.type === 'faceCamPing') {
            console.log('📡 Content script ping received');
        }
    });
    
    // Utility function to check if page supports extension features
    window.faceCamUtils = {
        isExtensionPage: () => {
            return window.location.protocol === 'chrome-extension:';
        },
        
        getPageInfo: () => {
            return {
                url: window.location.href,
                title: document.title,
                timestamp: Date.now()
            };
        }
    };
}