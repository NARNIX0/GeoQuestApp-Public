import * as api from './api';
import { API_KEY } from './constants';

export default async function updateUserLocation(userId, latitude, longitude) {
  const response = await api.put(`/users/${userId}?key=${API_KEY}`, {
    UserLatitude: latitude,
    UserLongitude: longitude,
  });
  return response;
}
