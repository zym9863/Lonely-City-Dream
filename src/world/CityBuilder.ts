/**
 * 城市建造器
 * 负责创建孤城的三维模型和建筑
 */

import * as THREE from 'three'

export class CityBuilder {
  private scene: THREE.Scene | null = null
  private buildings: THREE.Group[] = []
  private ground: THREE.Mesh | null = null
  private cityWalls: THREE.Group | null = null

  constructor() {}

  /**
   * 初始化城市建造器
   */
  async init(scene: THREE.Scene): Promise<void> {
    this.scene = scene
    
    console.log('正在构建孤城...')
    
    // 创建地面
    this.createGround()
    
    // 创建城墙
    this.createCityWalls()
    
    // 创建建筑群
    this.createBuildings()
    
    // 创建装饰元素
    this.createDecorations()
    
    console.log('孤城构建完成')
  }

  /**
   * 创建地面
   */
  private createGround(): void {
    const groundGeometry = new THREE.PlaneGeometry(200, 200, 50, 50)
    const groundMaterial = new THREE.MeshLambertMaterial({
      color: 0x4a4a4a,
      transparent: true,
      opacity: 0.8
    })

    // 添加地面纹理变化
    const vertices = groundGeometry.attributes.position.array as Float32Array
    for (let i = 0; i < vertices.length; i += 3) {
      vertices[i + 2] = Math.random() * 0.5 - 0.25 // 随机高度变化
    }
    groundGeometry.attributes.position.needsUpdate = true
    groundGeometry.computeVertexNormals()

    this.ground = new THREE.Mesh(groundGeometry, groundMaterial)
    this.ground.rotation.x = -Math.PI / 2
    this.ground.receiveShadow = true
    
    if (this.scene) {
      this.scene.add(this.ground)
    }
  }

  /**
   * 创建城墙
   */
  private createCityWalls(): void {
    this.cityWalls = new THREE.Group()
    
    const wallMaterial = new THREE.MeshLambertMaterial({
      color: 0x8b7355
    })

    // 创建四面城墙
    const wallPositions = [
      { x: 0, z: 50, rotY: 0 },      // 北墙
      { x: 0, z: -50, rotY: 0 },     // 南墙
      { x: 50, z: 0, rotY: Math.PI / 2 },  // 东墙
      { x: -50, z: 0, rotY: Math.PI / 2 }  // 西墙
    ]

    wallPositions.forEach(pos => {
      const wallGeometry = new THREE.BoxGeometry(100, 15, 3)
      const wall = new THREE.Mesh(wallGeometry, wallMaterial)
      wall.position.set(pos.x, 7.5, pos.z)
      wall.rotation.y = pos.rotY
      wall.castShadow = true
      wall.receiveShadow = true
      
      this.cityWalls!.add(wall)

      // 添加城墙垛口
      this.createBattlements(wall, pos.rotY)
    })

    // 创建城门
    this.createCityGates()

    if (this.scene) {
      this.scene.add(this.cityWalls)
    }
  }

  /**
   * 创建城墙垛口
   */
  private createBattlements(wall: THREE.Mesh, rotation: number): void {
    const battlementMaterial = new THREE.MeshLambertMaterial({
      color: 0x7a6344
    })

    for (let i = -40; i <= 40; i += 8) {
      const battlementGeometry = new THREE.BoxGeometry(3, 3, 1)
      const battlement = new THREE.Mesh(battlementGeometry, battlementMaterial)
      
      if (rotation === 0) {
        battlement.position.set(i, 16.5, wall.position.z)
      } else {
        battlement.position.set(wall.position.x, 16.5, i)
      }
      
      battlement.castShadow = true
      this.cityWalls!.add(battlement)
    }
  }

