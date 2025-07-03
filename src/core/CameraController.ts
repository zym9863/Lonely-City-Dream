/**
 * 相机控制器
 * 负责处理用户输入和相机移动
 */

import * as THREE from 'three'

export class CameraController {
  private camera: THREE.PerspectiveCamera | null = null
  private moveSpeed = 10
  private rotateSpeed = 0.002
  private isLocked = false

  // 移动状态
  private moveState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    up: false,
    down: false
  }

  // 鼠标状态
  private mouseState = {
    isDown: false,
    lastX: 0,
    lastY: 0
  }

  // 相机初始位置
  private initialPosition = new THREE.Vector3(0, 10, 30)
  private initialTarget = new THREE.Vector3(0, 0, 0)

  // 当前目标点
  private target = new THREE.Vector3()
  private phi = 0 // 垂直角度
  private theta = 0 // 水平角度

  constructor() {
    this.setupEventListeners()
  }

  /**
   * 初始化相机控制器
   */
  init(camera: THREE.PerspectiveCamera): void {
    this.camera = camera
    this.reset()
  }

  /**
   * 设置事件监听器
   */
  private setupEventListeners(): void {
    // 鼠标事件
    document.addEventListener('mousedown', this.onMouseDown.bind(this))
    document.addEventListener('mousemove', this.onMouseMove.bind(this))
    document.addEventListener('mouseup', this.onMouseUp.bind(this))
    document.addEventListener('wheel', this.onMouseWheel.bind(this))

    // 键盘事件
    document.addEventListener('keydown', this.onKeyDown.bind(this))
    document.addEventListener('keyup', this.onKeyUp.bind(this))

    // 阻止右键菜单
    document.addEventListener('contextmenu', (e) => e.preventDefault())
  }

  /**
   * 鼠标按下事件
   */
  private onMouseDown(event: MouseEvent): void {
    if (event.button === 0) { // 左键
      this.mouseState.isDown = true
      this.mouseState.lastX = event.clientX
      this.mouseState.lastY = event.clientY
      document.body.style.cursor = 'grabbing'
    }
  }

  /**
   * 鼠标移动事件
   */
  private onMouseMove(event: MouseEvent): void {
    if (!this.mouseState.isDown || this.isLocked) return

    const deltaX = event.clientX - this.mouseState.lastX
    const deltaY = event.clientY - this.mouseState.lastY

    this.theta -= deltaX * this.rotateSpeed
    this.phi -= deltaY * this.rotateSpeed

    // 限制垂直角度
    this.phi = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, this.phi))

    this.mouseState.lastX = event.clientX
    this.mouseState.lastY = event.clientY
  }

  /**
   * 鼠标释放事件
   */
  private onMouseUp(): void {
    this.mouseState.isDown = false
    document.body.style.cursor = 'default'
  }

  /**
   * 鼠标滚轮事件
   */
  private onMouseWheel(event: WheelEvent): void {
    if (this.isLocked || !this.camera) return

    const direction = new THREE.Vector3()
    this.camera.getWorldDirection(direction)
    
    const distance = event.deltaY * 0.01
    this.camera.position.add(direction.multiplyScalar(distance))
  }

  /**
   * 键盘按下事件
   */
  onKeyDown(event: KeyboardEvent): void {
    if (this.isLocked) return

    switch (event.code) {
      case 'KeyW':
      case 'ArrowUp':
        this.moveState.forward = true
        break
      case 'KeyS':
      case 'ArrowDown':
        this.moveState.backward = true
        break
      case 'KeyA':
      case 'ArrowLeft':
        this.moveState.left = true
        break
      case 'KeyD':
      case 'ArrowRight':
        this.moveState.right = true
        break
      case 'KeyQ':
        this.moveState.up = true
        break
      case 'KeyE':
        this.moveState.down = true
        break
      case 'KeyR':
        this.reset()
        break
    }
  }

  /**
   * 键盘释放事件
   */
  private onKeyUp(event: KeyboardEvent): void {
    switch (event.code) {
      case 'KeyW':
      case 'ArrowUp':
        this.moveState.forward = false
        break
      case 'KeyS':
      case 'ArrowDown':
        this.moveState.backward = false
        break
      case 'KeyA':
      case 'ArrowLeft':
        this.moveState.left = false
        break
      case 'KeyD':
      case 'ArrowRight':
        this.moveState.right = false
        break
      case 'KeyQ':
        this.moveState.up = false
        break
      case 'KeyE':
        this.moveState.down = false
        break
    }
  }

  /**
   * 更新相机位置
   */
  update(): void {
    if (!this.camera || this.isLocked) return

    const deltaTime = 0.016 // 假设60fps
    const moveDistance = this.moveSpeed * deltaTime

    // 计算移动方向
    const direction = new THREE.Vector3()
    const right = new THREE.Vector3()
    const up = new THREE.Vector3(0, 1, 0)

    this.camera.getWorldDirection(direction)
    right.crossVectors(direction, up).normalize()

    // 应用移动
    if (this.moveState.forward) {
      this.camera.position.add(direction.clone().multiplyScalar(moveDistance))
    }
    if (this.moveState.backward) {
      this.camera.position.add(direction.clone().multiplyScalar(-moveDistance))
    }
    if (this.moveState.left) {
      this.camera.position.add(right.clone().multiplyScalar(-moveDistance))
    }
    if (this.moveState.right) {
      this.camera.position.add(right.clone().multiplyScalar(moveDistance))
    }
    if (this.moveState.up) {
      this.camera.position.y += moveDistance
    }
    if (this.moveState.down) {
      this.camera.position.y -= moveDistance
    }

    // 更新相机朝向
    this.updateCameraRotation()
  }

  /**
   * 更新相机旋转
   */
  private updateCameraRotation(): void {
    if (!this.camera) return

    // 计算目标点
    const spherical = new THREE.Spherical(1, this.phi, this.theta)
    const targetDirection = new THREE.Vector3().setFromSpherical(spherical)
    
    this.target.copy(this.camera.position).add(targetDirection)
    this.camera.lookAt(this.target)
  }

  /**
   * 重置相机位置
   */
  reset(): void {
    if (!this.camera) return

    this.camera.position.copy(this.initialPosition)
    this.camera.lookAt(this.initialTarget)
    
    this.phi = 0
    this.theta = 0
    
    // 重置移动状态
    Object.keys(this.moveState).forEach(key => {
      this.moveState[key as keyof typeof this.moveState] = false
    })
  }

  /**
   * 获取相机位置
   */
  getPosition(): THREE.Vector3 {
    return this.camera ? this.camera.position.clone() : new THREE.Vector3()
  }

  /**
   * 设置相机位置
   */
  setPosition(position: THREE.Vector3): void {
    if (this.camera) {
      this.camera.position.copy(position)
    }
  }

  /**
   * 锁定/解锁相机控制
   */
  setLocked(locked: boolean): void {
    this.isLocked = locked
  }

  /**
   * 设置移动速度
   */
  setMoveSpeed(speed: number): void {
    this.moveSpeed = speed
  }

  /**
   * 处理键盘事件（供外部调用）
   */
  handleKeyDown(event: KeyboardEvent): void {
    this.onKeyDown(event)
  }
}
