/**
 * 音频管理系统
 * 负责管理背景音乐、音效和音频控制
 */

export class AudioManager {
  private audioContext: AudioContext | null = null
  private backgroundMusic: HTMLAudioElement | null = null
  private soundEffects: Map<string, HTMLAudioElement> = new Map()
  private masterVolume = 1.0
  private musicVolume = 0.7
  private effectsVolume = 0.8
  private isMuted = false
  private isInitialized = false

  constructor() {}

  /**
   * 初始化音频系统
   */
  async init(): Promise<void> {
    try {
      // 创建音频上下文
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      
      // 预加载音效
      await this.preloadSounds()
      
      // 初始化背景音乐
      this.initBackgroundMusic()
      
      this.isInitialized = true
      console.log('音频系统初始化完成')
      
    } catch (error) {
      console.error('音频系统初始化失败:', error)
    }
  }

  /**
   * 预加载音效
   */
  private async preloadSounds(): Promise<void> {
    const soundFiles = {
      wind: this.createWindSound(),
      water: this.createWaterSound(),
      bell: this.createBellSound(),
      echo: this.createEchoSound(),
      wind_strong: this.createStrongWindSound(),
      birds: this.createBirdsSound()
    }

    // 由于我们使用程序生成的音效，这里直接设置
    for (const [name, audio] of Object.entries(soundFiles)) {
      this.soundEffects.set(name, audio)
    }
  }

  /**
   * 创建风声音效
   */
  private createWindSound(): HTMLAudioElement {
    const audio = new Audio()
    // 这里应该加载实际的音频文件，现在用程序生成的音效代替
    audio.volume = this.effectsVolume
    audio.loop = false
    return audio
  }

  /**
   * 创建水声音效
   */
  private createWaterSound(): HTMLAudioElement {
    const audio = new Audio()
    audio.volume = this.effectsVolume
    audio.loop = false
    return audio
  }

  /**
   * 创建钟声音效
   */
  private createBellSound(): HTMLAudioElement {
    const audio = new Audio()
    audio.volume = this.effectsVolume
    audio.loop = false
    return audio
  }

  /**
   * 创建回声音效
   */
  private createEchoSound(): HTMLAudioElement {
    const audio = new Audio()
    audio.volume = this.effectsVolume
    audio.loop = false
    return audio
  }

  /**
   * 创建强风音效
   */
  private createStrongWindSound(): HTMLAudioElement {
    const audio = new Audio()
    audio.volume = this.effectsVolume
    audio.loop = false
    return audio
  }

  /**
   * 创建鸟声音效
   */
  private createBirdsSound(): HTMLAudioElement {
    const audio = new Audio()
    audio.volume = this.effectsVolume
    audio.loop = false
    return audio
  }

  /**
   * 初始化背景音乐
   */
  private initBackgroundMusic(): void {
    // 这里应该加载实际的背景音乐文件
    // 现在创建一个静音的音频元素作为占位符
    this.backgroundMusic = new Audio()
    this.backgroundMusic.loop = true
    this.backgroundMusic.volume = this.musicVolume
    
    // 添加事件监听器
    this.backgroundMusic.addEventListener('ended', () => {
      if (this.backgroundMusic && !this.isMuted) {
        this.backgroundMusic.play()
      }
    })
  }

  /**
   * 播放背景音乐
   */
  playBackgroundMusic(): void {
    if (!this.backgroundMusic || this.isMuted) return

    this.backgroundMusic.play().catch(error => {
      console.warn('背景音乐播放失败:', error)
    })
  }

  /**
   * 停止背景音乐
   */
  stopBackgroundMusic(): void {
    if (this.backgroundMusic) {
      this.backgroundMusic.pause()
      this.backgroundMusic.currentTime = 0
    }
  }

  /**
   * 播放音效
   */
  playSound(soundName: string, volume: number = 1.0): void {
    if (!this.isInitialized || this.isMuted) return

    const sound = this.soundEffects.get(soundName)
    if (sound) {
      // 克隆音频以支持重叠播放
      const audioClone = sound.cloneNode() as HTMLAudioElement
      audioClone.volume = this.effectsVolume * volume * this.masterVolume
      
      audioClone.play().catch(error => {
        console.warn(`音效 ${soundName} 播放失败:`, error)
      })

      // 播放完成后清理
      audioClone.addEventListener('ended', () => {
        audioClone.remove()
      })
    } else {
      console.warn(`未找到音效: ${soundName}`)
    }
  }

