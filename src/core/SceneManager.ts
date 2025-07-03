/**
 * 场景管理器
 * 负责创建和管理Three.js场景、相机、光照等
 */

import * as THREE from 'three'
import { CityBuilder } from '../world/CityBuilder'
import { LightingSystem } from '../world/LightingSystem'
import { SkyboxManager } from '../world/SkyboxManager'

export class SceneManager {
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private cityBuilder: CityBuilder
  private lightingSystem: LightingSystem
  private skyboxManager: SkyboxManager

  constructor() {
    // 创建场景
    this.scene = new THREE.Scene()
    this.scene.fog = new THREE.Fog(0x1a1a1a, 50, 200)

    // 创建相机
    this.camera = new THREE.PerspectiveCamera(
      75, // fov
      window.innerWidth / window.innerHeight, // aspect
      0.1, // near
      1000 // far
    )

    // 初始化各个系统
    this.cityBuilder = new CityBuilder()
    this.lightingSystem = new LightingSystem()
    this.skyboxManager = new SkyboxManager()
  }

  /**
   * 初始化场景
   */
  async init(): Promise<void> {
    console.log('正在初始化场景...')

    // 设置相机初始位置
    this.camera.position.set(0, 10, 30)
    this.camera.lookAt(0, 0, 0)

    // 初始化天空盒
    await this.skyboxManager.init(this.scene)

    // 初始化光照系统
    this.lightingSystem.init(this.scene)

    // 构建城市
    await this.cityBuilder.init(this.scene)

    console.log('场景初始化完成')
  }

  /**
   * 获取场景
   */
  getScene(): THREE.Scene {
    return this.scene
  }

  /**
   * 获取相机
   */
  getCamera(): THREE.PerspectiveCamera {
    return this.camera
  }

  /**
   * 更新场景
   */
  update(deltaTime: number): void {
    this.lightingSystem.update(deltaTime)
    this.skyboxManager.update(deltaTime)
  }

  /**
   * 设置时间（用于动态光照）
   */
  setTimeOfDay(time: number): void {
    this.lightingSystem.setTimeOfDay(time)
    this.skyboxManager.setTimeOfDay(time)
  }

  /**
   * 设置天气效果
   */
  setWeather(weather: 'clear' | 'cloudy' | 'rain' | 'snow' | 'sandstorm'): void {
    this.lightingSystem.setWeather(weather)
    this.skyboxManager.setWeather(weather)
  }

  /**
   * 销毁场景资源
   */
  dispose(): void {
    // 清理几何体和材质
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose()
        if (Array.isArray(object.material)) {
          object.material.forEach(material => material.dispose())
        } else {
          object.material.dispose()
        }
      }
    })

    // 清理各个系统
    this.cityBuilder.dispose()
    this.lightingSystem.dispose()
    this.skyboxManager.dispose()
  }
}
