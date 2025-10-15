/**
 * 3D UK Map Component
 * Three.js/Cesium visualization of UK geography with crisis overlays
 */

import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import type { CriticalInfrastructure } from '../../lib/api/ordnance-survey'
import type { MetOfficeWarning } from '../../lib/api/met-office'

interface UKMap3DProps {
  width?: number
  height?: number
  infrastructure?: CriticalInfrastructure[]
  weatherWarnings?: MetOfficeWarning[]
  onLocationClick?: (lat: number, lng: number) => void
}

export const UKMap3D: React.FC<UKMap3DProps> = ({
  width = 1200,
  height = 800,
  infrastructure = [],
  weatherWarnings = [],
  onLocationClick
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const controlsRef = useRef<OrbitControls | null>(null)

  const [viewMode, setViewMode] = useState<'satellite' | 'political' | 'topographic'>('political')
  const [showInfrastructure, setShowInfrastructure] = useState(true)
  const [showWeather, setShowWeather] = useState(true)

  useEffect(() => {
    if (!containerRef.current) return

    // Initialize Three.js scene
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x0a0e1a)
    sceneRef.current = scene

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      60,
      width / height,
      0.1,
      1000
    )
    camera.position.set(0, 15, 25)
    cameraRef.current = camera

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(window.devicePixelRatio)
    containerRef.current.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.minDistance = 10
    controls.maxDistance = 100
    controlsRef.current = controls

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(50, 50, 50)
    scene.add(directionalLight)

    // Create UK terrain base
    createUKTerrain(scene)

    // Add grid
    const gridHelper = new THREE.GridHelper(50, 50, 0x1e3a5f, 0x0f1f3f)
    scene.add(gridHelper)

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    // Cleanup
    return () => {
      renderer.dispose()
      containerRef.current?.removeChild(renderer.domElement)
    }
  }, [width, height])

  // Update infrastructure markers
  useEffect(() => {
    if (!sceneRef.current || !showInfrastructure) return

    // Remove old infrastructure markers
    sceneRef.current.children = sceneRef.current.children.filter(
      child => !child.userData.isInfrastructure
    )

    // Add new infrastructure markers
    infrastructure.forEach(infra => {
      const marker = createInfrastructureMarker(infra)
      marker.userData.isInfrastructure = true
      sceneRef.current!.add(marker)
    })
  }, [infrastructure, showInfrastructure])

  // Update weather overlays
  useEffect(() => {
    if (!sceneRef.current || !showWeather) return

    // Remove old weather overlays
    sceneRef.current.children = sceneRef.current.children.filter(
      child => !child.userData.isWeatherOverlay
    )

    // Add new weather overlays
    weatherWarnings.forEach(warning => {
      const overlay = createWeatherOverlay(warning)
      overlay.userData.isWeatherOverlay = true
      sceneRef.current!.add(overlay)
    })
  }, [weatherWarnings, showWeather])

  function createUKTerrain(scene: THREE.Scene) {
    // Simplified UK shape (mainland outline)
    const ukShape = new THREE.Shape()

    // UK mainland approximate outline (simplified)
    ukShape.moveTo(-2, 10) // Scotland top
    ukShape.lineTo(-1, 8)
    ukShape.lineTo(-3, 6)
    ukShape.lineTo(-4, 4) // Scotland west
    ukShape.lineTo(-3, 2)
    ukShape.lineTo(-2, 0) // Northern England
    ukShape.lineTo(-1, -2)
    ukShape.lineTo(1, -4) // Eastern England
    ukShape.lineTo(0, -6) // Southeast
    ukShape.lineTo(-2, -7) // Southwest
    ukShape.lineTo(-4, -5) // Wales
    ukShape.lineTo(-3, -2)
    ukShape.lineTo(-3, 2)
    ukShape.lineTo(-2, 10) // Back to Scotland

    // Extrude geometry for 3D terrain
    const extrudeSettings = {
      depth: 0.5,
      bevelEnabled: true,
      bevelThickness: 0.2,
      bevelSize: 0.1,
      bevelSegments: 3
    }

    const geometry = new THREE.ExtrudeGeometry(ukShape, extrudeSettings)

    // Material based on view mode
    let material: THREE.Material
    switch (viewMode) {
      case 'satellite':
        material = new THREE.MeshStandardMaterial({
          color: 0x2d5a3a,
          roughness: 0.8,
          metalness: 0.2
        })
        break
      case 'topographic':
        material = new THREE.MeshStandardMaterial({
          color: 0x8b7355,
          roughness: 0.9,
          metalness: 0.1
        })
        break
      default: // political
        material = new THREE.MeshStandardMaterial({
          color: 0x1e3a5f,
          roughness: 0.7,
          metalness: 0.3
        })
    }

    const mesh = new THREE.Mesh(geometry, material)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(0, 0, 0)
    scene.add(mesh)

    // Add coastline highlight
    const edges = new THREE.EdgesGeometry(geometry)
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x4a90e2, linewidth: 2 })
    const coastline = new THREE.LineSegments(edges, lineMaterial)
    coastline.rotation.x = -Math.PI / 2
    coastline.position.set(0, 0.1, 0)
    scene.add(coastline)
  }

  function createInfrastructureMarker(infra: CriticalInfrastructure): THREE.Group {
    const group = new THREE.Group()

    // Convert lat/lng to 3D position (simplified projection)
    const x = (infra.location.lng + 2) * 2
    const z = (infra.location.lat - 54) * 2

    // Marker color based on criticality
    let color: number
    switch (infra.criticality) {
      case 'critical':
        color = 0xdc2626
        break
      case 'high':
        color = 0xf59e0b
        break
      case 'medium':
        color = 0x3b82f6
        break
      default:
        color = 0x10b981
    }

    // Marker geometry
    const height = infra.criticality === 'critical' ? 2 : 1.5
    const geometry = new THREE.CylinderGeometry(0.2, 0.2, height, 8)
    const material = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.3
    })
    const cylinder = new THREE.Mesh(geometry, material)
    cylinder.position.set(x, height / 2, z)

    // Pulsing animation for critical infrastructure
    if (infra.status === 'offline' || infra.status === 'emergency') {
      const pulse = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 16, 16),
        new THREE.MeshBasicMaterial({
          color: 0xff0000,
          transparent: true,
          opacity: 0.5
        })
      )
      pulse.position.set(x, height, z)
      group.add(pulse)

      // Animate pulse (would need animation loop integration)
    }

    group.add(cylinder)

    // Label
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')!
    canvas.width = 256
    canvas.height = 64
    context.fillStyle = 'rgba(0, 0, 0, 0.7)'
    context.fillRect(0, 0, 256, 64)
    context.fillStyle = 'white'
    context.font = '16px Arial'
    context.fillText(infra.name, 10, 35)

    const texture = new THREE.CanvasTexture(canvas)
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture })
    const sprite = new THREE.Sprite(spriteMaterial)
    sprite.position.set(x, height + 1, z)
    sprite.scale.set(2, 0.5, 1)
    group.add(sprite)

    return group
  }

  function createWeatherOverlay(warning: MetOfficeWarning): THREE.Group {
    const group = new THREE.Group()

    // Get warning geometry
    const coords = warning.geometry.coordinates[0]
    if (!coords) return group

    // Create warning zone overlay
    const points: THREE.Vector3[] = []
    coords.forEach(([lng, lat]) => {
      const x = (lng + 2) * 2
      const z = (lat - 54) * 2
      points.push(new THREE.Vector3(x, 0.2, z))
    })

    // Color based on warning level
    let color: number
    let opacity: number
    switch (warning.level) {
      case 4:
        color = 0x991b1b
        opacity = 0.7
        break
      case 3:
        color = 0xdc2626
        opacity = 0.6
        break
      case 2:
        color = 0xf59e0b
        opacity = 0.5
        break
      default:
        color = 0xfbbf24
        opacity = 0.4
    }

    // Create overlay mesh
    const shape = new THREE.Shape()
    points.forEach((point, index) => {
      if (index === 0) {
        shape.moveTo(point.x, point.z)
      } else {
        shape.lineTo(point.x, point.z)
      }
    })

    const geometry = new THREE.ShapeGeometry(shape)
    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      side: THREE.DoubleSide
    })

    const mesh = new THREE.Mesh(geometry, material)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = 0.2
    group.add(mesh)

    return group
  }

  return (
    <div className="uk-map-3d-container">
      {/* Control Panel */}
      <div className="map-controls">
        <div className="control-group">
          <label>View Mode:</label>
          <select value={viewMode} onChange={e => setViewMode(e.target.value as any)}>
            <option value="political">Political</option>
            <option value="satellite">Satellite</option>
            <option value="topographic">Topographic</option>
          </select>
        </div>

        <div className="control-group">
          <label>
            <input
              type="checkbox"
              checked={showInfrastructure}
              onChange={e => setShowInfrastructure(e.target.checked)}
            />
            Show Infrastructure
          </label>
        </div>

        <div className="control-group">
          <label>
            <input
              type="checkbox"
              checked={showWeather}
              onChange={e => setShowWeather(e.target.checked)}
            />
            Show Weather Warnings
          </label>
        </div>

        <div className="control-group">
          <button onClick={() => {
            if (cameraRef.current && controlsRef.current) {
              cameraRef.current.position.set(0, 15, 25)
              controlsRef.current.target.set(0, 0, 0)
            }
          }}>
            Reset View
          </button>
        </div>
      </div>

      {/* 3D Canvas Container */}
      <div ref={containerRef} className="map-canvas" />

      {/* Legend */}
      <div className="map-legend">
        <h4>Infrastructure Criticality</h4>
        <div className="legend-item">
          <span className="legend-color critical"></span> Critical
        </div>
        <div className="legend-item">
          <span className="legend-color high"></span> High
        </div>
        <div className="legend-item">
          <span className="legend-color medium"></span> Medium
        </div>
        <div className="legend-item">
          <span className="legend-color low"></span> Low
        </div>

        <h4 style={{ marginTop: '16px' }}>Weather Warnings</h4>
        <div className="legend-item">
          <span className="legend-color weather-red"></span> Red (Level 3-4)
        </div>
        <div className="legend-item">
          <span className="legend-color weather-amber"></span> Amber (Level 2)
        </div>
        <div className="legend-item">
          <span className="legend-color weather-yellow"></span> Yellow (Level 1)
        </div>
      </div>

      <style jsx>{`
        .uk-map-3d-container {
          position: relative;
          width: 100%;
          height: 100%;
        }

        .map-controls {
          position: absolute;
          top: 20px;
          left: 20px;
          background: rgba(0, 0, 0, 0.8);
          padding: 16px;
          border-radius: 8px;
          z-index: 10;
          min-width: 200px;
        }

        .control-group {
          margin-bottom: 12px;
        }

        .control-group label {
          display: block;
          color: white;
          font-size: 13px;
          margin-bottom: 4px;
        }

        .control-group select,
        .control-group button {
          width: 100%;
          padding: 6px 10px;
          border-radius: 4px;
          border: 1px solid #4a5568;
          background: #2d3748;
          color: white;
          font-size: 13px;
        }

        .control-group button {
          cursor: pointer;
          background: #3b82f6;
          border: none;
        }

        .control-group button:hover {
          background: #2563eb;
        }

        .map-canvas {
          width: 100%;
          height: 100%;
        }

        .map-legend {
          position: absolute;
          bottom: 20px;
          right: 20px;
          background: rgba(0, 0, 0, 0.8);
          padding: 16px;
          border-radius: 8px;
          z-index: 10;
          min-width: 180px;
        }

        .map-legend h4 {
          margin: 0 0 8px 0;
          color: white;
          font-size: 13px;
          font-weight: 600;
        }

        .legend-item {
          display: flex;
          align-items: center;
          margin-bottom: 6px;
          color: white;
          font-size: 12px;
        }

        .legend-color {
          width: 20px;
          height: 12px;
          border-radius: 3px;
          margin-right: 8px;
        }

        .legend-color.critical {
          background: #dc2626;
        }

        .legend-color.high {
          background: #f59e0b;
        }

        .legend-color.medium {
          background: #3b82f6;
        }

        .legend-color.low {
          background: #10b981;
        }

        .legend-color.weather-red {
          background: #dc2626;
        }

        .legend-color.weather-amber {
          background: #f59e0b;
        }

        .legend-color.weather-yellow {
          background: #fbbf24;
        }
      `}</style>
    </div>
  )
}
