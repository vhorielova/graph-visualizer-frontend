import axios from 'axios'

export const fetchAlgorithms = () =>
    axios.get('/api/algorithms').then(res => res.data)

export const fetchAlgorithmById = (id) =>
    axios.get(`/api/algorithms/${id}`).then(res => res.data)

export const runAlgorithm = (algorithmId, graphRequest, startNode) =>
    axios.post(`/api/run/${algorithmId}?startNode=${startNode}`, graphRequest)
        .then(res => res.data)