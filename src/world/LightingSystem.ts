/**
 * 光照系统
 * 负责管理场景中的光照效果和动态变化
 */

import * as THREE from 'three'

export class LightingSystem {
  private scene: THREE.Scene | null = null
  private ambientLight: THREE.AmbientLight
  private directionalLight: THREE.DirectionalLight
  private pointLights: THREE.PointLight[] = []
  
  private timeOfDay = 0.5 // 0-1, 0为午夜，0.5为正午
  private weather: 'clear' | 'cloudy' | 'rain' | 'snow' | 'sandstorm' = 'clear'

  constructor() {
    // 环境光
    this.ambientLight = new THREE.AmbientLight(0x404040, 0.4)
    
    // 主方向光（太阳光）
    this.directionalLight = new THREE.DirectionalLight(0xffffff, 1)
    this.directionalLight.position.set(50, 50, 50)
    this.directionalLight.castShadow = true
    
    // 配置阴影
    this.directionalLight.shadow.mapSize.width = 2048
    this.directionalLight.shadow.mapSize.height = 2048
    this.directionalLight.shadow.camera.near = 0.5
    this.directionalLight.shadow.camera.far = 500
    this.directionalLight.shadow.camera.left = -100
    this.directionalLight.shadow.camera.right = 100
    this.directionalLight.shadow.camera.top = 100
    this.directionalLight.shadow.camera.bottom = -100
  }

  /**
   * 初始化光照系统
   */
  init(scene: THREE.Scene): void {
    this.scene = scene
    
    // 添加基础光照
    scene.add(this.ambientLight)
    scene.add(this.directionalLight)
    
    // 创建点光源
    this.createPointLights()
    
    // 设置初始光照
    this.updateLighting()
    
    console.log('光照系统初始化完成')
  }

  /**
   * 创建点光源
   */
  private createPointLights(): void {
    if (!this.scene) return

    // 城市中心的火把
    const centerLight = new THREE.PointLight(0xff6600, 1, 30)
    centerLight.position.set(0, 5, 0)
    centerLight.castShadow = true
    this.pointLights.push(centerLight)
    this.scene.add(centerLight)

    // 塔楼顶部的灯光
    const towerLight = new THREE.PointLight(0xffaa00, 0.8, 25)
    towerLight.position.set(-20, 25, -10)
    towerLight.castShadow = true
    this.pointLights.push(towerLight)
    this.scene.add(towerLight)

    // 城门的灯笼
    const gateLight = new THREE.PointLight(0xff8800, 0.6, 20)
    gateLight.position.set(0, 8, -45)
    this.pointLights.push(gateLight)
    this.scene.add(gateLight)

    // 花园中的萤火虫效果
    for (let i = 0; i < 5; i++) {
      const fireflyLight = new THREE.PointLight(0x88ff88, 0.3, 8)
      fireflyLight.position.set(
        15 + (Math.random() - 0.5) * 20,
        2 + Math.random() * 3,
        10 + (Math.random() - 0.5) * 20
      )
      this.pointLights.push(fireflyLight)
      this.scene.add(fireflyLight)
    }
  }

  /**
   * 更新光照
   */
  update(_deltaTime: number): void {
    // 更新萤火虫光源的闪烁效果
    const currentTime = Date.now() * 0.001
    
    this.pointLights.slice(-5).forEach((light, index) => {
      const flickerSpeed = 2 + index * 0.5
      const flickerIntensity = 0.1 + Math.sin(currentTime * flickerSpeed) * 0.1
      light.intensity = Math.max(0.1, flickerIntensity)
      
      // 轻微的位置摆动
      light.position.y += Math.sin(currentTime * flickerSpeed * 0.5) * 0.01
    })

    // 火把光源的闪烁
    this.pointLights.slice(0, 3).forEach((light, index) => {
      const flickerSpeed = 3 + index * 0.3
      const baseIntensity = [1, 0.8, 0.6][index]
      light.intensity = baseIntensity + Math.sin(currentTime * flickerSpeed) * 0.1
    })
  }

  /**
   * 设置时间
   */
  setTimeOfDay(time: number): void {
    this.timeOfDay = Math.max(0, Math.min(1, time))
    this.updateLighting()
  }

  /**
   * 设置天气
   */
  setWeather(weather: 'clear' | 'cloudy' | 'rain' | 'snow' | 'sandstorm'): void {
    this.weather = weather
    this.updateLighting()
  }

