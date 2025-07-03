[English](./README_EN.md) | [中文](./README.md)

# Lonely City Dream (孤城梦)

An interactive 3D narrative experience based on Three.js, blending the artistic conception of ancient Chinese poetry with modern 3D technology for an immersive cultural and artistic journey.

## 🎯 Project Features

### 🏛️ Interactive 3D Scene Narrative
- Exquisite 3D scene centered on the "Lonely City"
- Users can freely explore as a "Friend" or "Wanderer"
- Multiple trigger points, automatically activating poetry fragments when approached
- Immersive spatial storytelling experience

### 🌟 Dynamic Environment & Atmosphere Rendering
- Environment effects dynamically change according to the mood of the lyrics
- Particle effects such as falling leaves, drifting snow, sunset in the west wind, etc.
- Real-time lighting changes to create different time-of-day atmospheres
- Weather system supports sunny, cloudy, rain, snow, and sandstorm

## 🎮 Controls Guide

### Basic Controls
- **WASD** or **Arrow Keys**: Move
- **Mouse Drag**: Rotate view
- **Mouse Wheel**: Zoom view
- **Q/E**: Ascend/Descend
- **R**: Reset camera position

### Shortcuts
- **H**: Show/Hide help info
- **M**: Toggle audio
- **P**: Open settings panel
- **ESC**: Close current panel

### Control Panel
- **🔊**: Toggle audio
- **🔄**: Reset scene
- **⚙️**: Settings panel
- **📊**: Performance monitor
- **❓**: Help info

## 🎵 Trigger Points

There are several trigger areas in the scene, each with unique poetry content and environmental effects:

1. **Entrance Area** - "The old friend leaves the Yellow Crane Tower westward, in the misty March heading to Yangzhou."
2. **Central Square** - "A lonely sail, a distant shadow, vanishes into the blue sky; only the Yangtze River flows to the horizon."
3. **Ancient Pagoda** - "The people of old have ridden the yellow crane away, only the Yellow Crane Tower remains here."
4. **Ancient Bridge** - "The yellow crane has gone and will not return, white clouds drift for a thousand years."
5. **City Wall** - "The clear river reflects the trees of Hanyang, fragrant grass grows lush on Parrot Islet."
6. **Garden** - "At dusk, where is my homeland? The river mist makes one melancholy."

## 🛠️ Technical Architecture

### Core Tech Stack
- **Three.js**: 3D rendering engine
- **TypeScript**: Type-safe JavaScript
- **Vite**: Modern build tool
- **pnpm**: Efficient package manager

### System Architecture
```
src/
├── core/                 # Core systems
│   ├── LonelyCityDream.ts    # Main application class
│   ├── SceneManager.ts       # Scene manager
│   ├── CameraController.ts   # Camera controller
│   └── TriggerSystem.ts      # Trigger system
├── world/                # World building
│   ├── CityBuilder.ts        # City builder
│   ├── LightingSystem.ts     # Lighting system
│   └── SkyboxManager.ts      # Skybox manager
├── ui/                   # User interface
│   ├── LyricsDisplay.ts      # Lyrics display system
│   └── UIController.ts       # UI controller
├── audio/                # Audio system
│   └── AudioManager.ts       # Audio manager
├── effects/              # Effects system
│   └── ParticleSystem.ts     # Particle system
└── utils/                # Utilities
    └── PerformanceMonitor.ts # Performance monitor
```

## 🚀 Quick Start

### Requirements
- Node.js 16+
- pnpm 8+

### Install dependencies
```bash
pnpm install
```

### Start development server
```bash
pnpm run dev
```

### Build for production
```bash
pnpm run build
```

### Preview production build
```bash
pnpm run preview
```

## 🎨 Features

### 🎭 Immersive Experience
- Meticulously modeled ancient city architecture
- Dynamic lighting effects
- Environmental sound effects
- Visualization of poetic imagery

### 🎛️ Rich Settings
- Volume control
- Movement speed adjustment
- View sensitivity settings
- Trigger area display toggle
- Performance monitor panel

### 📊 Performance Optimization
- Real-time FPS monitoring
- Memory usage tracking
- Automatic performance optimization
- LOD system support
- Dynamic rendering quality adjustment

## 🌐 Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📝 Development Notes

### Add New Trigger Points
1. Add new trigger point data in the `setupTriggerPoints` method of `TriggerSystem.ts`
2. Add corresponding particle effects in `ParticleSystem.ts`
3. Add corresponding sound effects in `AudioManager.ts`

### Customize Environmental Effects
1. Create new particle effect methods in `ParticleSystem.ts`
2. Add corresponding lighting changes in `LightingSystem.ts`
3. Set skybox effects in `SkyboxManager.ts`

## 🤝 Contribution Guide

Issues and Pull Requests are welcome to improve the project!

## 📄 License

MIT License

## 🙏 Acknowledgements

Thanks to all developers and artists who contribute to the inheritance of Chinese traditional culture.

---

**Explore this lonely city and feel the eternal charm of ancient poetry...**
