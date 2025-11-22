# FaceCam AR Filters - Chrome Extension

A professional Chrome Extension that captures webcam video, applies real-time AR face filters using MediaPipe FaceMesh, and outputs the processed video stream for use with OBS Studio, YouTube Live, or other broadcasting software.

## 🎯 Features

### Core Functionality
- **Real-time webcam capture** using getUserMedia API
- **MediaPipe FaceMesh integration** for accurate face landmark detection
- **Canvas-based video processing** with 30 FPS output
- **OBS Studio compatibility** via canvas.captureStream()
- **Live preview** with instant filter switching

### AR Filters
1. **Dog Ears & Nose Filter**
   - Cute dog ears positioned on forehead
   - Realistic dog nose overlay on face
   - Adjustable intensity (0-100%)

2. **Anime Big Eyes Filter**
   - Enlarged, stylized eyes with sparkle effects
   - Configurable eye scale (1x-2.5x)
   - Animated shine and highlight effects

3. **Beauty Smoothing Filter**
   - Advanced skin smoothing algorithm
   - Eye and lip enhancement
   - Subtle glow effects
   - Adjustable smoothing level (0-100%)

### Technical Features
- **Manifest V3 compatible** 
- **Production-ready error handling**
- **Persistent settings storage**
- **Real-time performance monitoring**
- **Cross-browser compatibility**

## 📋 Requirements

- **Chrome Browser** (version 88+ for Manifest V3)
- **Webcam** (built-in or external USB camera)
- **Internet connection** (for MediaPipe CDN resources)
- **OBS Studio** (optional, for broadcasting)

## 🚀 Installation

### Method 1: Developer Mode (Recommended)

1. **Download the extension**
   ```bash
   # Clone or download this repository
   git clone <repository-url>
   cd FaceCamFilter
   ```

2. **Open Chrome Extensions page**
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right)

3. **Load the extension**
   - Click "Load unpacked"
   - Select the `FaceCamFilter` folder
   - Extension should appear in your extensions list

4. **Pin the extension**
   - Click the extensions icon (puzzle piece) in Chrome toolbar
   - Pin "FaceCam AR Filters" for easy access

### Method 2: Chrome Web Store
*Coming soon - Extension will be submitted to Chrome Web Store*

## 🎮 Usage Guide

### Basic Usage

1. **Start the Extension**
   - Click the FaceCam AR Filters icon in Chrome toolbar
   - The popup window will open

2. **Initialize Camera**
   - Click "Start Camera" button
   - Allow camera permissions when prompted
   - Wait for face detection to activate

3. **Apply Filters**
   - Select desired filter from dropdown menu
   - Adjust filter settings using sliders
   - View real-time preview in the popup

4. **Stop Camera**
   - Click "Stop Camera" to end session
   - All resources will be cleaned up automatically

### Filter Settings

#### Dog Ears & Nose
- **Intensity**: Controls opacity of dog overlays (0-100%)

#### Anime Big Eyes
- **Eye Scale**: Size multiplier for eye enlargement (1x-2.5x)

#### Beauty Smoothing
- **Smoothing Level**: Intensity of skin smoothing effect (0-100%)

## 🎬 OBS Studio Integration

### Setup Instructions

1. **Enable OBS Output**
   - In the extension popup, toggle "Enable OBS Output"
   - The processed video stream will be made available

2. **Method 1: Window Capture**
   - In OBS, add "Window Capture" source
   - Select the Chrome window with the extension popup
   - Crop to show only the video preview area

3. **Method 2: Browser Source** 
   - Add "Browser Source" to OBS scene
   - Use URL: `chrome-extension://[extension-id]/popup.html`
   - Set Width: 640, Height: 480
   - Enable "Shutdown source when not visible" for performance

4. **Method 3: Virtual Camera (Advanced)**
   - Requires additional virtual camera software
   - Compatible with OBS Virtual Camera output
   - Use third-party tools to capture the canvas stream

### OBS Settings Recommendations

```
Video Settings:
- Base Resolution: 1920x1080 (or your preference)
- Output Resolution: 1920x1080
- FPS: 30 (to match extension output)

Encoding:
- Rate Control: CBR
- Bitrate: 2500-6000 Kbps (depending on platform)
- Keyframe Interval: 2 seconds
```

### Streaming Platforms

The extension works with all major streaming platforms when used through OBS:
- **YouTube Live**
- **Twitch**
- **Facebook Live**
- **Discord**
- **Zoom** (via OBS Virtual Camera)
- **Google Meet** (via OBS Virtual Camera)

## 🛠️ Technical Architecture

### File Structure
```
FaceCamFilter/
├── manifest.json          # Extension configuration
├── background.js          # Service worker
├── popup.html             # Main UI
├── popup.js              # Core application logic
├── content.js            # Web page integration
├── styles/
│   └── popup.css         # UI styling
├── scripts/              # Core scripts (empty, extensible)
├── filters/              # Filter implementations
│   ├── dogEarsFilter.js  # Dog ears & nose filter
│   ├── animeEyesFilter.js # Anime big eyes filter
│   └── beautyFilter.js   # Beauty smoothing filter
├── utils/                # Helper utilities
│   ├── faceMeshHelper.js # MediaPipe landmark processing
│   └── canvasUtils.js    # Canvas manipulation helpers
├── assets/               # Static assets and icons
└── README.md             # This documentation
```

