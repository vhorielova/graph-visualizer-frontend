import { useState, useCallback } from 'react'

function parseGraphText(text, existingNodes) {
    const oldMap = new Map(existingNodes.map(n => [n.id, n]))
    const nodeSet = new Set()
    const edges = []

    for (const line of text.split('\n')) {
        const parts = line.trim().split(/\s+/).filter(Boolean)
        if (!parts.length) continue

        const nums = parts.map(Number)
        if (nums.some(isNaN)) continue

        if (parts.length === 1) {
            nodeSet.add(nums[0])
        } else if (parts.length >= 2) {
            nodeSet.add(nums[0]); nodeSet.add(nums[1])
            edges.push({ from: nums[0], to: nums[1], weight: nums[2] ?? -1 })
        }
    }

    const nodes = [...nodeSet].map(id => {
        const old = oldMap.get(id)
        return old ?? {
            id,
            x: Math.random() * 460 + 20,
            y: Math.random() * 560 + 20,
            vx: 0, vy: 0, color: '#ffffff'
        }
    })

    return { nodes, edges }
}

const STORAGE_KEY = 'graph-editor-text'

export function useGraph(initialText = '1\n2\n3\n1 2\n2 3\n3 1') {
    const savedText = localStorage.getItem(STORAGE_KEY) ?? initialText
    const [text, setText] = useState(savedText)
    const [graphData, setGraphData] = useState(
        () => parseGraphText(savedText, [])
    )


    const updateText = useCallback((newText) => {
        setText(newText)
        localStorage.setItem(STORAGE_KEY, newText)
        setGraphData(prev => parseGraphText(newText, prev.nodes))
    }, [])

    return { text, graphData, updateText }
}