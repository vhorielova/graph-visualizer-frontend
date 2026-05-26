import { useState, useRef, useEffect } from 'react'

const STEP_DELAY = 1000

function computeStatuses(steps, upToIndex) {
    const statuses = {}

    if (upToIndex < 0) return statuses

    for (let i = 0; i <= upToIndex; i++) {
        const step = steps[i]
        if (!step) continue

        switch (step.type) {
            case 'MARK_VISITED':
                if (step.nodeId != null) {
                    statuses[step.nodeId] = 'visited'
                }
                break

            case 'FINISH':
                step.visitedNodes?.forEach(id => {
                    statuses[id] = 'visited'
                })
                break

            default:
                break
        }
    }

    const currentStep = steps[upToIndex]
    if (!currentStep) return statuses

    const container = currentStep.queue ?? currentStep.stack ?? []

    container.forEach(id => {
        if (statuses[id] !== 'active') {
            statuses[id] = 'in_queue'
        }
    })

    switch (currentStep.type) {
        case 'START':
        case 'VISIT_NODE':
            if (currentStep.nodeId != null) {
                statuses[currentStep.nodeId] = 'active'
            }
            break

        case 'PROCESS_EDGE':
        case 'DISCOVER_NODE':
        case 'RELAX_EDGE':
        case 'UPDATE_DISTANCE':
            if (currentStep.nodeId != null) {
                statuses[currentStep.nodeId] = 'active'
            }

            if (currentStep.targetNodeId != null) {
                statuses[currentStep.targetNodeId] = 'next'
            }
            break

        case 'ADD_TO_QUEUE':
        case 'ADD_TO_STACK':
            if (currentStep.nodeId != null) {
                statuses[currentStep.nodeId] = 'in_queue'
            }
            break

        case 'MARK_VISITED':
            if (currentStep.nodeId != null) {
                statuses[currentStep.nodeId] = 'visited'
            }
            break

        default:
            break
    }

    return statuses
}

export function describeStep(step) {
    if (!step) return null

    if (step.message) {
        return step.message
    }

    switch (step.type) {
        case 'START':
            return `Починаємо виконання алгоритму з вершини ${step.nodeId}`

        case 'VISIT_NODE':
            return `Обробляємо вершину ${step.nodeId}`

        case 'PROCESS_EDGE':
            return `Перевіряємо ребро ${step.nodeId} → ${step.targetNodeId}`

        case 'DISCOVER_NODE':
            return `Знайдено нову вершину ${step.targetNodeId}`

        case 'ADD_TO_QUEUE':
            return `Вершина ${step.nodeId} додана до черги`

        case 'ADD_TO_STACK':
            return `Вершина ${step.nodeId} додана до стеку`

        case 'MARK_VISITED':
            return `Вершина ${step.nodeId} повністю оброблена`

        case 'RELAX_EDGE':
            return `Виконується релаксація ребра ${step.nodeId} → ${step.targetNodeId}`

        case 'UPDATE_DISTANCE':
            return `Оновлено відстань до вершини ${step.targetNodeId}`

        case 'ADD_EDGE_TO_TREE':
            return `Ребро додано до дерева`

        case 'REJECT_EDGE':
            return `Ребро відхилено`

        case 'FINISH':
            return `Алгоритм завершено`

        default:
            return null
    }
}

export function useAlgorithmPlayer() {
    const [steps, setSteps]               = useState([])
    const [currentStep, setCurrentStep]   = useState(-1)
    const [isPlaying, setIsPlaying]       = useState(false)
    const [nodeStatuses, setNodeStatuses] = useState({})
    const intervalRef = useRef(null)

    // Завантажити нові кроки (після запуску алгоритму)
    function loadSteps(newSteps) {
        clearInterval(intervalRef.current)
        setSteps(newSteps)
        setCurrentStep(-1)
        setNodeStatuses({})
        setIsPlaying(false)
    }

    // Перейти до конкретного кроку
    function goToStep(index) {
        const clamped = Math.max(-1, Math.min(steps.length - 1, index))
        setCurrentStep(clamped)
        setNodeStatuses(clamped === -1 ? {} : computeStatuses(steps, clamped))
    }

    function play()  { if (steps.length) setIsPlaying(true) }
    function pause() { setIsPlaying(false); clearInterval(intervalRef.current) }
    function reset() { pause(); goToStep(-1) }

    // Автопрогравання
    useEffect(() => {
        if (!isPlaying) return
        intervalRef.current = setInterval(() => {
            setCurrentStep(prev => {
                const next = prev + 1
                if (next >= steps.length) {
                    setIsPlaying(false)
                    clearInterval(intervalRef.current)
                    return prev
                }
                setNodeStatuses(computeStatuses(steps, next))
                return next
            })
        }, STEP_DELAY)
        return () => clearInterval(intervalRef.current)
    }, [isPlaying, steps])

    return {
        steps,
        currentStep,
        isPlaying,
        nodeStatuses,
        loadSteps,
        play,
        pause,
        reset,
        goNext:  () => { pause(); goToStep(currentStep + 1) },
        goPrev:  () => { pause(); goToStep(currentStep - 1) },
        goFirst: () => { pause(); goToStep(0) },
        goLast:  () => { pause(); goToStep(steps.length - 1) },
    }
}
