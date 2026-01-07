import React, {
  useContext, useRef, useState, useEffect,
} from 'react';
import {
  Container, Row, Col, Alert, Button, Badge,
} from 'react-bootstrap';
import { ContextPlayerState, ACTIONS } from './player-state';


/**
 * Deck Component
 * Represents an individual audio player deck with playback controls,
 * volume transitions (fade in/out), and dimming functionality.
 */
export default (props) => {
  const { id } = props;
  const index = id - 1;
  const audioRef = useRef(null);
  const {
    state: { decks },
    dispatch,
  } = useContext(ContextPlayerState);
  const [stop, setStop] = useState(0);
  const [tick, setTick] = useState(0);
  const [time, setTime] = useState({
    current: '-',
    remain: '-',
    duration: '-',
  });

  // Ticker for handling smooth volume transitions (1 tick = 100ms)
  useEffect(
    () => {
      const timer1 = setInterval(() => {
        setTick(prevTick => prevTick + 1);
      }, 100);

      return () => {
        clearInterval(timer1);
      };
    },
    [],
  );

  // const [progress, setProgress] = useState({
  //   inProgress: false, step: 0, value: 0, stopPoint: 0,
  // });
  const name = decks[index].media.filename || '';
  const volume = Math.round((decks[index].media.volume || 0) * 100);
  const fadeIn = Math.round((decks[index].media.fade_in || 0) / 100) / 10;
  const fadeOut = Math.round((decks[index].media.fade_out || 0) / 100) / 10;
  const src = decks[index].media.filename ? `media/${decks[index].media.filename}` : '';

  const stepFadeIn = decks[index].media.volume / (decks[index].media.fade_in / 100);
  const stepFadeOut = decks[index].media.volume / (decks[index].media.fade_out / 100);
  switch (decks[index].state) {
    case 'fadeIn':
      // Prepare for fade-in: reset volume and start playback
      audioRef.current.volume = 0;
      audioRef.current.play();
      decks[index].state = 'fadingIn';

      // If this track is 'solo', fade out all other tracks
      if (decks[index].media.solo) {
        Object.keys(decks).forEach((i) => {
          if (i !== index && decks[i].state === 'play') {
            decks[i].state = 'fadeOut';
          }
        });
      }
      // If this track has a 'dim' value, dim all other active tracks
      else if (typeof decks[index].media.dim === 'number') {
        Object.keys(decks).forEach((i) => {
          const deckId = parseInt(i, 10);
          if (deckId !== index && (decks[i].state === 'play' || decks[i].state === 'dimmingOut')) {
            decks[i].state = 'dimIn';
            decks[i].dimmedBy = index;
          }
        });
      }
      dispatch({ type: ACTIONS.assignDeck, payload: { ...decks } });
      setTick(0);
      setStop(decks[index].media.fade_in / 100);
      break;

    case 'fadingIn':
      // Gradually increase volume until target volume is reached
      if (tick <= stop) {
        const targetedVilume = decks[index].media.volume;
        const vol = audioRef.current.volume + stepFadeIn;
        if (vol >= 1) {
          audioRef.current.volume = 1;
        } else if (vol <= targetedVilume) {
          audioRef.current.volume = vol;
        } else {
          audioRef.current.volume = targetedVilume;
        }
      } else {
        decks[index].state = 'play';
        dispatch({ type: ACTIONS.assignDeck, payload: { ...decks } });
      }
      break;

    case 'fadeOut':
      // Prepare for fade-out: set state and restoration logic
      decks[index].state = 'fadingOut';
      // If this track was dimming others, restore their volume
      if (typeof decks[index].media.dim === 'number') {
        Object.keys(decks).forEach((i) => {
          const deckId = parseInt(i, 10);
          if (deckId !== index && decks[i].dimmedBy === index) {
            decks[i].state = 'dimOut';
            delete decks[i].dimmedBy;
          }
        });
      }
      dispatch({ type: ACTIONS.assignDeck, payload: { ...decks } });
      setTick(0);
      setStop(decks[index].media.fade_out / 100);
      break;

    case 'fadingOut':
      // Gradually decrease volume until audio is stopped
      if (tick <= stop) {
        const vol = audioRef.current.volume - stepFadeOut;
        if (vol < 0) {
          audioRef.current.volume = 0;
        } else if (vol >= 0) {
          audioRef.current.volume = vol;
        } else {
          audioRef.current.volume = 0;
          decks[index].state = 'stop';
          dispatch({ type: ACTIONS.assignDeck, payload: { ...decks } });
          audioRef.current.pause();
        }
      } else {
        decks[index].state = 'stop';
        dispatch({ type: ACTIONS.assignDeck, payload: { ...decks } });
        audioRef.current.pause();
      }
      break;

    case 'dimIn':
      // Prepare for dimming transition
      decks[index].state = 'dimmingIn';
      dispatch({ type: ACTIONS.assignDeck, payload: { ...decks } });
      setTick(0);
      setStop(10); // 1s dimming duration
      break;

    case 'dimmingIn': {
      // Gradually decrease volume to the 'dim' level of the triggering track
      const dimmingDeck = decks[decks[index].dimmedBy];
      const dimLevel = (dimmingDeck && dimmingDeck.media && typeof dimmingDeck.media.dim === 'number') ? dimmingDeck.media.dim : 0.2;
      const stepDimIn = (decks[index].media.volume - dimLevel) / 10;
      if (tick <= stop) {
        const vol = audioRef.current.volume - stepDimIn;
        if (vol <= dimLevel) {
          audioRef.current.volume = dimLevel;
        } else {
          audioRef.current.volume = vol;
        }
      } else {
        decks[index].state = 'dimmed';
        dispatch({ type: ACTIONS.assignDeck, payload: { ...decks } });
      }
      break;
    }

    case 'dimOut':
      // Prepare for volume restoration transition
      decks[index].state = 'dimmingOut';
      dispatch({ type: ACTIONS.assignDeck, payload: { ...decks } });
      setTick(0);
      setStop(10); // 1s restore duration
      break;

    case 'dimmingOut': {
      // Gradually restore volume to the original target volume
      const targetedVolume = decks[index].media.volume;
      const stepDimOut = (targetedVolume - audioRef.current.volume) / 10;
      if (tick <= stop) {
        const vol = audioRef.current.volume + stepDimOut;
        if (vol >= targetedVolume) {
          audioRef.current.volume = targetedVolume;
        } else {
          audioRef.current.volume = vol;
        }
      } else {
        decks[index].state = 'play';
        dispatch({ type: ACTIONS.assignDeck, payload: { ...decks } });
      }
      break;
    }

    default:
      break;
  }
  let badgeState = 'warning';
  switch (decks[index].state) {
    case 'play':
      badgeState = 'danger';
      break;
    case 'stop':
      badgeState = 'success';
      break;
    default:
      break;
  }
  return (
    <Alert variant="dark">
      <Alert.Heading>
        Deck
        {' '}
        {id}
      </Alert.Heading>
      <Container>
        <Row>
          <audio
            ref={audioRef}
            src={src}
            onEnded={() => {
              decks[index].state = 'stop';
              dispatch({ type: ACTIONS.assignDeck, payload: { ...decks } });
            }}
            onTimeUpdate={() => {
              if (audioRef.current.duration > 0) {
                const current = Math.ceil(audioRef.current.currentTime);
                const duration = Math.ceil(audioRef.current.duration);
                const remain = Math.ceil(audioRef.current.duration - audioRef.current.currentTime);
                setTime({
                  current,
                  duration,
                  remain,
                });
              }
            }}
          />
        </Row>
        <Row>
          <Col>
            <Button
              variant="warning"
              size="sm"
              disabled={decks[index].state !== 'stop'}
              onClick={() => {
                decks[index].state = 'fadeIn';
                dispatch({ type: ACTIONS.assignDeck, payload: { ...decks } });
              }}
            >
              Play
            </Button>
          </Col>
          <Col>
            <Button
              variant="warning"
              size="sm"
              disabled={decks[index].state !== 'play'}
              onClick={() => {
                decks[index].state = 'fadeOut';
                dispatch({ type: ACTIONS.assignDeck, payload: { ...decks } });
              }}
            >
              Stop
            </Button>
          </Col>
          <Col>
            <Badge variant={badgeState}>{decks[index].state}</Badge>
          </Col>
        </Row>
        <Row>
          <Col>
            <Alert variant="success">
              {name.replace('.mp3', '')}
            </Alert>
          </Col>
          <Col>
            <Badge variant={(time.remain < 30 ? 'danger' : 'info')}>{time.remain}</Badge>
            <Badge variant="light">{time.current}</Badge>
            <Badge variant="dark">{time.duration}</Badge>
          </Col>
        </Row>
        <Row>
          <Col>Volume</Col>
          <Col>Fade In</Col>
          <Col>Fade Out</Col>
        </Row>
        <Row>
          <Col>{`${volume}%`}</Col>
          <Col>{`${fadeIn}s`}</Col>
          <Col>{`${fadeOut}s`}</Col>
        </Row>
      </Container>
    </Alert>
  );
};
