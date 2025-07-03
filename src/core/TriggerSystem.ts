/**
 * 触发系统
 * 负责管理场景中的触发点和事件
 */

import * as THREE from 'three'

// 简单的事件发射器实现
class SimpleEventEmitter {
  private events: Map<string, Function[]> = new Map()

  on(event: string, callback: Function): void {
    if (!this.events.has(event)) {
      this.events.set(event, [])
    }
    this.events.get(event)!.push(callback)
  }

  emit(event: string, data?: any): void {
    const callbacks = this.events.get(event)
    if (callbacks) {
      callbacks.forEach(callback => callback(data))
    }
  }

  removeAllListeners(): void {
    this.events.clear()
  }
}

interface TriggerPoint {
  id: string
  position: THREE.Vector3
  radius: number
  lyrics: string
  sound?: string
  effect?: string
  isTriggered: boolean
  mesh?: THREE.Mesh
}

export class TriggerSystem extends SimpleEventEmitter {
  private scene: THREE.Scene | null = null
  private triggerPoints: TriggerPoint[] = []
  private triggerMaterial: THREE.Material
  private debugMode = false

  constructor() {
    super()
    
    // 创建触发点材质（调试用）
    this.triggerMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ff00,
      transparent: true,
      opacity: 0.3,
      wireframe: true
    })
  }

  /**
   * 初始化触发系统
   */
  init(scene: THREE.Scene): void {
    this.scene = scene
    this.setupTriggerPoints()
  }

  /**
   * 设置触发点
   */
  private setupTriggerPoints(): void {
    // 定义触发点数据
    const triggerData = [
      {
        id: 'entrance',
        position: new THREE.Vector3(0, 0, 25),
        radius: 5,
        lyrics: '故人西辞黄鹤楼，烟花三月下扬州',
        sound: 'wind',
        effect: 'petals'
      },
      {
        id: 'center_square',
        position: new THREE.Vector3(0, 0, 0),
        radius: 8,
        lyrics: '孤帆远影碧空尽，唯见长江天际流',
        sound: 'water',
        effect: 'mist'
      },
      {
        id: 'old_tower',
        position: new THREE.Vector3(-20, 0, -10),
        radius: 6,
        lyrics: '昔人已乘黄鹤去，此地空余黄鹤楼',
        sound: 'bell',
        effect: 'leaves'
      },
      {
        id: 'ancient_bridge',
        position: new THREE.Vector3(15, 0, -15),
        radius: 7,
        lyrics: '黄鹤一去不复返，白云千载空悠悠',
        sound: 'echo',
        effect: 'snow'
      },
      {
        id: 'city_wall',
        position: new THREE.Vector3(-25, 0, 20),
        radius: 5,
        lyrics: '晴川历历汉阳树，芳草萋萋鹦鹉洲',
        sound: 'wind_strong',
        effect: 'sandstorm'
      },
      {
        id: 'garden',
        position: new THREE.Vector3(20, 0, 15),
        radius: 6,
        lyrics: '日暮乡关何处是，烟波江上使人愁',
        sound: 'birds',
        effect: 'fireflies'
      }
    ]

    // 创建触发点
    triggerData.forEach(data => {
      const triggerPoint: TriggerPoint = {
        ...data,
        isTriggered: false
      }

      // 如果是调试模式，创建可视化网格
      if (this.debugMode) {
        const geometry = new THREE.SphereGeometry(data.radius, 16, 8)
        const mesh = new THREE.Mesh(geometry, this.triggerMaterial)
        mesh.position.copy(data.position)
        mesh.userData = { triggerPoint }
        
        if (this.scene) {
          this.scene.add(mesh)
        }
        
        triggerPoint.mesh = mesh
      }

      this.triggerPoints.push(triggerPoint)
    })

    console.log(`创建了 ${this.triggerPoints.length} 个触发点`)
  }

  /**
   * 更新触发系统
   */
  update(playerPosition: THREE.Vector3): void {
    this.triggerPoints.forEach(trigger => {
      const distance = playerPosition.distanceTo(trigger.position)
      
      if (distance <= trigger.radius && !trigger.isTriggered) {
        this.activateTrigger(trigger)
      } else if (distance > trigger.radius * 1.5 && trigger.isTriggered) {
        // 离开触发区域时重置
        this.deactivateTrigger(trigger)
      }
    })
  }

  /**
   * 激活触发点
   */
  private activateTrigger(trigger: TriggerPoint): void {
    trigger.isTriggered = true
    
    console.log(`触发点激活: ${trigger.id}`)
    
    // 发射触发事件
    this.emit('trigger', {
      id: trigger.id,
      lyrics: trigger.lyrics,
      sound: trigger.sound,
      effect: trigger.effect,
      position: trigger.position
    })

    // 更新可视化
    if (trigger.mesh && this.debugMode) {
      const material = trigger.mesh.material as THREE.MeshBasicMaterial
      material.color.setHex(0xff0000)
    }
  }

  /**
   * 停用触发点
   */
  private deactivateTrigger(trigger: TriggerPoint): void {
    trigger.isTriggered = false
    
    console.log(`触发点停用: ${trigger.id}`)
    
    // 发射停用事件
    this.emit('deactivate', {
      id: trigger.id
    })

    // 更新可视化
    if (trigger.mesh && this.debugMode) {
      const material = trigger.mesh.material as THREE.MeshBasicMaterial
      material.color.setHex(0x00ff00)
    }
  }

  /**
   * 获取指定触发点
   */
  getTriggerPoint(id: string): TriggerPoint | undefined {
    return this.triggerPoints.find(trigger => trigger.id === id)
  }

  /**
   * 获取所有触发点
   */
  getAllTriggerPoints(): TriggerPoint[] {
    return [...this.triggerPoints]
  }

  /**
   * 添加新的触发点
   */
  addTriggerPoint(data: Omit<TriggerPoint, 'isTriggered' | 'mesh'>): void {
    const triggerPoint: TriggerPoint = {
      ...data,
      isTriggered: false
    }

    if (this.debugMode && this.scene) {
      const geometry = new THREE.SphereGeometry(data.radius, 16, 8)
      const mesh = new THREE.Mesh(geometry, this.triggerMaterial)
      mesh.position.copy(data.position)
      mesh.userData = { triggerPoint }
      
      this.scene.add(mesh)
      triggerPoint.mesh = mesh
    }

    this.triggerPoints.push(triggerPoint)
  }

  /**
   * 移除触发点
   */
  removeTriggerPoint(id: string): void {
    const index = this.triggerPoints.findIndex(trigger => trigger.id === id)
    if (index !== -1) {
      const trigger = this.triggerPoints[index]
      
      // 移除可视化网格
      if (trigger.mesh && this.scene) {
        this.scene.remove(trigger.mesh)
        trigger.mesh.geometry.dispose()
        if (Array.isArray(trigger.mesh.material)) {
          trigger.mesh.material.forEach(material => material.dispose())
        } else {
          trigger.mesh.material.dispose()
        }
      }
      
      this.triggerPoints.splice(index, 1)
    }
  }

  /**
   * 重置所有触发点
   */
  reset(): void {
    this.triggerPoints.forEach(trigger => {
      trigger.isTriggered = false
      
      if (trigger.mesh && this.debugMode) {
        const material = trigger.mesh.material as THREE.MeshBasicMaterial
        material.color.setHex(0x00ff00)
      }
    })
  }

  /**
   * 切换调试模式
   */
  toggleDebugMode(): void {
    this.debugMode = !this.debugMode
    
    if (this.debugMode) {
      // 显示触发点
      this.triggerPoints.forEach(trigger => {
        if (!trigger.mesh && this.scene) {
          const geometry = new THREE.SphereGeometry(trigger.radius, 16, 8)
          const mesh = new THREE.Mesh(geometry, this.triggerMaterial)
          mesh.position.copy(trigger.position)
          mesh.userData = { triggerPoint: trigger }
          
          this.scene.add(mesh)
          trigger.mesh = mesh
        }
      })
    } else {
      // 隐藏触发点
      this.triggerPoints.forEach(trigger => {
        if (trigger.mesh && this.scene) {
          this.scene.remove(trigger.mesh)
          trigger.mesh.geometry.dispose()
          if (Array.isArray(trigger.mesh.material)) {
            trigger.mesh.material.forEach(material => material.dispose())
          } else {
            trigger.mesh.material.dispose()
          }
          trigger.mesh = undefined
        }
      })
    }
  }

  /**
   * 销毁触发系统
   */
  dispose(): void {
    this.triggerPoints.forEach(trigger => {
      if (trigger.mesh && this.scene) {
        this.scene.remove(trigger.mesh)
        trigger.mesh.geometry.dispose()
        if (Array.isArray(trigger.mesh.material)) {
          trigger.mesh.material.forEach(material => material.dispose())
        } else {
          trigger.mesh.material.dispose()
        }
      }
    })
    
    this.triggerPoints = []
    this.triggerMaterial.dispose()
    this.removeAllListeners()
  }
}
