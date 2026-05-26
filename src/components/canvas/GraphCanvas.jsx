import { useRef, useEffect } from 'react'
import { useForceLayout } from './useForceLayout'
import { STATUS_STYLES, DEFAULT_STYLE, ACTIVE_EDGE_COLOR } from '../../utils/nodeStyles.js'

const NODE_RADIUS = 20

export default function GraphCanvas({ nodes, edges, isDirected, forcesEnabled, nodeStatuses = {}, activeEdge }) {
    const canvasRef = useRef(null)
    const stateRef = useRef({ nodes: [], edges: [], draggingNode: null, nodeStatuses: {} })
    const animFrameRef = useRef(null)

    useEffect(() => {
        stateRef.current.nodes = nodes.map(n => ({ ...n }))
        stateRef.current.edges = edges
    }, [nodes, edges])

    useEffect(() => {
        stateRef.current.nodeStatuses = nodeStatuses
    }, [nodeStatuses])

    useEffect(() => {
        stateRef.current.activeEdge = activeEdge
    }, [activeEdge])

    const { applyForces } = useForceLayout(stateRef)

    // Перетягування вершин
    useEffect(() => {
        const canvas = canvasRef.current
        let draggingNode = null, offsetX = 0, offsetY = 0

        const onMouseDown = (e) => {
            const { x, y } = getPos(canvas, e)
            draggingNode = stateRef.current.nodes.find(n => {
                const dx = x - n.x, dy = y - n.y
                return dx*dx + dy*dy < NODE_RADIUS * NODE_RADIUS
            }) ?? null
            if (draggingNode) {
                offsetX = x - draggingNode.x
                offsetY = y - draggingNode.y
                draggingNode.vx = 0
                draggingNode.vy = 0
                stateRef.current.draggingNode = draggingNode
            }
        }

        const onMouseMove = (e) => {
            if (!draggingNode) return
            const { x, y } = getPos(canvas, e)
            draggingNode.x = x - offsetX
            draggingNode.y = y - offsetY
        }

        const onMouseUp = () => {
            stateRef.current.draggingNode = null
            draggingNode = null
        }

        canvas.addEventListener('mousedown', onMouseDown)
        canvas.addEventListener('mousemove', onMouseMove)
        canvas.addEventListener('mouseup', onMouseUp)
        canvas.addEventListener('mouseleave', onMouseUp)

        return () => {
            canvas.removeEventListener('mousedown', onMouseDown)
            canvas.removeEventListener('mousemove', onMouseMove)
            canvas.removeEventListener('mouseup', onMouseUp)
            canvas.removeEventListener('mouseleave', onMouseUp)
        }
    }, [])

    // Анімаційний цикл
    useEffect(() => {
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')

        const animate = () => {
            if (forcesEnabled) applyForces()
            draw(
                ctx,
                canvas.width,
                canvas.height,
                stateRef.current.nodes,
                stateRef.current.edges,
                isDirected,
                stateRef.current.nodeStatuses,
                stateRef.current.activeEdge
            )
            animFrameRef.current = requestAnimationFrame(animate)
        }

        animFrameRef.current = requestAnimationFrame(animate)
        return () => cancelAnimationFrame(animFrameRef.current)
    }, [applyForces, forcesEnabled, isDirected])

    return (
        <canvas
            ref={canvasRef}
            width={700}
            height={720}
            style={{ width: '100%', height: '100%', display: 'block' }}
        />
    )
}

function getPos(canvas, e) {
    const rect = canvas.getBoundingClientRect()
    return {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top)  * (canvas.height / rect.height),
    }
}

function draw(ctx, WIDTH, HEIGHT, nodes, edges, isDirected, nodeColors = {}, activeEdge = null) {
    ctx.clearRect(0, 0, WIDTH, HEIGHT)
    const nodeMap = new Map(nodes.map((n, i) => [n.id, i]))

    // Ребра
    for (const edge of edges) {
        const a = nodes[nodeMap.get(edge.from)]
        const b = nodes[nodeMap.get(edge.to)]
        if (!a || !b) continue

        const isActive = activeEdge &&
            ((edge.from === activeEdge.from && edge.to === activeEdge.to) ||
                (!isDirected && edge.from === activeEdge.to && edge.to === activeEdge.from))

        ctx.beginPath()
        ctx.strokeStyle = isActive ? ACTIVE_EDGE_COLOR : '#cbd5e1'
        ctx.lineWidth = isActive ? 2.5 : 1.5
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()

        // Вага
        if (edge.weight !== undefined && edge.weight !== -1) {
            ctx.fillStyle = '#94a3b8'
            ctx.font = '12px sans-serif'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(edge.weight, (a.x + b.x) / 2 + 5, (a.y + b.y) / 2 - 5)
        }

        if (isDirected) drawArrow(ctx, a, b)
    }

    // Вершини
    for (const node of nodes) {
        const status = nodeColors[node.id]
        const style = STATUS_STYLES[status] ?? DEFAULT_STYLE

        ctx.beginPath()
        ctx.arc(node.x, node.y, NODE_RADIUS, 0, Math.PI * 2)
        ctx.fillStyle = '#ffffff'
        ctx.fill()
        ctx.strokeStyle = style.stroke
        ctx.lineWidth = style.lineWidth
        ctx.stroke()
        ctx.fillStyle = style.text
        ctx.font = status ? 'bold 14px sans-serif' : '14px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(node.id, node.x, node.y)

        ctx.lineWidth = 1
    }
}

function drawArrow(ctx, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y
    const angle = Math.atan2(dy, dx)
    const arrowLength = 10, arrowAngle = Math.PI / 8
    const ax = b.x - NODE_RADIUS * Math.cos(angle)
    const ay = b.y - NODE_RADIUS * Math.sin(angle)

    ctx.beginPath()
    ctx.moveTo(ax, ay)
    ctx.lineTo(ax - arrowLength * Math.cos(angle - arrowAngle), ay - arrowLength * Math.sin(angle - arrowAngle))
    ctx.lineTo(ax - arrowLength * Math.cos(angle + arrowAngle), ay - arrowLength * Math.sin(angle + arrowAngle))
    ctx.closePath()
    ctx.fillStyle = '#cbd5e1'
    ctx.fill()
}