  /**
   * 创建城门
   */
  private createCityGates(): void {
    const gateMaterial = new THREE.MeshLambertMaterial({
      color: 0x654321
    })

    // 南门（主入口）
    const gateGeometry = new THREE.BoxGeometry(12, 12, 4)
    const gate = new THREE.Mesh(gateGeometry, gateMaterial)
    gate.position.set(0, 6, -50)
    gate.castShadow = true
    
    this.cityWalls!.add(gate)

    // 门楼
    const gateHouseGeometry = new THREE.BoxGeometry(16, 8, 6)
    const gateHouse = new THREE.Mesh(gateHouseGeometry, gateMaterial)
    gateHouse.position.set(0, 16, -50)
    gateHouse.castShadow = true
    
    this.cityWalls!.add(gateHouse)
  }

  /**
   * 创建建筑群
   */
  private createBuildings(): void {
    // 中央塔楼
    this.createCentralTower()
    
    // 住宅区
    this.createResidentialArea()
    
    // 古桥
    this.createAncientBridge()
    
    // 花园
    this.createGarden()
  }

  /**
   * 创建中央塔楼
   */
  private createCentralTower(): void {
    const towerGroup = new THREE.Group()
    
    const towerMaterial = new THREE.MeshLambertMaterial({
      color: 0x8b7355
    })

    // 塔基
    const baseGeometry = new THREE.CylinderGeometry(8, 10, 5, 8)
    const base = new THREE.Mesh(baseGeometry, towerMaterial)
    base.position.y = 2.5
    base.castShadow = true
    towerGroup.add(base)

    // 塔身
    const towerGeometry = new THREE.CylinderGeometry(6, 7, 20, 8)
    const tower = new THREE.Mesh(towerGeometry, towerMaterial)
    tower.position.y = 15
    tower.castShadow = true
    towerGroup.add(tower)

    // 塔顶
    const roofGeometry = new THREE.ConeGeometry(8, 8, 8)
    const roofMaterial = new THREE.MeshLambertMaterial({
      color: 0x654321
    })
    const roof = new THREE.Mesh(roofGeometry, roofMaterial)
    roof.position.y = 29
    roof.castShadow = true
    towerGroup.add(roof)

    towerGroup.position.set(-20, 0, -10)
    this.buildings.push(towerGroup)
    
    if (this.scene) {
      this.scene.add(towerGroup)
    }
  }

  /**
   * 创建住宅区
   */
  private createResidentialArea(): void {
    const houseMaterial = new THREE.MeshLambertMaterial({
      color: 0x9b8b7a
    })
    
    const roofMaterial = new THREE.MeshLambertMaterial({
      color: 0x654321
    })

    const housePositions = [
      { x: 15, z: 15 },
      { x: 25, z: 10 },
      { x: 20, z: 25 },
      { x: -15, z: 15 },
      { x: -25, z: 20 },
      { x: -10, z: 25 }
    ]

    housePositions.forEach(pos => {
      const houseGroup = new THREE.Group()
      
      // 房屋主体
      const houseGeometry = new THREE.BoxGeometry(
        4 + Math.random() * 2,
        3 + Math.random() * 2,
        4 + Math.random() * 2
      )
      const house = new THREE.Mesh(houseGeometry, houseMaterial)
      house.position.y = house.geometry.parameters.height / 2
      house.castShadow = true
      house.receiveShadow = true
      houseGroup.add(house)

      // 屋顶
      const roofGeometry = new THREE.ConeGeometry(
        house.geometry.parameters.width * 0.8,
        2,
        4
      )
      const roof = new THREE.Mesh(roofGeometry, roofMaterial)
      roof.position.y = house.geometry.parameters.height + 1
      roof.rotation.y = Math.PI / 4
      roof.castShadow = true
      houseGroup.add(roof)

      houseGroup.position.set(pos.x, 0, pos.z)
      this.buildings.push(houseGroup)
      
      if (this.scene) {
        this.scene.add(houseGroup)
      }
    })
  }

