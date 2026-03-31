import { API_BASE } from './constants';

export async function get(endpoint) {
  try {
    const response = await fetch(API_BASE + endpoint);
    const result = await response.json();
    if (!response.ok) return { isSuccess: false, message: Array.isArray(result.message) ? result.message.join(', ') : result.message };
    return { isSuccess: true, result };
  } catch (e) {
    return { isSuccess: false, message: e.message };
  }
}

export async function post(endpoint, body) {
  try {
    const response = await fetch(API_BASE + endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok) return { isSuccess: false, message: Array.isArray(result.message) ? result.message.join(', ') : result.message };
    return { isSuccess: true, result };
  } catch (e) {
    return { isSuccess: false, message: e.message };
  }
}

export async function put(endpoint, body) {
  try {
    const response = await fetch(API_BASE + endpoint, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok) return { isSuccess: false, message: Array.isArray(result.message) ? result.message.join(', ') : result.message };
    return { isSuccess: true, result };
  } catch (e) {
    return { isSuccess: false, message: e.message };
  }
}

export async function del(endpoint) {
  try {
    const response = await fetch(API_BASE + endpoint, {
      method: 'DELETE',
    });
    const result = await response.json();
    if (!response.ok) return { isSuccess: false, message: Array.isArray(result.message) ? result.message.join(', ') : result.message };
    return { isSuccess: true, result };
  } catch (e) {
    return { isSuccess: false, message: e.message };
  }
}
