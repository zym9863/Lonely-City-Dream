/**
 * UI控制器
 * 负责管理用户界面交互和控制面板
 */

export class UIController {

  private controlsVisible = true
  private settingsPanel: HTMLElement | null = null

  constructor() {}

  /**
   * 初始化UI控制器
   */
  init(): void {
    this.createSettingsPanel()
    this.setupControlEvents()

    console.log('UI控制器初始化完成')
  }

  /**
   * 创建设置面板
   */
  private createSettingsPanel(): void {
    const settingsHTML = `
      <div id="settings-panel" class="settings-panel" style="display: none;">
        <div class="settings-content">
          <h3>设置</h3>
          
          <div class="setting-group">
            <label>主音量</label>
            <input type="range" id="master-volume" min="0" max="100" value="70">
            <span id="master-volume-value">70%</span>
          </div>
          
          <div class="setting-group">
            <label>音效音量</label>
            <input type="range" id="effects-volume" min="0" max="100" value="80">
            <span id="effects-volume-value">80%</span>
          </div>
          
          <div class="setting-group">
            <label>移动速度</label>
            <input type="range" id="move-speed" min="1" max="20" value="10">
            <span id="move-speed-value">10</span>
          </div>
          
          <div class="setting-group">
            <label>视角敏感度</label>
            <input type="range" id="mouse-sensitivity" min="1" max="10" value="5">
            <span id="mouse-sensitivity-value">5</span>
          </div>
          
          <div class="setting-group">
            <label>
              <input type="checkbox" id="show-triggers"> 显示触发区域
            </label>
          </div>
          
          <div class="setting-group">
            <label>
              <input type="checkbox" id="auto-rotate" checked> 自动旋转
            </label>
          </div>
          
          <div class="setting-buttons">
            <button id="reset-settings">重置设置</button>
            <button id="close-settings">关闭</button>
          </div>
        </div>
      </div>
    `

    document.body.insertAdjacentHTML('beforeend', settingsHTML)
    this.settingsPanel = document.getElementById('settings-panel')
  }

  /**
   * 设置控制事件
   */
  private setupControlEvents(): void {
    // 音频控制按钮
    const toggleAudioBtn = document.getElementById('toggle-audio')
    if (toggleAudioBtn) {
      toggleAudioBtn.addEventListener('click', this.handleAudioToggle.bind(this))
    }

    // 重置场景按钮
    const resetSceneBtn = document.getElementById('reset-scene')
    if (resetSceneBtn) {
      resetSceneBtn.addEventListener('click', this.handleSceneReset.bind(this))
    }

    // 帮助按钮
    const toggleHelpBtn = document.getElementById('toggle-help')
    if (toggleHelpBtn) {
      toggleHelpBtn.addEventListener('click', this.handleHelpToggle.bind(this))
    }

    // 设置按钮（如果存在）
    const settingsBtn = document.getElementById('settings-btn')
    if (settingsBtn) {
      settingsBtn.addEventListener('click', this.toggleSettings.bind(this))
    }

    // 性能监控按钮
    const performanceBtn = document.getElementById('performance-btn')
    if (performanceBtn) {
      performanceBtn.addEventListener('click', this.handlePerformanceToggle.bind(this))
    }

    // 设置面板事件
    this.setupSettingsEvents()

    // 键盘快捷键
    document.addEventListener('keydown', this.handleKeyboardShortcuts.bind(this))
  }

  /**
   * 设置面板事件
   */
  private setupSettingsEvents(): void {
    // 音量滑块
    const masterVolumeSlider = document.getElementById('master-volume') as HTMLInputElement
    const masterVolumeValue = document.getElementById('master-volume-value')
    if (masterVolumeSlider && masterVolumeValue) {
      masterVolumeSlider.addEventListener('input', (e) => {
        const value = (e.target as HTMLInputElement).value
        masterVolumeValue.textContent = `${value}%`
        this.emit('masterVolumeChange', parseInt(value) / 100)
      })
    }

    const effectsVolumeSlider = document.getElementById('effects-volume') as HTMLInputElement
    const effectsVolumeValue = document.getElementById('effects-volume-value')
    if (effectsVolumeSlider && effectsVolumeValue) {
      effectsVolumeSlider.addEventListener('input', (e) => {
        const value = (e.target as HTMLInputElement).value
        effectsVolumeValue.textContent = `${value}%`
        this.emit('effectsVolumeChange', parseInt(value) / 100)
      })
    }

    // 移动速度滑块
    const moveSpeedSlider = document.getElementById('move-speed') as HTMLInputElement
    const moveSpeedValue = document.getElementById('move-speed-value')
    if (moveSpeedSlider && moveSpeedValue) {
      moveSpeedSlider.addEventListener('input', (e) => {
        const value = (e.target as HTMLInputElement).value
        moveSpeedValue.textContent = value
        this.emit('moveSpeedChange', parseInt(value))
      })
    }

    // 鼠标敏感度滑块
    const mouseSensitivitySlider = document.getElementById('mouse-sensitivity') as HTMLInputElement
    const mouseSensitivityValue = document.getElementById('mouse-sensitivity-value')
    if (mouseSensitivitySlider && mouseSensitivityValue) {
      mouseSensitivitySlider.addEventListener('input', (e) => {
        const value = (e.target as HTMLInputElement).value
        mouseSensitivityValue.textContent = value
        this.emit('mouseSensitivityChange', parseInt(value) / 5)
      })
    }

    // 显示触发区域复选框
    const showTriggersCheckbox = document.getElementById('show-triggers') as HTMLInputElement
    if (showTriggersCheckbox) {
      showTriggersCheckbox.addEventListener('change', (e) => {
        this.emit('showTriggersChange', (e.target as HTMLInputElement).checked)
      })
    }

    // 自动旋转复选框
    const autoRotateCheckbox = document.getElementById('auto-rotate') as HTMLInputElement
    if (autoRotateCheckbox) {
      autoRotateCheckbox.addEventListener('change', (e) => {
        this.emit('autoRotateChange', (e.target as HTMLInputElement).checked)
      })
    }

    // 重置设置按钮
    const resetSettingsBtn = document.getElementById('reset-settings')
    if (resetSettingsBtn) {
      resetSettingsBtn.addEventListener('click', this.resetSettings.bind(this))
    }

    // 关闭设置按钮
    const closeSettingsBtn = document.getElementById('close-settings')
    if (closeSettingsBtn) {
      closeSettingsBtn.addEventListener('click', this.toggleSettings.bind(this))
    }
  }

