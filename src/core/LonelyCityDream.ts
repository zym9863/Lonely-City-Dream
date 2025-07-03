/**
 * 孤城梦 - 主应用类
 * 负责初始化和管理整个三维场景应用
 */

import * as THREE from 'three'
import { SceneManager } from './SceneManager'
import { CameraController } from './CameraController'
import { TriggerSystem } from './TriggerSystem'
import { LyricsDisplay } from '../ui/LyricsDisplay'
import { UIController } from '../ui/UIController'
import { AudioManager } from '../audio/AudioManager'
import { ParticleSystem } from '../effects/ParticleSystem'
import { PerformanceMonitor } from '../utils/PerformanceMonitor'

export class LonelyCityDream {
  private renderer: THREE.WebGLRenderer
  private sceneManager: SceneManager
  private cameraController: CameraController
  private triggerSystem: TriggerSystem
  private lyricsDisplay: LyricsDisplay
  private uiController: UIController
  private audioManager: AudioManager
  private particleSystem: ParticleSystem
  private performanceMonitor: PerformanceMonitor
  

  private isRunning = false
  
  constructor() {
    // 初始化渲染器
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true 
    })
    
    // 初始化各个系统
    this.sceneManager = new SceneManager()
    this.cameraController = new CameraController()
    this.triggerSystem = new TriggerSystem()
    this.lyricsDisplay = new LyricsDisplay()
    this.uiController = new UIController()
    this.audioManager = new AudioManager()
    this.particleSystem = new ParticleSystem()
    this.performanceMonitor = new PerformanceMonitor()
  }

  /**
   * 初始化应用
   */
  async init(): Promise<void> {
    try {
      console.log('正在初始化孤城梦...')

      // 设置渲染器
      console.log('设置渲染器...')
      this.setupRenderer()

      // 初始化场景
      console.log('初始化场景...')
      await this.sceneManager.init()

      // 初始化相机控制器
      console.log('初始化相机控制器...')
      this.cameraController.init(this.sceneManager.getCamera())

      // 初始化触发系统
      console.log('初始化触发系统...')
      this.triggerSystem.init(this.sceneManager.getScene())

      // 初始化UI
      console.log('初始化UI...')
      this.lyricsDisplay.init()
      this.uiController.init()

      // 初始化音频系统
      console.log('初始化音频系统...')
      await this.audioManager.init()

      // 初始化粒子系统
      console.log('初始化粒子系统...')
      this.particleSystem.init(this.sceneManager.getScene())

      // 初始化性能监控
      console.log('初始化性能监控...')
      this.performanceMonitor.init()

      // 设置事件监听
      console.log('设置事件监听...')
      this.setupEventListeners()

      // 隐藏加载屏幕，显示游戏容器
      console.log('显示游戏界面...')
      this.hideLoadingScreen()

      // 开始渲染循环
      console.log('开始渲染循环...')
      this.start()


      console.log('🎉 孤城梦初始化完成！')
      console.log('使用 WASD 键移动，鼠标拖拽旋转视角')

    } catch (error) {
      console.error('❌ 初始化失败:', error)
      this.showError(`初始化失败: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  /**
   * 设置渲染器
   */
  private setupRenderer(): void {
    const canvas = document.getElementById('three-canvas') as HTMLCanvasElement
    if (!canvas) {
      throw new Error('找不到canvas元素')
    }

    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.2
    
    canvas.parentNode?.replaceChild(this.renderer.domElement, canvas)
    this.renderer.domElement.id = 'three-canvas'
  }

  /**
   * 设置事件监听器
   */
  private setupEventListeners(): void {
    // 窗口大小调整
    window.addEventListener('resize', this.onWindowResize.bind(this))
    
    // 键盘控制
    window.addEventListener('keydown', this.onKeyDown.bind(this))
    
    // UI控制按钮
    const toggleAudioBtn = document.getElementById('toggle-audio')
    const resetSceneBtn = document.getElementById('reset-scene')
    const toggleHelpBtn = document.getElementById('toggle-help')
    
    toggleAudioBtn?.addEventListener('click', () => this.audioManager.toggleMute())
    resetSceneBtn?.addEventListener('click', () => this.resetScene())
    toggleHelpBtn?.addEventListener('click', () => this.toggleHelp())
    
    // 触发系统事件
    this.triggerSystem.on('trigger', (data: any) => {
      this.onTriggerActivated(data)
    })

    // UI控制器事件
    this.uiController.on('audioToggle', () => this.audioManager.toggleMute())
    this.uiController.on('sceneReset', () => this.resetScene())
    this.uiController.on('helpToggle', () => this.toggleHelp())
    this.uiController.on('performanceToggle', () => this.performanceMonitor.togglePanel())
    this.uiController.on('masterVolumeChange', (volume: number) => this.audioManager.setMasterVolume(volume))
    this.uiController.on('effectsVolumeChange', (volume: number) => this.audioManager.setEffectsVolume(volume))
    this.uiController.on('moveSpeedChange', (speed: number) => this.cameraController.setMoveSpeed(speed))
    this.uiController.on('showTriggersChange', (_show: boolean) => this.triggerSystem.toggleDebugMode())
    this.uiController.on('mouseSensitivityChange', (sensitivity: number) => {
      // 这里可以设置鼠标敏感度
      console.log('鼠标敏感度:', sensitivity)
    })

    // 性能监控事件
    this.performanceMonitor.on('toggleWireframe', () => {
      this.sceneManager.getScene().traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.material.wireframe = !object.material.wireframe
        }
      })
    })

    this.performanceMonitor.on('reduceQuality', () => {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio * 0.5, 1))
      console.log('降低渲染质量')
    })

    this.performanceMonitor.on('emergencyOptimization', () => {
      this.renderer.setPixelRatio(0.5)
      this.particleSystem.reset()
      console.log('紧急性能优化')
    })
  }

  /**
   * 窗口大小调整处理
   */
  private onWindowResize(): void {
    const camera = this.sceneManager.getCamera()
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
    }
    
    this.renderer.setSize(window.innerWidth, window.innerHeight)
  }

  /**
   * 键盘事件处理
   */
  private onKeyDown(event: KeyboardEvent): void {
    this.cameraController.handleKeyDown(event)
  }

  /**
   * 触发点激活处理
   */
  private onTriggerActivated(data: any): void {
    // 显示歌词
    this.lyricsDisplay.showLyrics(data.lyrics)
    
    // 播放音效
    this.audioManager.playSound(data.sound)
    
    // 触发环境效果
    this.particleSystem.triggerEffect(data.effect)
  }

  /**
   * 开始渲染循环
   */
  private start(): void {
    if (this.isRunning) return
    
    this.isRunning = true
    this.animate()
  }

  /**
   * 停止渲染循环
   */
  private stop(): void {
    this.isRunning = false
  }

  /**
   * 动画循环
   */
  private animate(): void {
    if (!this.isRunning) return

    requestAnimationFrame(() => this.animate())

    // 开始性能监控
    this.performanceMonitor.begin()

    // 更新各个系统
    this.cameraController.update()
    this.triggerSystem.update(this.cameraController.getPosition())
    this.particleSystem.update()

    // 渲染场景
    this.renderer.render(
      this.sceneManager.getScene(),
      this.sceneManager.getCamera()
    )

    // 更新性能统计
    this.performanceMonitor.updateRenderStats(this.renderer)
    this.performanceMonitor.end()

    // 自动性能优化
    if (this.frameCount % 60 === 0) { // 每60帧检查一次
      this.performanceMonitor.autoOptimize()
    }

    this.frameCount++
  }

  private frameCount = 0

  /**
   * 重置场景
   */
  private resetScene(): void {
    this.cameraController.reset()
    this.lyricsDisplay.hide()
    this.particleSystem.reset()
  }

  /**
   * 切换帮助信息
   */
  private toggleHelp(): void {
    const helpText = `
🏛️ 孤城梦 - 操作指南

🎮 移动控制:
• WASD 或 方向键: 移动
• 鼠标拖拽: 旋转视角
• 鼠标滚轮: 缩放
• Q/E: 上升/下降
• R: 重置位置

🎵 交互说明:
• 靠近发光区域触发歌词和音效
• 不同区域有不同的诗词内容
• 环境会根据歌词动态变化

🎛️ 控制按钮:
• 🔊: 音频开关
• 🔄: 重置场景
• ❓: 显示帮助

探索这座孤城，感受古诗词的意境...
    `

    this.lyricsDisplay.showLyrics(helpText, 10000)
    console.log('显示帮助信息')
  }

  /**
   * 隐藏加载屏幕
   */
  private hideLoadingScreen(): void {
    const loadingScreen = document.getElementById('loading-screen')
    const gameContainer = document.getElementById('game-container')
    
    if (loadingScreen && gameContainer) {
      loadingScreen.style.display = 'none'
      gameContainer.style.display = 'block'
    }
  }

  /**
   * 显示错误信息
   */
  private showError(message: string): void {
    const loadingScreen = document.getElementById('loading-screen')
    if (loadingScreen) {
      loadingScreen.innerHTML = `
        <div class="loading-content">
          <h1>孤城梦</h1>
          <p style="color: #ff6b6b;">${message}</p>
        </div>
      `
    }
  }

  /**
   * 销毁应用
   */
  destroy(): void {
    this.stop()
    
    // 清理资源
    this.sceneManager.dispose()
    this.audioManager.dispose()
    this.particleSystem.dispose()
    this.uiController.dispose()
    this.lyricsDisplay.dispose()
    this.performanceMonitor.dispose()
    
    // 移除事件监听器
    window.removeEventListener('resize', this.onWindowResize.bind(this))
    window.removeEventListener('keydown', this.onKeyDown.bind(this))
    

  }
}
