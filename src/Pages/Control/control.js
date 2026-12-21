import './control.css';
import './controlMobile.css';
import React, { useEffect, useState, useMemo } from 'react';
import User from '../User/user';
import { useCookies } from "react-cookie";
import { RiSettings4Line } from "react-icons/ri";
import { GiRotaryPhone } from "react-icons/gi";
import { useNavigate } from 'react-router-dom';
import { turnOffAC } from '../../Services/control/turnOffAC';
import { turnOnAC } from '../../Services/control/turnOnAC';
import { turnOffLight } from '../../Services/control/turnOffLight';
import { turnOnLight } from '../../Services/control/turnOnLight';
import { getMessageBroadcast } from '../../Services/read/getMessageBroadcast';
import TempGraph from '../../Components/Graphs/tempGraph';
import HumiGraph from '../../Components/Graphs/humiGraph';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import MessageInfo from '../../Components/MessageBroadcast/messageInfo';
import { getAllData } from '../../Services/read/getAllData';
import { broadcastMessageNow } from '../../Services/control/broadcastMessageNow';
import { getAllDataHistory } from '../../Services/read/getAllDataHistory';
import DateRangeSelect, { defaultDateRange, getRangeBounds } from '../../Components/DateRange/dateRangeSelect';
import { useMediaQuery } from 'react-responsive';
import { useWindowDimensions } from '../../Utilities/windowDimension';
import AutomaticState from '../../Components/State/automatic';
import { getAutomaticModeData } from '../../Services/read/getAutomaticModeData';
import { printMessage } from '../../Services/control/printMessage';
import { ringPhone } from '../../Services/control/ringPhone';
import Toggle from '../../Components/Buttons/toggle';
import HomeDevices from '../../Components/HomeDevices/homeDevices';
import { Formik } from 'formik';
import Spinner from '../../Spinner';




// Round a reading to one decimal (e.g. 21.37 -> 21.4)
const formatReading = (value) => {
  if (value === '' || value === null || value === undefined) return '';
  const num = Number(value);
  return isNaN(num) ? value : num.toFixed(1);
};

