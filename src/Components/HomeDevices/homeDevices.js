import './homeDevices.css';
import { useEffect, useState, useCallback } from 'react';
import { getHomeDevices } from '../../Services/home/getHomeDevices';
import { controlHomeDevice } from '../../Services/home/controlHomeDevice';

/*
Appareils de la maison : télé Sony, ampli Yamaha, batterie EcoFlow River 3.
État et contrôle, réservés aux utilisateurs connectés (page Control).
*/

const REFRESH_MS = 15000;

// Pas de volume par clic : l'ampli Yamaha compte en demi-décibels
const VOLUME_STEP = { sony: 1, yamaha: 2 };

const onOff = (value) => (value === true ? 'ON' : value === false ? 'OFF' : 'unknown');

const percent = (volume, max) => (volume === null || volume === undefined || !max ? '—' : `${Math.round((volume / max) * 100)}%`);

// 'hdmi1' -> 'HDMI 1', 'spotify' -> 'Spotify'
const yamahaInputLabel = (id) => {
  if (!id) return '—';
  const match = id.match(/^([a-z_]+?)(\d+)$/i);
  if (match) return `${match[1].toUpperCase()} ${match[2]}`;
  if (id.length <= 3) return id.toUpperCase();
  return id.charAt(0).toUpperCase() + id.slice(1).replace(/_/g, ' ');
};

const sonyInputLabel = (device) => {
  if (!device.input) return 'Application';
  const input = (device.inputs || []).find((i) => i.uri === device.input);
  return input ? input.label : device.input.replace(/^extInput:/, '').replace('?port=', ' ').toUpperCase();
};

// minutes -> '3 h 25 min'
const duration = (minutes) => {
  if (minutes === null || minutes === undefined || isNaN(minutes) || minutes <= 0) return null;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h > 0 ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
};

// Interrupteur compact : bouton si onClick est fourni, sinon simple indicateur
function Switch({ name, value, onClick, disabled }) {
  const state = onOff(value);
  const content = (
    <>
      <span>{name}</span>
      <span className={`HomeSwitchState HomeSwitch${state}`}>{state === 'unknown' ? '?' : state}</span>
    </>
  );
  return onClick
    ? <button className='HomeSwitch' onClick={onClick} disabled={disabled}>{content}</button>
    : <div className='HomeSwitch HomeSwitchReadOnly'>{content}</div>;
}

