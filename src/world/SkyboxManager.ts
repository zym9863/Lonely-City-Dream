/**
 * 天空盒管理器
 * 负责管理天空背景和大气效果
 */

import * as THREE from 'three'

export class SkyboxManager {
  private scene: THREE.Scene | null = null
  private skybox: THREE.Mesh | null = null
  private clouds: THREE.Group | null = null
  private timeOfDay = 0.5
  private weather: 'clear' | 'cloudy' | 'rain' | 'snow' | 'sandstorm' = 'clear'

  constructor() {}

  /**
   * 初始化天空盒
   */
  async init(scene: THREE.Scene): Promise<void> {
    this.scene = scene
    
    // 创建天空盒
    this.createSkybox()
    
    // 创建云层
    this.createClouds()
    
    // 设置初始状态
    this.updateSkybox()
    
    console.log('天空盒初始化完成')
  }

  /**
   * 创建天空盒
   */
  private createSkybox(): void {
    if (!this.scene) return

    const skyGeometry = new THREE.SphereGeometry(400, 32, 16)
    const skyMaterial = new THREE.ShaderMaterial({
      uniforms: {
        topColor: { value: new THREE.Color(0x0077ff) },
        bottomColor: { value: new THREE.Color(0xffffff) },
        offset: { value: 33 },
        exponent: { value: 0.6 }
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition + offset).y;
          gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
        }
      `,
      side: THREE.BackSide
    })

    this.skybox = new THREE.Mesh(skyGeometry, skyMaterial)
    this.scene.add(this.skybox)
  }

  /**
   * 创建云层
   */
  private createClouds(): void {
    if (!this.scene) return

    this.clouds = new THREE.Group()

    // 创建多个云朵
    for (let i = 0; i < 20; i++) {
      const cloud = this.createCloud()
      cloud.position.set(
        (Math.random() - 0.5) * 800,
        50 + Math.random() * 100,
        (Math.random() - 0.5) * 800
      )
      cloud.rotation.y = Math.random() * Math.PI * 2
      this.clouds.add(cloud)
    }

    this.scene.add(this.clouds)
  }

  /**
   * 创建单个云朵
   */
  private createCloud(): THREE.Group {
    const cloudGroup = new THREE.Group()
    const cloudMaterial = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.6
    })

    // 创建云朵的多个球体组成
    for (let i = 0; i < 5 + Math.random() * 5; i++) {
      const cloudGeometry = new THREE.SphereGeometry(
        5 + Math.random() * 10,
        8,
        6
      )
      const cloudPart = new THREE.Mesh(cloudGeometry, cloudMaterial)
      
      cloudPart.position.set(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 20
      )
      
      cloudPart.scale.set(
        1 + Math.random() * 0.5,
        0.5 + Math.random() * 0.5,
        1 + Math.random() * 0.5
      )
      
      cloudGroup.add(cloudPart)
    }

    return cloudGroup
  }

  /**
   * 更新天空盒
   */
  update(_deltaTime: number): void {
    // 云朵缓慢移动
    if (this.clouds) {
      this.clouds.children.forEach((cloud, index) => {
        cloud.position.x += Math.sin(Date.now() * 0.0001 + index) * 0.02
        cloud.position.z += Math.cos(Date.now() * 0.0001 + index) * 0.02
        cloud.rotation.y += 0.0001
      })
    }
  }

  /**
   * 设置时间
   */
  setTimeOfDay(time: number): void {
    this.timeOfDay = Math.max(0, Math.min(1, time))
    this.updateSkybox()
  }

  /**
   * 设置天气
   */
  setWeather(weather: 'clear' | 'cloudy' | 'rain' | 'snow' | 'sandstorm'): void {
    this.weather = weather
    this.updateSkybox()
  }

  /**
   * 更新天空盒颜色
   */
  private updateSkybox(): void {
    if (!this.skybox) return

    const material = this.skybox.material as THREE.ShaderMaterial
    let topColor = new THREE.Color()
    let bottomColor = new THREE.Color()

    // 根据时间设置基础颜色
    if (this.timeOfDay < 0.2 || this.timeOfDay > 0.8) {
      // 夜晚
      topColor.setHex(0x000033)
      bottomColor.setHex(0x000066)
    } else if (this.timeOfDay < 0.3 || this.timeOfDay > 0.7) {
      // 黄昏/黎明
      topColor.setHex(0xff6644)
      bottomColor.setHex(0xffaa88)
    } else {
      // 白天
      topColor.setHex(0x0077ff)
      bottomColor.setHex(0x88ccff)
    }

    // 根据天气调整颜色
    switch (this.weather) {
      case 'cloudy':
        topColor.multiplyScalar(0.7)
        bottomColor.multiplyScalar(0.8)
        this.updateCloudOpacity(0.8)
        break
      case 'rain':
        topColor.setHex(0x444466)
        bottomColor.setHex(0x666688)
        this.updateCloudOpacity(0.9)
        break
      case 'snow':
        topColor.multiplyScalar(0.9)
        bottomColor.setHex(0xcccccc)
        this.updateCloudOpacity(0.7)
        break
      case 'sandstorm':
        topColor.setHex(0xaa8844)
        bottomColor.setHex(0xccaa66)
        this.updateCloudOpacity(0.3)
        break
      default:
        this.updateCloudOpacity(0.6)
    }

    material.uniforms.topColor.value = topColor
    material.uniforms.bottomColor.value = bottomColor
  }

  /**
   * 更新云层透明度
   */
  private updateCloudOpacity(opacity: number): void {
    if (!this.clouds) return

    this.clouds.children.forEach(cloud => {
      cloud.children.forEach(cloudPart => {
        if (cloudPart instanceof THREE.Mesh) {
          const material = cloudPart.material as THREE.MeshLambertMaterial
          material.opacity = opacity
        }
      })
    })
  }

  /**
   * 创建特殊天气效果
   */
  createWeatherEffect(weather: string): void {
    switch (weather) {
      case 'rain':
        this.createRainEffect()
        break
      case 'snow':
        this.createSnowEffect()
        break
      case 'sandstorm':
        this.createSandstormEffect()
        break
    }
  }

  /**
   * 创建雨效果
   */
  private createRainEffect(): void {
    // 这里可以添加雨滴粒子效果
    console.log('创建雨效果')
  }

  /**
   * 创建雪效果
   */
  private createSnowEffect(): void {
    // 这里可以添加雪花粒子效果
    console.log('创建雪效果')
  }

  /**
   * 创建沙尘暴效果
   */
  private createSandstormEffect(): void {
    // 这里可以添加沙尘粒子效果
    console.log('创建沙尘暴效果')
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
   * 销毁天空盒
   */
  dispose(): void {
    if (this.skybox && this.scene) {
      this.scene.remove(this.skybox)
      this.skybox.geometry.dispose()
      if (Array.isArray(this.skybox.material)) {
        this.skybox.material.forEach(material => material.dispose())
      } else {
        this.skybox.material.dispose()
      }
    }

    if (this.clouds && this.scene) {
      this.clouds.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose())
          } else {
            object.material.dispose()
          }
        }
      })
      this.scene.remove(this.clouds)
    }
  }
}
