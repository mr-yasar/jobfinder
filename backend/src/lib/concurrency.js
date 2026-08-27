// Global AI Concurrency and Queue Limit Controller
// Limits concurrent AI requests to a maximum value, and queues up to a max queue size.
// Returns a 503 error equivalent error when queue is overloaded.

const MAX_CONCURRENT = 15
const MAX_QUEUE = 30

let activeRequests = 0
const queue = []

export function getConcurrencyStats() {
  return {
    active: activeRequests,
    queued: queue.length,
    maxConcurrent: MAX_CONCURRENT,
    maxQueue: MAX_QUEUE
  }
}

export async function runWithConcurrencyLimit(fn) {
  if (activeRequests < MAX_CONCURRENT) {
    activeRequests++
    try {
      return await fn()
    } finally {
      activeRequests--
      processQueue()
    }
  }

  if (queue.length >= MAX_QUEUE) {
    const err = new Error('Server is busy processing other AI requests. Please try again later.')
    err.status = 503
    throw err
  }

  return new Promise((resolve, reject) => {
    queue.push({ fn, resolve, reject })
  })
}

function processQueue() {
  if (queue.length > 0 && activeRequests < MAX_CONCURRENT) {
    const { fn, resolve, reject } = queue.shift()
    activeRequests++
    fn()
      .then(resolve)
      .catch(reject)
      .finally(() => {
        activeRequests--
        processQueue()
      })
  }
}
