import React, { useState } from 'react';
import { API } from '../../secret';
import Spinner from '../../Spinner';
import './cameraSnapshot.css';

/*
Displays a snapshot of the IP camera, served by the back-end (/cameraSnapshot).
The image is loaded once when the page opens (no automatic refresh).
*/

const CameraSnapshot = () => {
  // Timestamp fixed at mount so the browser fetches a fresh image on each visit
  const [stamp] = useState(Date.now());
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className='CameraBox'>
      <div className='CameraFrame'>
        {isLoading &&
          <div className='CameraLoading'>
            <Spinner />
          </div>
        }
        <img
          className='CameraImage'
          src={`${API}/cameraSnapshot?t=${stamp}`}
          alt=''
          style={{ display: (hasError || isLoading) ? 'none' : 'block' }}
          onLoad={() => { setHasError(false); setIsLoading(false); }}
          onError={() => { setHasError(true); setIsLoading(false); }}
        />
        {hasError &&
          <div className='CameraError'>
            Image de la caméra indisponible
          </div>
        }
      </div>
    </div>
  );
};

export default CameraSnapshot;
