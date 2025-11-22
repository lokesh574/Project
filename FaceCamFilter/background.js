/**
 * FaceCam AR Filters - Background Service Worker
 * 
 * CRITICAL: This background script NEVER accesses camera
 * All camera access happens ONLY in popup.js
 */

// Installation handler
chrome.runtime.onInstalled.addListener((details) => {
    console.log('🚀 FaceCam AR Filters installed:', details.reason);
    
    if (details.reason === 'install') {
        // Set default settings on first install
        chrome.storage.sync.set({
            faceCamSettings: {
                dogEars: { intensity: 1.0 },
                animeEyes: { scale: 1.5 },
                beautyFilter: { smoothing: 0.7 }
            }
        });
        
        console.log('⚙️ Default settings configured');
    }
});

// Startup handler
chrome.runtime.onStartup.addListener(() => {
    console.log('🔄 FaceCam AR Filters started');
});

// Message handler for popup communication
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('📩 Background received message:', message.type);
    
    switch (message.type) {
        case 'getSettings':
            handleGetSettings(sendResponse);
            break;
        case 'saveSettings':
            handleSaveSettings(message.settings, sendResponse);
            break;
        case 'ping':
            sendResponse({ status: 'alive' });
            break;
        default:
            console.warn('⚠️ Unknown message type:', message.type);
            sendResponse({ error: 'Unknown message type' });
    }
    
    return true; // Keep message channel open for async response
});

/**
 * Get settings from storage
 */
async function handleGetSettings(sendResponse) {
    try {
        const result = await chrome.storage.sync.get('faceCamSettings');
        sendResponse({ 
            success: true, 
            settings: result.faceCamSettings || {} 
        });
    } catch (error) {
        console.error('❌ Failed to get settings:', error);
        sendResponse({ 
            success: false, 
            error: error.message 
        });
    }
}

/**
 * Save settings to storage
 */
async function handleSaveSettings(settings, sendResponse) {
    try {
        await chrome.storage.sync.set({ faceCamSettings: settings });
        sendResponse({ success: true });
        console.log('💾 Settings saved successfully');
    } catch (error) {
        console.error('❌ Failed to save settings:', error);
        sendResponse({ 
            success: false, 
            error: error.message 
        });
    }
}

// Error handler
chrome.runtime.onError?.addListener?.((error) => {
    console.error('💥 Runtime error:', error);
});

// Keep service worker alive
setInterval(() => {
    // Ping to keep alive - no camera access!
}, 20000);

console.log('✅ Background service worker initialized - Camera access disabled');