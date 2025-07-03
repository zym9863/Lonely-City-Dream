/**
 * 性能监控器
 * 负责监控和优化应用性能
 */

import * as THREE from 'three'

export class PerformanceMonitor {
  private stats: any = null
  private frameCount = 0
  private lastTime = 0
  private fps = 0
  private memoryUsage = 0
  private drawCalls = 0
  private triangles = 0
  
  private performancePanel: HTMLElement | null = null
  private isVisible = false

  constructor() {
    this.createPerformancePanel()
  }

  /**
   * 初始化性能监控
   */
  init(): void {
    // 尝试加载 stats.js
    try {
      // 如果有 stats.js 库，使用它
      if (typeof (window as any).Stats !== 'undefined') {
        this.stats = new (window as any).Stats()
        this.stats.showPanel(0) // 0: fps, 1: ms, 2: mb
        document.body.appendChild(this.stats.dom)
        this.stats.dom.style.position = 'absolute'
        this.stats.dom.style.top = '10px'
        this.stats.dom.style.left = '10px'
        this.stats.dom.style.zIndex = '1000'
      }
    } catch (error) {
      console.log('Stats.js 未加载，使用内置性能监控')
    }

    console.log('性能监控器初始化完成')
  }

  /**
   * 创建性能面板
   */
  private createPerformancePanel(): void {
    const panelHTML = `
      <div id="performance-panel" class="performance-panel" style="display: none;">
        <div class="performance-content">
          <h4>性能监控</h4>
          <div class="performance-stats">
            <div class="stat-item">
              <span class="stat-label">FPS:</span>
              <span id="fps-value" class="stat-value">60</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">内存:</span>
              <span id="memory-value" class="stat-value">0 MB</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">绘制调用:</span>
              <span id="drawcalls-value" class="stat-value">0</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">三角形:</span>
              <span id="triangles-value" class="stat-value">0</span>
            </div>
          </div>
          <div class="performance-controls">
            <button id="toggle-wireframe">线框模式</button>
            <button id="reduce-quality">降低质量</button>
            <button id="close-performance">关闭</button>
          </div>
        </div>
      </div>
    `

    document.body.insertAdjacentHTML('beforeend', panelHTML)
    this.performancePanel = document.getElementById('performance-panel')
    
    // 设置事件监听
    this.setupPanelEvents()
  }

  /**
   * 设置面板事件
   */
  private setupPanelEvents(): void {
    const closeBtn = document.getElementById('close-performance')
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.togglePanel())
    }

    const wireframeBtn = document.getElementById('toggle-wireframe')
    if (wireframeBtn) {
      wireframeBtn.addEventListener('click', () => {
        this.emit('toggleWireframe')
      })
    }

    const qualityBtn = document.getElementById('reduce-quality')
    if (qualityBtn) {
      qualityBtn.addEventListener('click', () => {
        this.emit('reduceQuality')
      })
    }
  }

  /**
   * 开始监控帧
   */
  begin(): void {
    if (this.stats) {
      this.stats.begin()
    }
    
    this.lastTime = performance.now()
  }

  /**
   * 结束监控帧
   */
  end(): void {
    if (this.stats) {
      this.stats.end()
    }

    this.frameCount++
    const currentTime = performance.now()
    
    // 每秒更新一次统计信息
    if (currentTime - this.lastTime >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastTime))
      this.frameCount = 0
      this.lastTime = currentTime
      
      this.updateMemoryUsage()
      this.updatePerformancePanel()
    }
  }

  /**
   * 更新内存使用情况
   */
  private updateMemoryUsage(): void {
    if ((performance as any).memory) {
      this.memoryUsage = Math.round((performance as any).memory.usedJSHeapSize / 1048576)
    }
  }

  /**
   * 更新性能面板显示
   */
  private updatePerformancePanel(): void {
    if (!this.isVisible) return

    const fpsElement = document.getElementById('fps-value')
    const memoryElement = document.getElementById('memory-value')
    const drawCallsElement = document.getElementById('drawcalls-value')
    const trianglesElement = document.getElementById('triangles-value')

    if (fpsElement) fpsElement.textContent = this.fps.toString()
    if (memoryElement) memoryElement.textContent = `${this.memoryUsage} MB`
    if (drawCallsElement) drawCallsElement.textContent = this.drawCalls.toString()
    if (trianglesElement) trianglesElement.textContent = this.triangles.toString()
  }

  /**
   * 更新渲染统计信息
   */
  updateRenderStats(renderer: THREE.WebGLRenderer): void {
    const info = renderer.info
    this.drawCalls = info.render.calls
    this.triangles = info.render.triangles
  }

  /**
   * 切换性能面板显示
   */
  togglePanel(): void {
    if (!this.performancePanel) return

    this.isVisible = !this.isVisible
    this.performancePanel.style.display = this.isVisible ? 'block' : 'none'
  }

  /**
   * 获取当前FPS
   */
  getFPS(): number {
    return this.fps
  }

  /**
   * 获取内存使用量
   */
  getMemoryUsage(): number {
    return this.memoryUsage
  }

  /**
   * 检查性能是否良好
   */
  isPerformanceGood(): boolean {
    return this.fps >= 30 && this.memoryUsage < 100
  }

  /**
   * 获取性能建议
   */
  getPerformanceRecommendations(): string[] {
    const recommendations: string[] = []

    if (this.fps < 30) {
      recommendations.push('帧率较低，建议降低渲染质量')
    }

    if (this.memoryUsage > 100) {
      recommendations.push('内存使用过高，建议重启应用')
    }

    if (this.drawCalls > 100) {
      recommendations.push('绘制调用过多，建议合并几何体')
    }

    if (this.triangles > 100000) {
      recommendations.push('三角形数量过多，建议使用LOD系统')
    }

    return recommendations
  }

  /**
   * 自动优化性能
   */
  autoOptimize(): void {
    const recommendations = this.getPerformanceRecommendations()
    
    if (recommendations.length > 0) {
      console.log('性能优化建议:', recommendations)
      
      if (this.fps < 20) {
        this.emit('emergencyOptimization')
      } else if (this.fps < 30) {
        this.emit('reduceQuality')
      }
    }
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
   * 销毁性能监控器
   */
  dispose(): void {
    if (this.stats && this.stats.dom) {
      document.body.removeChild(this.stats.dom)
    }

    if (this.performancePanel) {
      document.body.removeChild(this.performancePanel)
    }

    this.eventListeners.clear()
  }
}
