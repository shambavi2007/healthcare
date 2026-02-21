import { healthLogApi } from './api';

const QUEUE_KEY = 'healthcare_offline_queue';

export function getQueue() {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function addToQueue(action) {
  const queue = getQueue();
  queue.push({ ...action, id: Date.now(), ts: new Date().toISOString() });
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export async function syncQueue() {
  if (!navigator.onLine) return { synced: 0 };
  const queue = getQueue();
  let synced = 0;
  const remaining = [];

  for (const item of queue) {
    try {
      if (item.type === 'health_log' && item.payload) {
        await healthLogApi.create(item.payload);
        synced++;
      }
    } catch {
      remaining.push(item);
    }
  }

  localStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
  return { synced, remaining: remaining.length };
}