### Key Technologies

- **MediaPipe FaceMesh**: Face landmark detection
- **Canvas API**: Real-time video processing
- **WebRTC getUserMedia**: Webcam access
- **Chrome Extension APIs**: Storage, runtime messaging
- **Canvas.captureStream()**: OBS-compatible video output

### Performance Optimizations

- **60ms frame processing budget** (for 30 FPS target)
- **Gaussian blur optimization** for beauty filter
- **Landmark smoothing** to reduce jitter
- **Efficient canvas operations** with minimal redraws
- **Memory management** with proper cleanup

## 🐛 Troubleshooting

### Common Issues

**Camera not starting**
- Check camera permissions in Chrome settings
- Ensure no other application is using the camera
- Try refreshing the browser or restarting Chrome

**No face detected**
- Ensure adequate lighting
- Position face clearly in camera view
- Check MediaPipe model loading (requires internet)

**Poor performance/lag**
- Close unnecessary browser tabs
- Update Chrome to latest version
- Check available system memory
- Reduce filter intensity settings

**OBS integration not working**
- Verify "Enable OBS Output" is toggled on
- Check OBS source configuration
- Ensure proper window/browser source setup
- Try different capture methods

### Error Messages

**"Camera permission denied"**
- Solution: Allow camera access in Chrome site permissions

**"Failed to load face detection model"**
- Solution: Check internet connection for MediaPipe CDN access

**"Failed to create OBS output stream"**
- Solution: Restart extension, check browser compatibility

### Debug Mode

Enable debug logging:
1. Open Chrome DevTools (F12)
2. Go to Console tab
3. Look for "FaceCam" messages
4. Report any errors with console output

## 📄 Browser Compatibility

| Browser | Version | Support | Notes |
|---------|---------|---------|-------|
| Chrome | 88+ | ✅ Full | Recommended |
| Edge | 88+ | ✅ Full | Chromium-based |
| Firefox | - | ❌ No | Different extension system |
| Safari | - | ❌ No | Different extension system |

## 🔒 Privacy & Security

### Data Handling
- **No data transmission**: All processing happens locally
- **No cloud storage**: Settings stored locally in Chrome
- **No analytics**: No usage tracking or data collection
- **Camera access**: Only when explicitly granted by user

### Permissions Explained
- **Camera access**: Required for webcam video capture
- **Storage**: For saving filter preferences
- **Active Tab**: For content script integration (minimal usage)

### Security Features
- **Content Security Policy**: Prevents malicious script injection
- **Manifest V3**: Latest security standards
- **Local processing**: No external server dependencies
- **Automatic cleanup**: Resources freed when camera stops

## 🚧 Known Limitations

- **Single face detection**: Only processes one face at a time
- **Chrome only**: Not compatible with Firefox/Safari extensions
- **Internet required**: MediaPipe models loaded from CDN
- **Performance dependent**: Requires modern hardware for smooth 30 FPS

## 🔮 Future Roadmap

### Planned Features
- [ ] Additional filter effects (hat, glasses, mustache)
- [ ] Custom filter upload capability
- [ ] Green screen/background replacement
- [ ] Recording functionality
- [ ] Performance optimization modes
- [ ] Firefox/Edge extension versions

### Technical Improvements
- [ ] WebAssembly integration for better performance
- [ ] Offline MediaPipe model caching
- [ ] Advanced face tracking algorithms
- [ ] Multi-face support
- [ ] GPU acceleration where available

## 👨‍💻 Development

### Building from Source
```bash
# Clone repository
git clone <repository-url>
cd FaceCamFilter

# No build process required - extension ready to load
# For development, simply load unpacked in Chrome
```

### Contributing Guidelines
1. Fork the repository
2. Create feature branch: `git checkout -b feature-name`
3. Follow existing code style and patterns
4. Test thoroughly with multiple cameras/lighting conditions
5. Submit pull request with detailed description

### Code Style
- **ES6+ JavaScript**: Modern syntax preferred
- **JSDoc comments**: Document all public methods
- **Error handling**: Comprehensive try-catch blocks
- **Console logging**: Meaningful debug information
- **Performance**: 60ms frame budget compliance

## 📞 Support

### Getting Help
- **GitHub Issues**: Report bugs and feature requests
- **Documentation**: Check this README for common solutions
- **Debug Console**: Use browser DevTools for error diagnosis

### Reporting Bugs
Please include:
- Chrome version
- Operating system
- Camera model/type
- Console error messages
- Steps to reproduce

## 📃 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **MediaPipe Team**: For excellent face detection models
- **Chrome Extension APIs**: For powerful browser integration capabilities
- **OBS Studio**: For streaming software compatibility
- **Open Source Community**: For inspiration and best practices

---

**Version**: 1.0.0  
**Last Updated**: November 2025  
**Minimum Chrome Version**: 88  
**Author**: FaceCam AR Filters Team