  /**
   * 更新光照效果
   */
  private updateLighting(): void {
    // 根据时间计算太阳位置
    const sunAngle = this.timeOfDay * Math.PI * 2 - Math.PI / 2
    const sunHeight = Math.sin(sunAngle)
    const sunDistance = 100
    
    this.directionalLight.position.set(
      Math.cos(sunAngle) * sunDistance,
      Math.max(10, sunHeight * sunDistance),
      Math.sin(sunAngle) * sunDistance * 0.5
    )

    // 根据时间和天气调整光照颜色和强度
    let lightColor = new THREE.Color()
    let lightIntensity = 1
    let ambientIntensity = 0.4

    // 时间影响
    if (this.timeOfDay < 0.2 || this.timeOfDay > 0.8) {
      // 夜晚
      lightColor.setHex(0x4444aa)
      lightIntensity = 0.3
      ambientIntensity = 0.1
    } else if (this.timeOfDay < 0.3 || this.timeOfDay > 0.7) {
      // 黄昏/黎明
      lightColor.setHex(0xff6644)
      lightIntensity = 0.6
      ambientIntensity = 0.2
    } else {
      // 白天
      lightColor.setHex(0xffffff)
      lightIntensity = 1
      ambientIntensity = 0.4
    }

    // 天气影响
    switch (this.weather) {
      case 'cloudy':
        lightIntensity *= 0.7
        ambientIntensity *= 1.2
        lightColor.multiplyScalar(0.9)
        break
      case 'rain':
        lightIntensity *= 0.5
        ambientIntensity *= 0.8
        lightColor.setHex(0x888899)
        break
      case 'snow':
        lightIntensity *= 0.8
        ambientIntensity *= 1.1
        lightColor.setHex(0xaaaaff)
        break
      case 'sandstorm':
        lightIntensity *= 0.4
        ambientIntensity *= 0.6
        lightColor.setHex(0xaa8844)
        break
    }

    // 应用光照设置
    this.directionalLight.color = lightColor
    this.directionalLight.intensity = lightIntensity
    this.ambientLight.intensity = ambientIntensity

    // 调整点光源强度
    const pointLightMultiplier = this.timeOfDay < 0.3 || this.timeOfDay > 0.7 ? 1.5 : 0.5
    this.pointLights.forEach((light, index) => {
      const baseLightIntensity = [1, 0.8, 0.6, 0.3, 0.3, 0.3, 0.3, 0.3][index] || 0.3
      light.intensity = baseLightIntensity * pointLightMultiplier
    })
  }

  /**
   * 获取当前时间
   */
  getTimeOfDay(): number {
    return this.timeOfDay
  }

  /**
   * 获取当前天气
   */
  getWeather(): string {
    return this.weather
  }

  /**
   * 创建闪电效果
   */
  createLightning(): void {
    if (!this.scene) return

    const lightning = new THREE.PointLight(0xffffff, 2, 200)
    lightning.position.set(
      (Math.random() - 0.5) * 200,
      50 + Math.random() * 50,
      (Math.random() - 0.5) * 200
    )
    
    this.scene.add(lightning)
    
    // 闪电持续时间很短
    setTimeout(() => {
      this.scene!.remove(lightning)
    }, 100 + Math.random() * 200)
  }

  /**
   * 添加自定义点光源
   */
  addPointLight(position: THREE.Vector3, color: number, intensity: number, distance: number): THREE.PointLight {
    const light = new THREE.PointLight(color, intensity, distance)
    light.position.copy(position)
    
    if (this.scene) {
      this.scene.add(light)
    }
    
    this.pointLights.push(light)
    return light
  }

  /**
   * 移除点光源
   */
  removePointLight(light: THREE.PointLight): void {
    const index = this.pointLights.indexOf(light)
    if (index !== -1) {
      this.pointLights.splice(index, 1)
      
      if (this.scene) {
        this.scene.remove(light)
      }
    }
  }

  /**
   * 销毁光照系统
   */
  dispose(): void {
    this.pointLights.forEach(light => {
      if (this.scene) {
        this.scene.remove(light)
      }
    })
    
    this.pointLights = []
    
    if (this.scene) {
      this.scene.remove(this.ambientLight)
      this.scene.remove(this.directionalLight)
    }
  }
}
