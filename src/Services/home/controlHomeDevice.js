import axios from 'axios';
import { API } from '../../secret';

// Contrôle d'un appareil : device 'yamaha' | 'sony' | 'ecoflow', action, value
export const controlHomeDevice = (accessToken, device, action, value) => {
  return new Promise((resolve, reject) => {
    axios.post(
      `${API}/controlHomeDevice/`,
      { device, action, value },
      {
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${accessToken}`
        }
      }
    ).then((response) => resolve(response.data))
      .catch((err) => reject(err.response ? err.response.data : err));
  });
};
