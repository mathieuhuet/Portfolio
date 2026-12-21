import axios from 'axios';
import { API } from '../../secret';

// État de l'ampli Yamaha, de la télé Sony et de la batterie EcoFlow (utilisateurs connectés)
export const getHomeDevices = (accessToken) => {
  return new Promise((resolve, reject) => {
    axios.get(`${API}/homeDevices/`, {
      headers: { 'Authorization': `Bearer ${accessToken}` },
    })
      .then((response) => resolve(response.data))
      .catch((err) => reject(err.response ? err.response.data : err));
  });
};
