import http from 'k6/http'
import { check } from 'k6'

const baseURL = __ENV.BASE_URL || 'http://localhost:3000'

export const options = {
  stages: [
    { duration: '30s', target: 5 },
    { duration: '60s', target: 20 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
  },
}

export default function () {
  const response = http.get(`${baseURL}/api/tasks`)
  check(response, {
    'GET /api/tasks returns 200': (result) => result.status === 200,
  })
}
