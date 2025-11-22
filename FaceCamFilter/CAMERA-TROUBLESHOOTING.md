# 📹 Camera Troubleshooting Guide

## Issue: "Camera constraint failed" / "Failed to access camera"

The camera access is failing due to Chrome extension security restrictions. Here's how to fix it:

## ✅ Quick Fix Steps:

### 1. **Reload the Extension**
   - Go to `chrome://extensions/`
   - Find "FaceCam AR Filters"
   - Click the reload button (🔄)

### 2. **Check Camera Permissions**
   - Go to `chrome://settings/content/camera`
   - Make sure camera is not blocked
   - Check if Chrome has access to your camera

### 3. **Grant Extension Camera Access**
   - Click on the extension icon
   - Look for any permission prompts
   - Allow camera access when prompted

### 4. **Alternative Testing Method**
   - Right-click on the extension popup
   - Select "Inspect" to open DevTools
   - Look at Console for detailed error messages
   - Check if there are specific error codes

## 🔧 Advanced Troubleshooting:

### Check if Camera Works in Browser:
1. Go to any video call site (like meet.google.com)
2. Try to start camera there
3. If that fails, it's a system-level camera issue

### Chrome Extension Context Issues:
- Camera access in Chrome extensions is more restricted
- Some cameras may not work due to driver compatibility
- Try with a different camera if available

### Permission Debugging:
1. Open extension popup
2. Press F12 to open DevTools
3. In Console, look for specific error messages:
   - `NotAllowedError`: Permission denied
   - `NotFoundError`: No camera detected
   - `NotReadableError`: Camera busy/hardware error
   - `OverconstrainedError`: Camera settings not supported

## 🚀 Expected Behavior After Fix:

- Extension loads without errors
- "Start Camera" button becomes clickable
- Camera status shows "Camera: Ready" or "Camera: Connected"
- Video feed appears in the preview area
- Filters can be applied to the video

## 📞 Still Having Issues?

If camera still doesn't work:
1. **Check Console Messages**: Press F12 in the extension popup and look for detailed error messages
2. **Try Different Browser**: Test if camera works in Edge or Firefox
3. **System Camera Test**: Use Windows Camera app to verify camera hardware works
4. **Update Drivers**: Make sure your camera drivers are up to date

## ⚡ Quick Test Command:

You can also test camera access directly in the browser:
```javascript
navigator.mediaDevices.getUserMedia({video: true})
  .then(stream => console.log('✅ Camera works!'))
  .catch(error => console.error('❌ Camera error:', error));
```

Paste this in any browser console (F12) to test basic camera access.