function HomeDevices({ accessToken }) {
  const [devices, setDevices] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const canControl = !!accessToken;

  const refresh = useCallback(async () => {
    try {
      if (!accessToken) return;
      const result = await getHomeDevices(accessToken);
      if (result && result.data) setDevices(result.data);
    } catch (err) {
      console.log('problem fetching home devices');
    }
  }, [accessToken]);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  const send = async (device, action, value) => {
    if (!canControl || busy) return;
    setBusy(true);
    setError('');
    try {
      await controlHomeDevice(accessToken, device, action, value);
    } catch (err) {
      setError((err && err.message) || "L'appareil n'a pas répondu");
    }
    // Les appareils mettent un instant à changer d'état
    setTimeout(async () => {
      await refresh();
      setBusy(false);
    }, 800);
  };

  if (!devices) {
    return (
      <div className='HomeDevices'>
        <div className='HomeDevicesTitle'>Maison</div>
        <div className='HomeDeviceOffline'>Chargement…</div>
      </div>
    );
  }

  const renderMedia = (key, name, device, inputLabel, inputOptions) => (
    <div className='HomeDeviceCard'>
      <div className='HomeDeviceName'>
        {name}
        {!device.online && <span className='HomeDeviceBadge'>Hors ligne</span>}
      </div>
      {device.online &&
        <>
          <Switch
            name='Power'
            value={device.power}
            disabled={busy}
            onClick={canControl ? () => send(key, 'power', !device.power) : null}
          />
          {device.power &&
            <>
              <div className='HomeDeviceRow'>
                <span>Volume</span>
                <div className='HomeDeviceVolume'>
                  {canControl &&
                    <button className='HomeDeviceButton' disabled={busy} onClick={() => send(key, 'volumeStep', -VOLUME_STEP[key])}>−</button>
                  }
                  <span className='HomeDeviceValue'>{device.mute ? 'Muet' : percent(device.volume, device.maxVolume)}</span>
                  {canControl &&
                    <button className='HomeDeviceButton' disabled={busy} onClick={() => send(key, 'volumeStep', VOLUME_STEP[key])}>+</button>
                  }
                  {canControl &&
                    <button className='HomeDeviceButton HomeDeviceMute' disabled={busy} onClick={() => send(key, 'mute', !device.mute)}>
                      {device.mute ? 'Son' : 'Muet'}
                    </button>
                  }
                </div>
              </div>
              <div className='HomeDeviceRow'>
                <span>Entrée</span>
                {canControl && inputOptions.length > 0
                  ? <select
                      className='HomeDeviceSelect'
                      value={inputOptions.some((o) => o.value === device.input) ? device.input : ''}
                      disabled={busy}
                      onChange={(e) => e.target.value && send(key, 'input', e.target.value)}
                    >
                      {!inputOptions.some((o) => o.value === device.input) && <option value=''>{inputLabel}</option>}
                      {inputOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  : <span className='HomeDeviceValue'>{inputLabel}</span>
                }
              </div>
            </>
          }
        </>
      }
    </div>
  );

  const { sony, yamaha, ecoflow } = devices;
  const sonyOptions = (sony.inputs || []).map((i) => ({ value: i.uri, label: i.connected ? i.label : `${i.label} (débranché)` }));
  const yamahaOptions = (yamaha.inputs || []).map((id) => ({ value: id, label: yamahaInputLabel(id) }));
  const charging = ecoflow.inputWatts > 0;
  const remaining = charging ? duration(ecoflow.chargeTime) : duration(ecoflow.dischargeTime);

  return (
    <div className='HomeDevices'>
      <div className='HomeDevicesTitle'>Maison</div>
      {error && <div className='HomeDeviceError'>{error}</div>}
      <div className='HomeDevicesGrid'>
        {renderMedia('sony', 'Télé Sony', sony, sonyInputLabel(sony), sonyOptions)}
        {renderMedia('yamaha', 'Ampli Yamaha', yamaha, yamahaInputLabel(yamaha.input), yamahaOptions)}

        <div className='HomeDeviceCard'>
          <div className='HomeDeviceName'>
            Batterie River 3
            {!ecoflow.online && <span className='HomeDeviceBadge'>{ecoflow.configured === false ? 'Non configurée' : 'Hors ligne'}</span>}
          </div>
          {ecoflow.online &&
            <>
              <div className='HomeBattery'>
                <div className='HomeBatteryBar'>
                  <div
                    className='HomeBatteryFill'
                    style={{ width: `${Math.max(0, Math.min(100, ecoflow.battery || 0))}%`, backgroundColor: ecoflow.battery !== null && ecoflow.battery < 20 ? '#d32f2f' : '#82bf00' }}
                  />
                </div>
                <span className='HomeDeviceValue'>{ecoflow.battery === null ? '—' : `${Math.round(ecoflow.battery)}%`}</span>
              </div>
              <div className='HomeDeviceRow'>
                <span>Entrée</span>
                <span className='HomeDeviceValue'>{ecoflow.inputWatts === null ? '—' : `${Math.round(ecoflow.inputWatts)} W`}</span>
              </div>
              <div className='HomeDeviceRow'>
                <span>Sortie</span>
                <span className='HomeDeviceValue'>{ecoflow.outputWatts === null ? '—' : `${Math.round(ecoflow.outputWatts)} W`}</span>
              </div>
              {remaining &&
                <div className='HomeDeviceRow'>
                  <span>{charging ? 'Pleine dans' : 'Autonomie'}</span>
                  <span className='HomeDeviceValue'>{remaining}</span>
                </div>
              }
              <div className='HomeDeviceSwitches'>
                <Switch
                  name='Prises AC'
                  value={ecoflow.acOut}
                  disabled={busy}
                  onClick={canControl ? () => send('ecoflow', 'acOut', !ecoflow.acOut) : null}
                />
                <Switch
                  name='Sortie 12V'
                  value={ecoflow.dcOut}
                  disabled={busy}
                  onClick={canControl ? () => send('ecoflow', 'dcOut', !ecoflow.dcOut) : null}
                />
              </div>
            </>
          }
        </div>
      </div>
    </div>
  );
}

export default HomeDevices;