  /**
   * 使用Web Audio API生成程序音效
   */
  private generateTone(frequency: number, duration: number, type: OscillatorType = 'sine'): void {
    if (!this.audioContext || this.isMuted) return

    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime)
    oscillator.type = type

    // 设置音量包络
    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime)
    gainNode.gain.linearRampToValueAtTime(this.effectsVolume * this.masterVolume, this.audioContext.currentTime + 0.1)
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration)

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + duration)
  }

  /**
   * 播放程序生成的音效
   */
  playGeneratedSound(type: 'bell' | 'wind' | 'water' | 'echo'): void {
    if (!this.audioContext || this.isMuted) return

    switch (type) {
      case 'bell':
        this.generateTone(800, 2.0, 'sine')
        setTimeout(() => this.generateTone(600, 1.5, 'sine'), 100)
        break
      case 'wind':
        this.generateNoise(1.0, 'lowpass', 200)
        break
      case 'water':
        this.generateNoise(0.8, 'highpass', 1000)
        break
      case 'echo':
        this.generateTone(400, 0.5, 'triangle')
        setTimeout(() => this.generateTone(300, 0.3, 'triangle'), 200)
        setTimeout(() => this.generateTone(200, 0.2, 'triangle'), 400)
        break
    }
  }

  /**
   * 生成噪音效果
   */
  private generateNoise(duration: number, filterType: BiquadFilterType, frequency: number): void {
    if (!this.audioContext) return

    const bufferSize = this.audioContext.sampleRate * duration
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate)
    const data = buffer.getChannelData(0)

    // 生成白噪音
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }

    const source = this.audioContext.createBufferSource()
    const filter = this.audioContext.createBiquadFilter()
    const gainNode = this.audioContext.createGain()

    source.buffer = buffer
    filter.type = filterType
    filter.frequency.setValueAtTime(frequency, this.audioContext.currentTime)

    source.connect(filter)
    filter.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    gainNode.gain.setValueAtTime(this.effectsVolume * this.masterVolume, this.audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration)

    source.start(this.audioContext.currentTime)
    source.stop(this.audioContext.currentTime + duration)
  }

  /**
   * 设置主音量
   */
  setMasterVolume(volume: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume))
    this.updateVolumes()
  }

  /**
   * 设置音乐音量
   */
  setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume))
    if (this.backgroundMusic) {
      this.backgroundMusic.volume = this.musicVolume * this.masterVolume
    }
  }

  /**
   * 设置音效音量
   */
  setEffectsVolume(volume: number): void {
    this.effectsVolume = Math.max(0, Math.min(1, volume))
  }

  /**
   * 更新所有音量
   */
  private updateVolumes(): void {
    if (this.backgroundMusic) {
      this.backgroundMusic.volume = this.musicVolume * this.masterVolume
    }
  }

  /**
   * 切换静音状态
   */
  toggleMute(): void {
    this.isMuted = !this.isMuted
    
    if (this.isMuted) {
      this.stopBackgroundMusic()
    } else {
      this.playBackgroundMusic()
    }
    
    console.log(`音频${this.isMuted ? '静音' : '开启'}`)
  }

  /**
   * 获取静音状态
   */
  isMutedState(): boolean {
    return this.isMuted
  }

  /**
   * 获取主音量
   */
  getMasterVolume(): number {
    return this.masterVolume
  }

  /**
   * 恢复音频上下文（用户交互后）
   */
  resumeAudioContext(): void {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume()
    }
  }

  /**
   * 销毁音频系统
   */
  dispose(): void {
    this.stopBackgroundMusic()
    
    this.soundEffects.forEach(audio => {
      audio.pause()
      audio.src = ''
    })
    this.soundEffects.clear()

    if (this.audioContext) {
      this.audioContext.close()
    }

    this.isInitialized = false
  }
}