const Control = () => {
  let navigate = useNavigate();
  const isMobile = useMediaQuery({ query: '(max-width: 1200px)' });
  const [cookies, setCookie] = useCookies(['accessToken']);
  const [acState, setAcState] = useState('unknown');
  const [lightState, setLightState] = useState('unknown');
  const [refresh, setRefresh] = useState(0);
  const [allData, setAllData] = useState([]);
  const [insideTemp, setInsideTemp] = useState('');
  const [insideHumi, setInsideHumi] = useState('');
  const [outsideTemp, setOutsideTemp] = useState('');
  const [outsideHumi, setOutsideHumi] = useState('');
  const [insideTemp2, setInsideTemp2] = useState('');
  const [insideHumi2, setInsideHumi2] = useState('');
  const [insideCheck, setInsideCheck] = useState(true);
  const [outsideCheck, setOutsideCheck] = useState(true);
  const [dateRange, setDateRange] = useState(defaultDateRange);
  const [actualMin, setactualMin] = useState(0);
  const [actualMax, setactualMax] = useState(0);
  const [isAutoOn, setIsAutoOn] = useState(false);
  const [broadcastEnable, setBroadcastEnable] = useState(false);
  const [broadcastTime, setBroadcastTime] = useState(3);
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [message, setMessage] = useState('');
  const [phoneState, setPhoneState] = useState('idle'); // idle | ringing | done | error
  

  const graphData = useMemo(() => {
    const timeLabels = [];
    const insideTemp = [];
    const insideHumi = [];
    const outsideTemp = [];
    const outsideHumi = [];
    const insideTemp2 = [];
    const insideHumi2 = [];
    const acstate = [];

    const multiDay = dateRange.startDate !== dateRange.endDate;
    for (let k = 0; k < allData.length; k++) {
      const date = new Date(allData[k].createdAt);
      const time = date.toLocaleTimeString("en-GB").slice(0, -3);
      timeLabels.push(multiDay ? `${date.toLocaleDateString("fr-FR", { day: '2-digit', month: '2-digit' })} ${time}` : time);
      !allData[k].InsideTemp ? insideTemp.push(NaN) : insideTemp.push(allData[k].InsideTemp);
      !allData[k].InsideHumi ? insideHumi.push(NaN) : insideHumi.push(allData[k].InsideHumi);
      !allData[k].InsideTemp2 ? insideTemp2.push(NaN) : insideTemp2.push(allData[k].InsideTemp2);
      !allData[k].InsideHumi2 ? insideHumi2.push(NaN) : insideHumi2.push(allData[k].InsideHumi2);
      !allData[k].OutsideTemp ? outsideTemp.push(NaN) : outsideTemp.push(allData[k].OutsideTemp);
      !allData[k].OutsideHumi ? outsideHumi.push(NaN) : outsideHumi.push(allData[k].OutsideHumi);
      allData[k].acstate === 'ON' ? acstate.push(27) : acstate.push(NaN);
    }

    const result = {
      timeLabels: timeLabels,
      insideTemp: insideTemp,
      insideHumi: insideHumi,
      insideTemp2: insideTemp2,
      insideHumi2: insideHumi2,
      outsideTemp: outsideTemp,
      outsideHumi: outsideHumi,
      acstate: acstate
    }

    return result;
  }, [allData, dateRange])

  const handleInsideCheckChange = () => {
    setInsideCheck(!insideCheck);
  }

  const handleOutsideCheckChange = () => {
    setOutsideCheck(!outsideCheck);
  }


  useEffect(() => {
    async function fetchData() {
      setCookie('accessToken', cookies.accessToken);
      const allData = await getAllData();
      if (allData.data) {
        setInsideTemp(allData.data.insideTemp);
        setInsideHumi(allData.data.insideHumi);
        setOutsideTemp(allData.data.outsideTemp);
        setOutsideHumi(allData.data.outsideHumi);
        setInsideTemp2(allData.data.insideTemp2);
        setInsideHumi2(allData.data.insideHumi2);
        setAcState(allData.data.acstate);
        setLightState(allData.data.lightstate);
      } else {
        console.log('problem fetching data');
      }
      const { start, end } = getRangeBounds(dateRange.startDate, dateRange.endDate);
      const allDataHistory = await getAllDataHistory({startDate: start.toISOString(), endDate: end.toISOString()});
      if (allDataHistory.data) {
        setAllData(allDataHistory.data);
      } else {
        console.log('problem fetching data');
      }
      const autoInfo = await getAutomaticModeData();
      if (autoInfo) {
        setIsAutoOn(autoInfo.data.automaticMode)
        setactualMin(autoInfo.data.lowerThreshold)
        setactualMax(autoInfo.data.upperThreshold)
      } else {
        console.log('No info about Automatic Mode found 😞');
      }
      const broadcastInfo = await getMessageBroadcast();
      if (broadcastInfo) {
        setBroadcastEnable(broadcastInfo.data.broadcastEnable)
        setBroadcastTime(broadcastInfo.data.broadcastTime)
        setBroadcastMessage(broadcastInfo.data.message)
      } else {
        console.log('No info about Broadcast message found 😞');
      }
    }
    fetchData();
  }, [dateRange, refresh]);

  const triggerAC = async () => {
    if (acState === 'OFF') {
      await turnOnAC(cookies.accessToken);
      setRefresh(refresh + 1);
    } else {
      await turnOffAC(cookies.accessToken);
      setRefresh(refresh + 1);
    }
  }

  const triggerOutsideLight = async () => {
    if (lightState === 'OFF') {
      await turnOnLight(cookies.accessToken);
      setRefresh(refresh + 1);
    } else {
      await turnOffLight(cookies.accessToken);
      setRefresh(refresh + 1);
    }
  }

  const triggerPhone = async () => {
    if (phoneState === 'ringing') return;
    setPhoneState('ringing');
    try {
      await ringPhone(cookies.accessToken);
      setPhoneState('done');
    } catch (error) {
      console.log(error);
      setPhoneState('error');
    }
    setTimeout(() => setPhoneState('idle'), 3000);
  }

  // Couleur du bouton selon l'état (idle = couleur normale du CSS)
  const phoneColor = { idle: undefined, ringing: '#585858', done: '#82bf00', error: '#d32f2f' }[phoneState];

  const phoneButton = (
    <button
      className='UserPageButton'
      onClick={triggerPhone}
      disabled={phoneState === 'ringing'}
      title='Faire sonner le téléphone'
      aria-label='Faire sonner le téléphone'
      style={phoneColor ? {backgroundColor: phoneColor} : undefined}
    >
      <GiRotaryPhone />
    </button>
  );

  const handleSendingMessage = async (credentials, setSubmitting) => {
    setMessage('');
    try {
      const result = await broadcastMessageNow(credentials, cookies.accessToken);
      if (result.data) {
        setMessage('Message is being broadcasted!')
      }
      setSubmitting(false);
    } catch (error) {
      if (error.message) {
        setMessage(error.message);
      }
      console.log(error);
      setSubmitting(false);
    }
  }

  const handlePrintingMessage = async (credentials, setSubmitting) => {
    setMessage('');
    try {
      const result = await printMessage(credentials, cookies.accessToken);
      if (result.data) {
        setMessage('Message is being printed!')
      }
      setSubmitting(false);
    } catch (error) {
      if (error.message) {
        setMessage(error.message);
      }
      console.log(error);
      setSubmitting(false);
    }
  }

  return (
    <div>
      {isMobile &&
        <div className='ControlPage'>
          <div className='LeftControl'>
            <div className='Ac'>
              <div className='MobileControl'>
                <div className='Formik'>
                  <Formik
                    initialValues={{ messageToSend: '' }}
                    validate={values => {
                      const errors = {};
                      if (!values.messageToSend) {
                        errors.messageToSend = 'Required';
                      }
                      return errors;
                    }}
                    onSubmit={(values, { setSubmitting }) => {
                      handlePrintingMessage({message: values.messageToSend.toLowerCase()}, setSubmitting)
                    }}
                  >
                    {({
                      values,
                      errors,
                      touched,
                      handleChange,
                      handleBlur,
                      handleSubmit,
                      isSubmitting,
                    }) => (
                      <form onSubmit={handleSubmit} className='MessageToSendNowForm'>
                        {isSubmitting && 
                          <div className='Loading'>
                            <Spinner/>
                          </div>
                        }
                        {!isSubmitting && 
                          <>
                            <div className='MessageToSendNowInput'>
                              <label
                                className='label'
                              >
                                Print a message
                              </label>
                              <textarea
                                rows={4}
                                name="messageToSend"
                                onChange={handleChange}
                                onBlur={handleBlur}
                                value={values.messageToSend}
                                className='messageToSend messageToPrint'
                              />
                              <h6>
                                {message || ' '}
                              </h6>
                            </div>
                            <button type="submit" disabled={isSubmitting} className='SubmitMessageToSendNow'>
                              Print
                            </button>
                          </>
                        }
                      </form>
                    )}
                  </Formik>
                </div>
              </div>
              <div className='PhoneButtonRow'>
                {phoneButton}
              </div>
              <div className='WeatherBoxTemp'>
                <div className='TopWeatherBox'>
                  Température Actuelle
                </div>
                <div className='BottomWeatherBox'>
                  <div className='LeftWeatherBox'>
                    <div>
                      Arduino
                    </div>
                    <div>
                      {formatReading(insideTemp)}°C
                    </div>
                  </div>
                  <div className='MiddleWeatherBox'>
                    <div>
                      Sous-sol
                    </div>
                    <div>
                      {formatReading(insideTemp2)}°C
                    </div>
                  </div>
                  <div className='RightWeatherBox'>
                    <div>
                      Extérieur
                    </div>
                    <div>
                      {formatReading(outsideTemp)}°C
                    </div>
                  </div>
                </div>
              </div>
              <div className='WeatherBoxHumi'>
                <div className='TopWeatherBox'>
                  Humidité Actuelle
                </div>
                <div className='BottomWeatherBox'>
                  <div className='LeftWeatherBox'>
                    <div>
                      Arduino
                    </div>
                    <div>
                      {formatReading(insideHumi)}%
                    </div>
                  </div>
                  <div className='MiddleWeatherBox'>
                    <div>
                      Sous-sol
                    </div>
                    <div>
                      {formatReading(insideHumi2)}%
                    </div>
                  </div>
                  <div className='RightWeatherBox'>
                    <div>
                      Extérieur
                    </div>
                    <div>
                      {formatReading(outsideHumi)}%
                    </div>
                  </div>
                </div>
                <div style={{display: 'flex', justifyContent: 'center', marginTop: 16}}>
                  <Toggle
                    name={'A/C'}
                    state={acState}
                    trigger={triggerAC}
                  />
                  <div style={{width: 16}} />
                  <Toggle
                    name={'Light'}
                    state={lightState}
                    trigger={triggerOutsideLight}
                  />
                </div>
                <div className='Formik' style={{marginTop: 32}}>
                  <Formik
                    initialValues={{ messageToSend: '' }}
                    validate={values => {
                      const errors = {};
                      if (!values.messageToSend) {
                        errors.messageToSend = 'Required';
                      }
                      return errors;
                    }}
                    onSubmit={(values, { setSubmitting }) => {
                      handleSendingMessage({message: values.messageToSend.toLowerCase()}, setSubmitting)
                    }}
                  >
                    {({
                      values,
                      errors,
                      touched,
                      handleChange,
                      handleBlur,
                      handleSubmit,
                      isSubmitting,
                    }) => (
                      <form onSubmit={handleSubmit} className='MessageToSendNowForm'>
                        {isSubmitting && 
                          <div className='Loading'>
                            <Spinner/>
                          </div>
                        }
                        {!isSubmitting && 
                          <>
                            <div className='MessageToSendNowInput'>
                              <label
                                className='label'
                              >
                                Broadcast a message NOW
                              </label>
                              <input
                                type="text"
                                name="messageToSend"
                                onChange={handleChange}
                                onBlur={handleBlur}
                                value={values.messageToSend}
                                className='messageToSend'
                              />
                              <h6>
                                {message || ' '}
                              </h6>
                            </div>
                            <button type="submit" disabled={isSubmitting} className='SubmitMessageToSendNow'>
                              Broadcast message
                            </button>
                          </>
                        }
                      </form>
                    )}
                  </Formik>
                </div>
                <User/>
              </div>
            </div>
          </div>
          <div className='RightControl'>
            <div className='LoggedInTempHumi'>
              <div className='OptionSelect'>
                <div className='DateSelect'>
                  <DateRangeSelect
                  startDate={dateRange.startDate}
                  endDate={dateRange.endDate}
                  onChange={setDateRange}
                />
                </div>
                <div className='ButtonSelect'>
                  Intérieur
                  <FormControlLabel control={<Checkbox checked={insideCheck} onChange={handleInsideCheckChange} sx={{color: '#004638', '&.Mui-checked': {color: '#004638'}}} size='large' />} />
                  Extérieur
                  <FormControlLabel control={<Checkbox checked={outsideCheck} onChange={handleOutsideCheckChange} sx={{color: '#d8f537', '&.Mui-checked': {color: '#d8f537'}}} size='large'/>} />
                </div>
              </div>
              <TempGraph 
                insideTemp={insideCheck ? graphData.insideTemp : []}
                insideTemp2={insideCheck ? graphData.insideTemp2 : []}
                acstate={insideCheck ? graphData.acstate : []}
                outsideTemp={outsideCheck ? graphData.outsideTemp : []}
                timelabels={graphData.timeLabels}
              />
              <HumiGraph 
                insideHumi={insideCheck ? graphData.insideHumi : []}
                insideHumi2={insideCheck ? graphData.insideHumi2 : []}
                acstate={insideCheck ? graphData.acstate : []}
                outsideHumi={outsideCheck ? graphData.outsideHumi : []}
                timelabels={graphData.timeLabels}
              />
              <div style={{height: 32}}/>
            </div>
          </div>
        </div>
      }
      {!isMobile &&
        <div className='ControlPage'>
          <div className='LeftControl'>
            <div className='LoggedInTempHumi'>
              <div className='OptionSelect'>
                <div className='DateSelect'>
                  <DateRangeSelect
                  startDate={dateRange.startDate}
                  endDate={dateRange.endDate}
                  onChange={setDateRange}
                />
                </div>
                <div className='ButtonSelect'>
                  Intérieur
                  <FormControlLabel control={<Checkbox checked={insideCheck} onChange={handleInsideCheckChange} sx={{color: '#004638', '&.Mui-checked': {color: '#004638'}}} size='large' />} />
                  Extérieur
                  <FormControlLabel control={<Checkbox checked={outsideCheck} onChange={handleOutsideCheckChange} sx={{color: '#d8f537', '&.Mui-checked': {color: '#d8f537'}}} size='large'/>} />
                </div>
              </div>
              <TempGraph 
                insideTemp={insideCheck ? graphData.insideTemp : []}
                insideTemp2={insideCheck ? graphData.insideTemp2 : []}
                acstate={insideCheck ? graphData.acstate : []}
                outsideTemp={outsideCheck ? graphData.outsideTemp : []}
                timelabels={graphData.timeLabels}
              />
              <HumiGraph 
                insideHumi={insideCheck ? graphData.insideHumi : []}
                insideHumi2={insideCheck ? graphData.insideHumi2 : []}
                outsideHumi={outsideCheck ? graphData.outsideHumi : []}
                acstate={insideCheck ? graphData.acstate : []}
                timelabels={graphData.timeLabels}
              />
            </div>
          </div>
          <div className='RightControl'>
            <div className='Ac'>
              <div className='LightAndUser'>
                <div style={{width: 'fit-content', marginRight: 16}}>
                  <AutomaticState
                    automaticMode={isAutoOn}
                    lowerThreshold={actualMin}
                    upperThreshold={actualMax}
                  />
                </div>
                {phoneButton}
                <button
                  className='UserPageButton'
                  onClick={() => navigate('/user')}
                >
                  <RiSettings4Line />
                </button>
              </div>
              <div className='Formik'>
                <Formik
                  initialValues={{ messageToSend: '' }}
                  validate={values => {
                    const errors = {};
                    if (!values.messageToSend) {
                      errors.messageToSend = 'Required';
                    }
                    return errors;
                  }}
                  onSubmit={(values, { setSubmitting }) => {
                    handlePrintingMessage({message: values.messageToSend.toLowerCase()}, setSubmitting)
                  }}
                >
                  {({
                    values,
                    errors,
                    touched,
                    handleChange,
                    handleBlur,
                    handleSubmit,
                    isSubmitting,
                  }) => (
                    <form onSubmit={handleSubmit} className='MessageToSendNowForm'>
                      {isSubmitting && 
                        <div className='Loading'>
                          <Spinner/>
                        </div>
                      }
                      {!isSubmitting && 
                        <>
                          <div className='MessageToSendNowInput'>
                            <label
                              className='label'
                            >
                              Print a message
                            </label>
                            <textarea
                              rows={4}
                              name="messageToSend"
                              onChange={handleChange}
                              onBlur={handleBlur}
                              value={values.messageToSend}
                              className='messageToSend messageToPrint'
                            />
                            <h6>
                              {message || ' '}
                            </h6>
                          </div>
                          <button type="submit" disabled={isSubmitting} className='SubmitMessageToSendNow'>
                            Print
                          </button>
                        </>
                      }
                    </form>
                  )}
                </Formik>
              </div>
              <div className='Formik'>
                <Formik
                  initialValues={{ messageToSend: '' }}
                  validate={values => {
                    const errors = {};
                    if (!values.messageToSend) {
                      errors.messageToSend = 'Required';
                    }
                    return errors;
                  }}
                  onSubmit={(values, { setSubmitting }) => {
                    handleSendingMessage({message: values.messageToSend.toLowerCase()}, setSubmitting)
                  }}
                >
                  {({
                    values,
                    errors,
                    touched,
                    handleChange,
                    handleBlur,
                    handleSubmit,
                    isSubmitting,
                  }) => (
                    <form onSubmit={handleSubmit} className='MessageToSendNowForm'>
                      {isSubmitting && 
                        <div className='Loading'>
                          <Spinner/>
                        </div>
                      }
                      {!isSubmitting && 
                        <>
                          <div className='MessageToSendNowInput'>
                            <label
                              className='label'
                            >
                              Broadcast a message NOW
                            </label>
                            <input
                              type="text"
                              name="messageToSend"
                              onChange={handleChange}
                              onBlur={handleBlur}
                              value={values.messageToSend}
                              className='messageToSend'
                            />
                            <h6>
                              {message || ' '}
                            </h6>
                          </div>
                          <button type="submit" disabled={isSubmitting} className='SubmitMessageToSendNow'>
                            Broadcast message
                          </button>
                        </>
                      }
                    </form>
                  )}
                </Formik>
              </div>
              <div className='WeatherBoxTemp'>
                <div className='TopWeatherBox'>
                  Température Actuelle
                </div>
                <div className='BottomWeatherBox'>
                  <div className='LeftWeatherBox'>
                    <div>
                      Arduino
                    </div>
                    <div>
                      {formatReading(insideTemp)}°C
                    </div>
                  </div>
                  <div className='MiddleWeatherBox'>
                    <div>
                      Sous-sol
                    </div>
                    <div>
                      {formatReading(insideTemp2)}°C
                    </div>
                  </div>
                  <div className='RightWeatherBox'>
                    <div>
                      Extérieur
                    </div>
                    <div>
                      {formatReading(outsideTemp)}°C
                    </div>
                  </div>
                </div>
              </div>
              <div className='WeatherBoxHumi'>
                <div className='TopWeatherBox'>
                  Humidité Actuelle
                </div>
                <div className='BottomWeatherBox'>
                  <div className='LeftWeatherBox'>
                    <div>
                      Arduino
                    </div>
                    <div>
                      {formatReading(insideHumi)}%
                    </div>
                  </div>
                  <div className='MiddleWeatherBox'>
                    <div>
                      Sous-sol
                    </div>
                    <div>
                      {formatReading(insideHumi2)}%
                    </div>
                  </div>
                  <div className='RightWeatherBox'>
                    <div>
                      Extérieur
                    </div>
                    <div>
                      {formatReading(outsideHumi)}%
                    </div>
                  </div>
                </div>
                <div style={{display: 'flex', justifyContent: 'center', marginTop: 16}}>
                  <Toggle
                    name={'A/C'}
                    state={acState}
                    trigger={triggerAC}
                  />
                  <div style={{width: 16}} />
                  <Toggle
                    name={'Light'}
                    state={lightState}
                    trigger={triggerOutsideLight}
                  />
                </div>
              </div>
              <div style={{marginTop: 5}}>
               <MessageInfo
                  broadcastEnable={broadcastEnable}
                  broadcastTime={broadcastTime}
                  message={broadcastMessage}
                />
              </div>
            </div>
          </div>
        </div>
      }
      <HomeDevices accessToken={cookies.accessToken} />
      <div style={{height: 32}} />
    </div>
  );
};

export default Control;
