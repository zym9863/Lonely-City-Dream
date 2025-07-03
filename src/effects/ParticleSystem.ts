/**
 * 粒子系统
 * 负责管理各种环境粒子效果
 */

import * as THREE from 'three'

interface ParticleEffect {
  name: string
  particles: THREE.Points
  geometry: THREE.BufferGeometry
  material: THREE.PointsMaterial
  velocities: Float32Array
  isActive: boolean
  duration: number
  startTime: number
}

export class ParticleSystem {
  private scene: THREE.Scene | null = null
  private effects: Map<string, ParticleEffect> = new Map()
  private clock = new THREE.Clock()

  constructor() {}

  /**
   * 初始化粒子系统
   */
  init(scene: THREE.Scene): void {
    this.scene = scene
    
    // 预创建各种粒子效果
    this.createPetalEffect()
    this.createLeafEffect()
    this.createSnowEffect()
    this.createMistEffect()
    this.createSandstormEffect()
    this.createFireflyEffect()
    
    console.log('粒子系统初始化完成')
  }

  /**
   * 创建花瓣效果
   */
  private createPetalEffect(): void {
    const particleCount = 200
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3
      
      // 初始位置
      positions[i3] = (Math.random() - 0.5) * 100
      positions[i3 + 1] = Math.random() * 50 + 20
      positions[i3 + 2] = (Math.random() - 0.5) * 100

      // 速度
      velocities[i3] = (Math.random() - 0.5) * 0.5
      velocities[i3 + 1] = -Math.random() * 0.3 - 0.1
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.5

      // 颜色（粉色花瓣）
      colors[i3] = 1.0
      colors[i3 + 1] = 0.7 + Math.random() * 0.3
      colors[i3 + 2] = 0.8 + Math.random() * 0.2
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const material = new THREE.PointsMaterial({
      size: 0.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    })

    const particles = new THREE.Points(geometry, material)
    particles.visible = false

    this.effects.set('petals', {
      name: 'petals',
      particles,
      geometry,
      material,
      velocities,
      isActive: false,
      duration: 0,
      startTime: 0
    })

    if (this.scene) {
      this.scene.add(particles)
    }
  }

  /**
   * 创建落叶效果
   */
  private createLeafEffect(): void {
    const particleCount = 150
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3
      
      positions[i3] = (Math.random() - 0.5) * 100
      positions[i3 + 1] = Math.random() * 50 + 20
      positions[i3 + 2] = (Math.random() - 0.5) * 100

      velocities[i3] = (Math.random() - 0.5) * 0.3
      velocities[i3 + 1] = -Math.random() * 0.2 - 0.05
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.3

      // 秋叶颜色
      const colorVariant = Math.random()
      if (colorVariant < 0.3) {
        colors[i3] = 1.0; colors[i3 + 1] = 0.6; colors[i3 + 2] = 0.0 // 橙色
      } else if (colorVariant < 0.6) {
        colors[i3] = 1.0; colors[i3 + 1] = 1.0; colors[i3 + 2] = 0.0 // 黄色
      } else {
        colors[i3] = 0.8; colors[i3 + 1] = 0.4; colors[i3 + 2] = 0.0 // 棕色
      }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const material = new THREE.PointsMaterial({
      size: 1.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.9
    })

    const particles = new THREE.Points(geometry, material)
    particles.visible = false

    this.effects.set('leaves', {
      name: 'leaves',
      particles,
      geometry,
      material,
      velocities,
      isActive: false,
      duration: 0,
      startTime: 0
    })

    if (this.scene) {
      this.scene.add(particles)
    }
  }

  /**
   * 创建雪花效果
   */
  private createSnowEffect(): void {
    const particleCount = 300
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3
      
      positions[i3] = (Math.random() - 0.5) * 100
      positions[i3 + 1] = Math.random() * 50 + 20
      positions[i3 + 2] = (Math.random() - 0.5) * 100

      velocities[i3] = (Math.random() - 0.5) * 0.1
      velocities[i3 + 1] = -Math.random() * 0.3 - 0.1
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.1
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const material = new THREE.PointsMaterial({
      size: 0.5,
      color: 0xffffff,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    })

    const particles = new THREE.Points(geometry, material)
    particles.visible = false

    this.effects.set('snow', {
      name: 'snow',
      particles,
      geometry,
      material,
      velocities,
      isActive: false,
      duration: 0,
      startTime: 0
    })

    if (this.scene) {
      this.scene.add(particles)
    }
  }

  /**
   * 创建雾气效果
   */
  private createMistEffect(): void {
    const particleCount = 100
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3
      
      positions[i3] = (Math.random() - 0.5) * 80
      positions[i3 + 1] = Math.random() * 10 + 2
      positions[i3 + 2] = (Math.random() - 0.5) * 80

      velocities[i3] = (Math.random() - 0.5) * 0.05
      velocities[i3 + 1] = Math.random() * 0.02
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.05
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const material = new THREE.PointsMaterial({
      size: 3.0,
      color: 0xcccccc,
      transparent: true,
      opacity: 0.3,
      blending: THREE.NormalBlending
    })

    const particles = new THREE.Points(geometry, material)
    particles.visible = false

    this.effects.set('mist', {
      name: 'mist',
      particles,
      geometry,
      material,
      velocities,
      isActive: false,
      duration: 0,
      startTime: 0
    })

    if (this.scene) {
      this.scene.add(particles)
    }
  }

