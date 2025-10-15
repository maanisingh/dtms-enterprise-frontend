/**
 * D3.js Network Cascade Visualization
 * Interactive infrastructure dependency graph with cascade failure simulation
 */

import React, { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import type { CriticalInfrastructure } from '../../lib/api/ordnance-survey'

interface CascadeNode extends d3.SimulationNodeDatum {
  id: string
  name: string
  type: string
  criticality: 'low' | 'medium' | 'high' | 'critical'
  status: 'operational' | 'degraded' | 'offline' | 'emergency'
  populationServed: number
  dependencies: string[]
  x?: number
  y?: number
}

interface CascadeLink extends d3.SimulationLinkDatum<CascadeNode> {
  source: string | CascadeNode
  target: string | CascadeNode
  strength: number
}

interface CascadeNetworkVisualizationProps {
  infrastructure: CriticalInfrastructure[]
  width?: number
  height?: number
  onNodeClick?: (node: CascadeNode) => void
  simulateFailure?: string | null
}

export const CascadeNetworkVisualization: React.FC<CascadeNetworkVisualizationProps> = ({
  infrastructure,
  width = 1200,
  height = 800,
  onNodeClick,
  simulateFailure
}) => {
  const svgRef = useRef<SVGSVGElement>(null)
  const [selectedNode, setSelectedNode] = useState<CascadeNode | null>(null)
  const [failedNodes, setFailedNodes] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!svgRef.current || infrastructure.length === 0) return

    // Clear previous visualization
    d3.select(svgRef.current).selectAll('*').remove()

    // Transform infrastructure to graph nodes
    const nodes: CascadeNode[] = infrastructure.map(infra => ({
      id: infra.id,
      name: infra.name,
      type: infra.type,
      criticality: infra.criticality,
      status: infra.status,
      populationServed: infra.population_served || 0,
      dependencies: infra.dependencies
    }))

    // Create links from dependencies
    const links: CascadeLink[] = []
    infrastructure.forEach(infra => {
      infra.dependencies.forEach(depId => {
        if (infrastructure.find(i => i.id === depId)) {
          links.push({
            source: infra.id,
            target: depId,
            strength: infra.criticality === 'critical' ? 1 : 0.5
          })
        }
      })
    })

    // Create SVG
    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', [0, 0, width, height])

    // Add zoom behavior
    const g = svg.append('g')

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform)
      })

    svg.call(zoom as any)

    // Color scales
    const criticalityColor = d3.scaleOrdinal<string>()
      .domain(['low', 'medium', 'high', 'critical'])
      .range(['#10b981', '#f59e0b', '#ef4444', '#991b1b'])

    const statusColor = d3.scaleOrdinal<string>()
      .domain(['operational', 'degraded', 'offline', 'emergency'])
      .range(['#10b981', '#f59e0b', '#ef4444', '#dc2626'])

    // Create force simulation
    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink<CascadeNode, CascadeLink>(links)
        .id(d => d.id)
        .distance(150)
        .strength(d => d.strength))
      .force('charge', d3.forceManyBody().strength(-800))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(50))

    // Create arrow markers for directed links
    svg.append('defs').selectAll('marker')
      .data(['dependency', 'cascade'])
      .join('marker')
      .attr('id', d => `arrow-${d}`)
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 25)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('fill', d => d === 'cascade' ? '#dc2626' : '#64748b')
      .attr('d', 'M0,-5L10,0L0,5')

    // Create links
    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', '#64748b')
      .attr('stroke-width', d => d.strength * 3)
      .attr('stroke-opacity', 0.6)
      .attr('marker-end', 'url(#arrow-dependency)')

    // Create node groups
    const node = g.append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .attr('cursor', 'pointer')
      .call(d3.drag<SVGGElement, CascadeNode>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended) as any)

    // Add node circles
    node.append('circle')
      .attr('r', d => {
        // Size based on population served
        const baseSize = 15
        const populationFactor = Math.sqrt(d.populationServed / 100000)
        return Math.min(40, baseSize + populationFactor * 5)
      })
      .attr('fill', d => criticalityColor(d.criticality))
      .attr('stroke', d => statusColor(d.status))
      .attr('stroke-width', 3)
      .attr('opacity', 0.9)

    // Add node labels
    node.append('text')
      .text(d => d.name)
      .attr('x', 0)
      .attr('y', -25)
      .attr('text-anchor', 'middle')
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .attr('fill', '#1e293b')
      .attr('pointer-events', 'none')

    // Add population indicator
    node.append('text')
      .text(d => `${(d.populationServed / 1000).toFixed(0)}K`)
      .attr('x', 0)
      .attr('y', 5)
      .attr('text-anchor', 'middle')
      .attr('font-size', '9px')
      .attr('fill', 'white')
      .attr('pointer-events', 'none')

    // Node interactions
    node.on('click', (event, d) => {
      setSelectedNode(d)
      if (onNodeClick) {
        onNodeClick(d)
      }
    })

    node.on('mouseover', (event, d) => {
      // Highlight node and its connections
      node.attr('opacity', n => n === d || d.dependencies.includes(n.id) ? 1 : 0.3)
      link.attr('opacity', l =>
        (typeof l.source !== 'string' && l.source.id === d.id) ||
        (typeof l.target !== 'string' && l.target.id === d.id) ? 1 : 0.1
      )

      // Show tooltip
      showTooltip(event, d)
    })

    node.on('mouseout', () => {
      node.attr('opacity', 1)
      link.attr('opacity', 0.6)
      hideTooltip()
    })

    // Update positions on simulation tick
    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as CascadeNode).x!)
        .attr('y1', d => (d.source as CascadeNode).y!)
        .attr('x2', d => (d.target as CascadeNode).x!)
        .attr('y2', d => (d.target as CascadeNode).y!)

      node.attr('transform', d => `translate(${d.x},${d.y})`)
    })

    // Drag functions
    function dragstarted(event: any, d: CascadeNode) {
      if (!event.active) simulation.alphaTarget(0.3).restart()
      d.fx = d.x
      d.fy = d.y
    }

    function dragged(event: any, d: CascadeNode) {
      d.fx = event.x
      d.fy = event.y
    }

    function dragended(event: any, d: CascadeNode) {
      if (!event.active) simulation.alphaTarget(0)
      d.fx = null
      d.fy = null
    }

    // Tooltip functions
    function showTooltip(event: any, d: CascadeNode) {
      const tooltip = d3.select('body')
        .append('div')
        .attr('class', 'cascade-tooltip')
        .style('position', 'absolute')
        .style('background', 'rgba(0, 0, 0, 0.9)')
        .style('color', 'white')
        .style('padding', '12px')
        .style('border-radius', '8px')
        .style('font-size', '12px')
        .style('pointer-events', 'none')
        .style('z-index', '1000')
        .html(`
          <strong>${d.name}</strong><br/>
          Type: ${d.type}<br/>
          Criticality: ${d.criticality}<br/>
          Status: ${d.status}<br/>
          Population Served: ${d.populationServed.toLocaleString()}<br/>
          Dependencies: ${d.dependencies.length}
        `)

      tooltip
        .style('left', `${event.pageX + 10}px`)
        .style('top', `${event.pageY - 10}px`)
    }

    function hideTooltip() {
      d3.selectAll('.cascade-tooltip').remove()
    }

    // Cleanup
    return () => {
      simulation.stop()
      d3.selectAll('.cascade-tooltip').remove()
    }
  }, [infrastructure, width, height, onNodeClick])

  // Cascade failure simulation
  useEffect(() => {
    if (!simulateFailure) {
      setFailedNodes(new Set())
      return
    }

    // Find all nodes that depend on the failed node
    const failed = new Set<string>([simulateFailure])
    const queue = [simulateFailure]

    while (queue.length > 0) {
      const currentId = queue.shift()!

      infrastructure.forEach(infra => {
        if (infra.dependencies.includes(currentId) && !failed.has(infra.id)) {
          failed.add(infra.id)
          queue.push(infra.id)
        }
      })
    }

    setFailedNodes(failed)

    // Visual cascade animation
    const svg = d3.select(svgRef.current)
    const nodes = svg.selectAll('circle')

    nodes.each(function(d: any) {
      if (failed.has(d.id)) {
        d3.select(this)
          .transition()
          .duration(500)
          .attr('fill', '#dc2626')
          .attr('stroke', '#991b1b')
      }
    })
  }, [simulateFailure, infrastructure])

  return (
    <div className="cascade-network-container">
      <svg ref={svgRef} className="cascade-network-svg" />

      {selectedNode && (
        <div className="cascade-info-panel">
          <h3>{selectedNode.name}</h3>
          <p>Type: {selectedNode.type}</p>
          <p>Criticality: {selectedNode.criticality}</p>
          <p>Status: {selectedNode.status}</p>
          <p>Population Served: {selectedNode.populationServed.toLocaleString()}</p>
          <p>Dependencies: {selectedNode.dependencies.length}</p>
        </div>
      )}

      {failedNodes.size > 0 && (
        <div className="cascade-alert">
          <strong>Cascade Failure Detected</strong>
          <p>{failedNodes.size} infrastructure nodes affected</p>
          <p>Population at risk: {
            infrastructure
              .filter(i => failedNodes.has(i.id))
              .reduce((sum, i) => sum + (i.population_served || 0), 0)
              .toLocaleString()
          }</p>
        </div>
      )}

      <style jsx>{`
        .cascade-network-container {
          position: relative;
          width: 100%;
          height: 100%;
        }

        .cascade-network-svg {
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: #f8fafc;
        }

        .cascade-info-panel {
          position: absolute;
          top: 20px;
          right: 20px;
          background: white;
          padding: 16px;
          border-radius: 8px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          min-width: 250px;
        }

        .cascade-info-panel h3 {
          margin: 0 0 12px 0;
          font-size: 16px;
          font-weight: 600;
        }

        .cascade-info-panel p {
          margin: 6px 0;
          font-size: 14px;
          color: #64748b;
        }

        .cascade-alert {
          position: absolute;
          bottom: 20px;
          left: 20px;
          background: #fee2e2;
          border: 2px solid #dc2626;
          padding: 16px;
          border-radius: 8px;
          min-width: 300px;
        }

        .cascade-alert strong {
          display: block;
          color: #991b1b;
          margin-bottom: 8px;
          font-size: 14px;
        }

        .cascade-alert p {
          margin: 4px 0;
          font-size: 13px;
          color: #7f1d1d;
        }
      `}</style>
    </div>
  )
}
