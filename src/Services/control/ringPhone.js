import axios from 'axios';
import { API } from '../../secret';

// Demande au serveur de faire sonner le téléphone (le serveur appelle 192.168.1.40/ringring)
export const ringPhone = (accessToken) => {
  return new Promise((resolve, reject) => {
    axios.post(
      `${API}/ringring/`,
      {data: 'no data'},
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