  /**
   * 创建古桥
   */
  private createAncientBridge(): void {
    const bridgeGroup = new THREE.Group()
    
    const bridgeMaterial = new THREE.MeshLambertMaterial({
      color: 0x8b7355
    })

    // 桥面
    const bridgeGeometry = new THREE.BoxGeometry(20, 1, 4)
    const bridge = new THREE.Mesh(bridgeGeometry, bridgeMaterial)
    bridge.position.y = 2
    bridge.castShadow = true
    bridgeGroup.add(bridge)

    // 桥墩
    for (let i = -8; i <= 8; i += 8) {
      const pillarGeometry = new THREE.CylinderGeometry(0.8, 1, 4)
      const pillar = new THREE.Mesh(pillarGeometry, bridgeMaterial)
      pillar.position.set(i, 0, 0)
      pillar.castShadow = true
      bridgeGroup.add(pillar)
    }

    bridgeGroup.position.set(15, 0, -15)
    this.buildings.push(bridgeGroup)
    
    if (this.scene) {
      this.scene.add(bridgeGroup)
    }
  }

  /**
   * 创建花园
   */
  private createGarden(): void {
    const gardenGroup = new THREE.Group()
    
    // 创建树木
    for (let i = 0; i < 8; i++) {
      const tree = this.createTree()
      tree.position.set(
        (Math.random() - 0.5) * 15,
        0,
        (Math.random() - 0.5) * 15
      )
      gardenGroup.add(tree)
    }

    gardenGroup.position.set(20, 0, 15)
    this.buildings.push(gardenGroup)
    
    if (this.scene) {
      this.scene.add(gardenGroup)
    }
  }

  /**
   * 创建树木
   */
  private createTree(): THREE.Group {
    const treeGroup = new THREE.Group()
    
    // 树干
    const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.5, 4)
    const trunkMaterial = new THREE.MeshLambertMaterial({
      color: 0x8b4513
    })
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial)
    trunk.position.y = 2
    trunk.castShadow = true
    treeGroup.add(trunk)

    // 树冠
    const crownGeometry = new THREE.SphereGeometry(2 + Math.random())
    const crownMaterial = new THREE.MeshLambertMaterial({
      color: 0x228b22
    })
    const crown = new THREE.Mesh(crownGeometry, crownMaterial)
    crown.position.y = 5
    crown.castShadow = true
    treeGroup.add(crown)

    return treeGroup
  }

  /**
   * 创建装饰元素
   */
  private createDecorations(): void {
    // 创建石头装饰
    for (let i = 0; i < 20; i++) {
      const stone = this.createStone()
      stone.position.set(
        (Math.random() - 0.5) * 80,
        0,
        (Math.random() - 0.5) * 80
      )
      
      if (this.scene) {
        this.scene.add(stone)
      }
    }
  }

  /**
   * 创建石头
   */
  private createStone(): THREE.Mesh {
    const stoneGeometry = new THREE.SphereGeometry(
      0.5 + Math.random() * 0.5,
      6,
      4
    )
    const stoneMaterial = new THREE.MeshLambertMaterial({
      color: 0x696969
    })
    
    const stone = new THREE.Mesh(stoneGeometry, stoneMaterial)
    stone.scale.y = 0.5 + Math.random() * 0.3
    stone.castShadow = true
    stone.receiveShadow = true
    
    return stone
  }

  /**
   * 销毁城市资源
   */
  dispose(): void {
    this.buildings.forEach(building => {
      building.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose())
          } else {
            object.material.dispose()
          }
        }
      })
    })
    
    this.buildings = []
    
    if (this.ground) {
      this.ground.geometry.dispose()
      if (Array.isArray(this.ground.material)) {
        this.ground.material.forEach(material => material.dispose())
      } else {
        this.ground.material.dispose()
      }
    }
    
    if (this.cityWalls) {
      this.cityWalls.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose())
          } else {
            object.material.dispose()
          }
        }
      })
    }
  }
}
