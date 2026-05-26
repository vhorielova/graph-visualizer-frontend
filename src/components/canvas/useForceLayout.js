export function useForceLayout(stateRef) {
    const repulsion = 2500
    const attractionAlpha = 0.08
    const damping = 0.8
    const centeringStrength = 0.0005

    const WIDTH = 700
    const HEIGHT = 720
    const NODE_RADIUS = 24

    const maxVelocity = 5

    function limit(value, min, max) {
        return Math.max(min, Math.min(max, value))
    }

    function applyForces() {
        const { nodes, edges, draggingNode } = stateRef.current
        if (!nodes.length) return

        const k = 0.6 * Math.sqrt((WIDTH * HEIGHT) / nodes.length)
        const nodeMap = new Map(nodes.map((n, i) => [n.id, i]))

        for (const node of nodes) {
            node.fx = 0
            node.fy = 0
        }

        // Відштовхування між усіма вершинами
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const a = nodes[i]
                const b = nodes[j]

                const dx = b.x - a.x
                const dy = b.y - a.y
                const dist = Math.sqrt(dx * dx + dy * dy) + 0.01

                const force = repulsion / (dist * dist)

                const fx = force * dx / dist
                const fy = force * dy / dist

                a.fx -= fx
                a.fy -= fy

                b.fx += fx
                b.fy += fy
            }
        }

        // Притягання між з'єднаними вершинами
        for (const edge of edges) {
            const a = nodes[nodeMap.get(edge.from)]
            const b = nodes[nodeMap.get(edge.to)]

            if (!a || !b) continue

            const dx = b.x - a.x
            const dy = b.y - a.y
            const dist = Math.sqrt(dx * dx + dy * dy) + 0.01

            const force = (dist - k) * attractionAlpha

            const fx = force * dx / dist
            const fy = force * dy / dist

            a.fx += fx
            a.fy += fy

            b.fx -= fx
            b.fy -= fy
        }

        // Центрування та відштовхування від меж
        for (const node of nodes) {
            node.fx += (WIDTH / 2 - node.x) * centeringStrength
            node.fy += (HEIGHT / 2 - node.y) * centeringStrength


            if (node === draggingNode) {
                node.vx = 0
                node.vy = 0
                continue
            }

            node.vx = (node.vx + node.fx) * damping
            node.vy = (node.vy + node.fy) * damping

            node.vx = limit(node.vx, -maxVelocity, maxVelocity)
            node.vy = limit(node.vy, -maxVelocity, maxVelocity)

            node.x += node.vx
            node.y += node.vy

            // Страховка від виходу за межі canvas
            node.x = limit(node.x, NODE_RADIUS, WIDTH - NODE_RADIUS)
            node.y = limit(node.y, NODE_RADIUS, HEIGHT - NODE_RADIUS)
        }
    }

    return { applyForces }
}