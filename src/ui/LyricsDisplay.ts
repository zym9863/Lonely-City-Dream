/**
 * 歌词显示系统
 * 负责管理歌词的显示和动画效果
 */

export class LyricsDisplay {
  private container: HTMLElement | null = null
  private currentLyrics: string = ''
  private isVisible = false
  private fadeTimeout: number | null = null
  private typewriterTimeout: number | null = null

  constructor() {}

  /**
   * 初始化歌词显示系统
   */
  init(): void {
    this.container = document.getElementById('lyrics-display')
    if (!this.container) {
      console.error('找不到歌词显示容器')
      return
    }

    console.log('歌词显示系统初始化完成')
  }

  /**
   * 显示歌词
   */
  showLyrics(lyrics: string, duration: number = 5000): void {
    if (!this.container || lyrics === this.currentLyrics) return

    this.currentLyrics = lyrics
    
    // 清除之前的定时器
    this.clearTimeouts()

    // 如果当前有歌词显示，先淡出
    if (this.isVisible) {
      this.hide(() => {
        this.displayLyrics(lyrics, duration)
      })
    } else {
      this.displayLyrics(lyrics, duration)
    }
  }

  /**
   * 显示歌词的核心方法
   */
  private displayLyrics(lyrics: string, duration: number): void {
    if (!this.container) return

    // 设置歌词内容
    this.container.innerHTML = ''
    
    // 显示容器
    this.container.classList.add('show')
    this.isVisible = true

    // 打字机效果
    this.typewriterEffect(lyrics, () => {
      // 打字完成后，设置自动隐藏
      this.fadeTimeout = window.setTimeout(() => {
        this.hide()
      }, duration)
    })
  }

  /**
   * 打字机效果
   */
  private typewriterEffect(text: string, callback?: () => void): void {
    if (!this.container) return

    let index = 0
    const speed = 80 // 打字速度（毫秒）

    const typeNextChar = () => {
      if (index < text.length) {
        this.container!.innerHTML += text.charAt(index)
        index++
        this.typewriterTimeout = window.setTimeout(typeNextChar, speed)
      } else if (callback) {
        callback()
      }
    }

    typeNextChar()
  }

  /**
   * 隐藏歌词
   */
  hide(callback?: () => void): void {
    if (!this.container || !this.isVisible) {
      if (callback) callback()
      return
    }

    this.clearTimeouts()
    
    this.container.classList.remove('show')
    this.isVisible = false
    this.currentLyrics = ''

    // 等待CSS动画完成
    setTimeout(() => {
      if (this.container) {
        this.container.innerHTML = ''
      }
      if (callback) callback()
    }, 500) // 与CSS transition时间匹配
  }

  /**
   * 显示多行歌词
   */
  showMultilineLyrics(lyricsArray: string[], lineDuration: number = 3000): void {
    if (!lyricsArray.length) return

    let currentIndex = 0

    const showNextLine = () => {
      if (currentIndex < lyricsArray.length) {
        this.showLyrics(lyricsArray[currentIndex], lineDuration)
        currentIndex++
        
        setTimeout(() => {
          this.hide(() => {
            setTimeout(showNextLine, 500) // 行间间隔
          })
        }, lineDuration - 500)
      }
    }

    showNextLine()
  }

  /**
   * 显示带有特殊效果的歌词
   */
  showStyledLyrics(lyrics: string, style: 'normal' | 'glow' | 'shake' | 'fade', duration: number = 5000): void {
    if (!this.container) return

    // 添加样式类
    this.container.className = 'lyrics-display'
    
    switch (style) {
      case 'glow':
        this.container.classList.add('glow-effect')
        break
      case 'shake':
        this.container.classList.add('shake-effect')
        break
      case 'fade':
        this.container.classList.add('fade-effect')
        break
    }

    this.showLyrics(lyrics, duration)
  }

  /**
   * 设置歌词样式
   */
  setStyle(styles: Partial<CSSStyleDeclaration>): void {
    if (!this.container) return

    Object.assign(this.container.style, styles)
  }

  /**
   * 获取当前歌词
   */
  getCurrentLyrics(): string {
    return this.currentLyrics
  }

  /**
   * 检查是否正在显示歌词
   */
  isDisplaying(): boolean {
    return this.isVisible
  }

  /**
   * 清除所有定时器
   */
  private clearTimeouts(): void {
    if (this.fadeTimeout) {
      clearTimeout(this.fadeTimeout)
      this.fadeTimeout = null
    }
    
    if (this.typewriterTimeout) {
      clearTimeout(this.typewriterTimeout)
      this.typewriterTimeout = null
    }
  }

  /**
   * 立即显示歌词（无动画）
   */
  showInstant(lyrics: string, duration: number = 5000): void {
    if (!this.container) return

    this.clearTimeouts()
    this.currentLyrics = lyrics
    
    this.container.innerHTML = lyrics
    this.container.classList.add('show')
    this.isVisible = true

    this.fadeTimeout = window.setTimeout(() => {
      this.hide()
    }, duration)
  }

  /**
   * 更新歌词位置
   */
  setPosition(x: number, y: number): void {
    if (!this.container) return

    this.container.style.left = `${x}px`
    this.container.style.top = `${y}px`
    this.container.style.transform = 'none'
  }

  /**
   * 重置位置到中心
   */
  resetPosition(): void {
    if (!this.container) return

    this.container.style.left = '50%'
    this.container.style.top = '80%'
    this.container.style.transform = 'translateX(-50%)'
  }

  /**
   * 销毁歌词显示系统
   */
  dispose(): void {
    this.clearTimeouts()
    this.hide()
    this.container = null
  }
}