  /**
   * 创建沙尘暴效果
   */
  private createSandstormEffect(): void {
    const particleCount = 400
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3
      
      positions[i3] = (Math.random() - 0.5) * 120
      positions[i3 + 1] = Math.random() * 30
      positions[i3 + 2] = (Math.random() - 0.5) * 120

      velocities[i3] = Math.random() * 2 + 1
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.5
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.5
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const material = new THREE.PointsMaterial({
      size: 0.8,
      color: 0xaa8844,
      transparent: true,
      opacity: 0.6
    })

    const particles = new THREE.Points(geometry, material)
    particles.visible = false

    this.effects.set('sandstorm', {
      name: 'sandstorm',
      particles,
      geometry,
      material,
      velocities,
      isActive: false,
      duration: 0,
      startTime: 0
    })

    if (this.scene) {
      this.scene.add(particles)
    }
  }

  /**
   * 创建萤火虫效果
   */
  private createFireflyEffect(): void {
    const particleCount = 50
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3
      
      positions[i3] = 15 + (Math.random() - 0.5) * 20
      positions[i3 + 1] = 2 + Math.random() * 8
      positions[i3 + 2] = 10 + (Math.random() - 0.5) * 20

      velocities[i3] = (Math.random() - 0.5) * 0.1
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.05
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.1
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const material = new THREE.PointsMaterial({
      size: 0.3,
      color: 0x88ff88,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    })

    const particles = new THREE.Points(geometry, material)
    particles.visible = false

    this.effects.set('fireflies', {
      name: 'fireflies',
      particles,
      geometry,
      material,
      velocities,
      isActive: false,
      duration: 0,
      startTime: 0
    })

    if (this.scene) {
      this.scene.add(particles)
    }
  }

  /**
   * 触发粒子效果
   */
  triggerEffect(effectName: string, duration: number = 8000): void {
    const effect = this.effects.get(effectName)
    if (!effect) {
      console.warn(`未找到粒子效果: ${effectName}`)
      return
    }

    effect.isActive = true
    effect.duration = duration
    effect.startTime = this.clock.getElapsedTime()
    effect.particles.visible = true

    console.log(`触发粒子效果: ${effectName}`)
  }

  /**
   * 停止粒子效果
   */
  stopEffect(effectName: string): void {
    const effect = this.effects.get(effectName)
    if (effect) {
      effect.isActive = false
      effect.particles.visible = false
    }
  }

  /**
   * 更新粒子系统
   */
  update(): void {
    const currentTime = this.clock.getElapsedTime()

    this.effects.forEach(effect => {
      if (!effect.isActive) return

      // 检查效果是否应该结束
      if (currentTime - effect.startTime > effect.duration / 1000) {
        this.stopEffect(effect.name)
        return
      }

      // 更新粒子位置
      this.updateParticlePositions(effect)
    })
  }

  /**
   * 更新粒子位置
   */
  private updateParticlePositions(effect: ParticleEffect): void {
    const positions = effect.geometry.attributes.position.array as Float32Array
    const velocities = effect.velocities

    for (let i = 0; i < positions.length; i += 3) {
      // 更新位置
      positions[i] += velocities[i]
      positions[i + 1] += velocities[i + 1]
      positions[i + 2] += velocities[i + 2]

      // 边界检查和重置
      if (positions[i + 1] < 0) {
        positions[i] = (Math.random() - 0.5) * 100
        positions[i + 1] = 50
        positions[i + 2] = (Math.random() - 0.5) * 100
      }

      // 特殊效果的额外逻辑
      if (effect.name === 'fireflies') {
        // 萤火虫的随机移动
        velocities[i] += (Math.random() - 0.5) * 0.01
        velocities[i + 1] += (Math.random() - 0.5) * 0.005
        velocities[i + 2] += (Math.random() - 0.5) * 0.01

        // 限制速度
        velocities[i] = Math.max(-0.1, Math.min(0.1, velocities[i]))
        velocities[i + 1] = Math.max(-0.05, Math.min(0.05, velocities[i + 1]))
        velocities[i + 2] = Math.max(-0.1, Math.min(0.1, velocities[i + 2]))
      }
    }

    effect.geometry.attributes.position.needsUpdate = true
  }

  /**
   * 重置所有粒子效果
   */
  reset(): void {
    this.effects.forEach(effect => {
      this.stopEffect(effect.name)
    })
  }

  /**
   * 获取活跃的效果列表
   */
  getActiveEffects(): string[] {
    const activeEffects: string[] = []
    this.effects.forEach(effect => {
      if (effect.isActive) {
        activeEffects.push(effect.name)
      }
    })
    return activeEffects
  }

  /**
   * 销毁粒子系统
   */
  dispose(): void {
    this.effects.forEach(effect => {
      if (this.scene) {
        this.scene.remove(effect.particles)
      }
      effect.geometry.dispose()
      effect.material.dispose()
    })
    
    this.effects.clear()
  }
}