  /**
   * 处理音频切换
   */
  private handleAudioToggle(): void {
    this.emit('audioToggle')
  }

  /**
   * 处理场景重置
   */
  private handleSceneReset(): void {
    this.emit('sceneReset')
  }

  /**
   * 处理帮助切换
   */
  private handleHelpToggle(): void {
    this.emit('helpToggle')
  }

  /**
   * 处理性能监控切换
   */
  private handlePerformanceToggle(): void {
    this.emit('performanceToggle')
  }

  /**
   * 切换设置面板
   */
  private toggleSettings(): void {
    if (!this.settingsPanel) return

    const isVisible = this.settingsPanel.style.display !== 'none'
    this.settingsPanel.style.display = isVisible ? 'none' : 'block'
  }

  /**
   * 重置设置
   */
  private resetSettings(): void {
    // 重置所有滑块到默认值
    const masterVolumeSlider = document.getElementById('master-volume') as HTMLInputElement
    const effectsVolumeSlider = document.getElementById('effects-volume') as HTMLInputElement
    const moveSpeedSlider = document.getElementById('move-speed') as HTMLInputElement
    const mouseSensitivitySlider = document.getElementById('mouse-sensitivity') as HTMLInputElement

    if (masterVolumeSlider) {
      masterVolumeSlider.value = '70'
      masterVolumeSlider.dispatchEvent(new Event('input'))
    }

    if (effectsVolumeSlider) {
      effectsVolumeSlider.value = '80'
      effectsVolumeSlider.dispatchEvent(new Event('input'))
    }

    if (moveSpeedSlider) {
      moveSpeedSlider.value = '10'
      moveSpeedSlider.dispatchEvent(new Event('input'))
    }

    if (mouseSensitivitySlider) {
      mouseSensitivitySlider.value = '5'
      mouseSensitivitySlider.dispatchEvent(new Event('input'))
    }

    // 重置复选框
    const showTriggersCheckbox = document.getElementById('show-triggers') as HTMLInputElement
    const autoRotateCheckbox = document.getElementById('auto-rotate') as HTMLInputElement

    if (showTriggersCheckbox) {
      showTriggersCheckbox.checked = false
      showTriggersCheckbox.dispatchEvent(new Event('change'))
    }

    if (autoRotateCheckbox) {
      autoRotateCheckbox.checked = true
      autoRotateCheckbox.dispatchEvent(new Event('change'))
    }
  }

  /**
   * 处理键盘快捷键
   */
  private handleKeyboardShortcuts(event: KeyboardEvent): void {
    // 防止在输入框中触发快捷键
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return
    }

    switch (event.code) {
      case 'KeyH':
        this.handleHelpToggle()
        break
      case 'KeyM':
        this.handleAudioToggle()
        break
      case 'KeyP':
        this.toggleSettings()
        break
      case 'Escape':
        if (this.settingsPanel && this.settingsPanel.style.display !== 'none') {
          this.toggleSettings()
        }
        break
    }
  }

  /**
   * 切换控制面板可见性
   */
  toggleControlsVisibility(): void {
    const controlsPanel = document.getElementById('controls-panel')
    if (controlsPanel) {
      this.controlsVisible = !this.controlsVisible
      controlsPanel.style.display = this.controlsVisible ? 'flex' : 'none'
    }
  }

  /**
   * 显示通知消息
   */
  showNotification(message: string, duration: number = 3000): void {
    const notification = document.createElement('div')
    notification.className = 'notification'
    notification.textContent = message
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 10px 20px;
      border-radius: 5px;
      z-index: 1000;
      opacity: 0;
      transition: opacity 0.3s ease;
    `

    document.body.appendChild(notification)

    // 显示动画
    setTimeout(() => {
      notification.style.opacity = '1'
    }, 10)

    // 自动隐藏
    setTimeout(() => {
      notification.style.opacity = '0'
      setTimeout(() => {
        document.body.removeChild(notification)
      }, 300)
    }, duration)
  }

  /**
   * 简单的事件发射器
   */
  private eventListeners: Map<string, Function[]> = new Map()

  private emit(event: string, data?: any): void {
    const listeners = this.eventListeners.get(event)
    if (listeners) {
      listeners.forEach(listener => listener(data))
    }
  }

  on(event: string, listener: Function): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, [])
    }
    this.eventListeners.get(event)!.push(listener)
  }

  /**
   * 销毁UI控制器
   */
  dispose(): void {
    if (this.settingsPanel) {
      document.body.removeChild(this.settingsPanel)
    }
    
    document.removeEventListener('keydown', this.handleKeyboardShortcuts.bind(this))
    this.eventListeners.clear()

  }
}
