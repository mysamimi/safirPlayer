import React, {
  useContext, useRef, useState, useEffect,
} from 'react';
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
  const volumeValue = Math.round((decks[index].media.volume || 0) * 100);
  const fadeIn = Math.round((decks[index].media.fade_in || 0) / 100) / 10;
  const fadeOut = Math.round((decks[index].media.fade_out || 0) / 100) / 10;
  const src = decks[index].media.filename ? `media/${decks[index].media.filename}` : undefined;

  const stepFadeIn = decks[index].media.volume / (decks[index].media.fade_in / 100);
  const stepFadeOut = decks[index].media.volume / (decks[index].media.fade_out / 100);

  useEffect(() => {
    if (!audioRef.current) return;
    const currentDeck = decks[index];
    const newDecks = [...decks];

    switch (currentDeck.state) {
      case 'fadeIn':
        audioRef.current.volume = 0;
        audioRef.current.play().catch(e => console.error('Play failed:', e));
        newDecks[index] = { ...currentDeck, state: 'fadingIn' };
        if (currentDeck.media.solo) {
          newDecks.forEach((d, i) => {
            if (i !== index && d.state === 'play') {
              newDecks[i] = { ...d, state: 'fadeOut' };
            }
          });
        } else if (typeof currentDeck.media.dim === 'number') {
          newDecks.forEach((d, i) => {
            if (i !== index && (d.state === 'play' || d.state === 'dimmingOut')) {
              newDecks[i] = { ...d, state: 'dimIn', dimmedBy: index };
            }
          });
        }
        dispatch({ type: ACTIONS.assignDeck, payload: newDecks });
        setTick(0);
        setStop(currentDeck.media.fade_in / 100);
        break;

      case 'fadeOut':
        newDecks[index] = { ...currentDeck, state: 'fadingOut' };
        if (typeof currentDeck.media.dim === 'number') {
          newDecks.forEach((d, i) => {
            if (i !== index && d.dimmedBy === index) {
              const updatedDeck = { ...d, state: 'dimOut' };
              delete updatedDeck.dimmedBy;
              newDecks[i] = updatedDeck;
            }
          });
        }
        dispatch({ type: ACTIONS.assignDeck, payload: newDecks });
        setTick(0);
        setStop(currentDeck.media.fade_out / 100);
        break;

      case 'dimIn':
        newDecks[index] = { ...currentDeck, state: 'dimmingIn' };
        dispatch({ type: ACTIONS.assignDeck, payload: newDecks });
        setTick(0);
        setStop(10);
        break;

      case 'dimOut':
        newDecks[index] = { ...currentDeck, state: 'dimmingOut' };
        dispatch({ type: ACTIONS.assignDeck, payload: newDecks });
        setTick(0);
        setStop(10);
        break;

      case 'play':
      case 'dimmed':
        if (audioRef.current.paused) {
          const targetVol = currentDeck.state === 'dimmed'
            ? (currentDeck.media.dim ?? 0.2)
            : (currentDeck.media.volume || 1);
          audioRef.current.volume = targetVol;
          audioRef.current.play().catch((e) => console.warn('Resume failed', e));
        }
        break;

      default:
        break;
    }
  }, [decks[index].state]);

  useEffect(() => {
    if (!audioRef.current) return;
    const currentDeck = decks[index];
    const newDecks = [...decks];

    switch (currentDeck.state) {
      case 'fadingIn':
        if (tick <= stop) {
          const targetedVolume = currentDeck.media.volume || 1;
          const vol = audioRef.current.volume + stepFadeIn;
          audioRef.current.volume = Math.min(vol, targetedVolume);
        } else {
          newDecks[index] = { ...currentDeck, state: 'play' };
          dispatch({ type: ACTIONS.assignDeck, payload: newDecks });
        }
        break;

      case 'fadingOut':
        if (tick <= stop) {
          const vol = audioRef.current.volume - stepFadeOut;
          if (vol <= 0) {
            audioRef.current.volume = 0;
            audioRef.current.pause();
            newDecks[index] = { ...currentDeck, state: 'stop' };
            dispatch({ type: ACTIONS.assignDeck, payload: newDecks });
          } else {
            audioRef.current.volume = vol;
          }
        } else {
          audioRef.current.pause();
          newDecks[index] = { ...currentDeck, state: 'stop' };
          dispatch({ type: ACTIONS.assignDeck, payload: newDecks });
        }
        break;

      case 'dimmingIn': {
        const dimmingDeck = decks[currentDeck.dimmedBy];
        const dimLevel = dimmingDeck?.media?.dim ?? 0.2;
        const stepDimIn = (currentDeck.media.volume - dimLevel) / 10;
        if (tick <= stop) {
          const vol = audioRef.current.volume - stepDimIn;
          audioRef.current.volume = Math.max(vol, dimLevel);
        } else {
          newDecks[index] = { ...currentDeck, state: 'dimmed' };
          dispatch({ type: ACTIONS.assignDeck, payload: newDecks });
        }
        break;
      }

      case 'dimmingOut': {
        const targetedVolume = currentDeck.media.volume || 1;
        const stepDimOut = (targetedVolume - audioRef.current.volume) / 10;
        if (tick <= stop) {
          const vol = audioRef.current.volume + stepDimOut;
          audioRef.current.volume = Math.min(vol, targetedVolume);
        } else {
          newDecks[index] = { ...currentDeck, state: 'play' };
          dispatch({ type: ACTIONS.assignDeck, payload: newDecks });
        }
        break;
      }
      default:
        break;
    }
  }, [tick]);

  let badgeClass = 'badge-warning';
  let statusClass = 'deck-status-default';

  switch (decks[index].state) {
    case 'play':
      badgeClass = 'badge-danger';
      statusClass = 'deck-status-play';
      break;
    case 'stop':
      badgeClass = 'badge-success';
      statusClass = 'deck-status-stop';
      break;
    default:
      badgeClass = 'badge-warning';
      statusClass = 'deck-status-active'; // fades, dims, etc.
      break;
  }

  return (
    <div className={`glass-panel ${statusClass}`}>
      <div className="deck-header">
        <span>Deck {id}</span>
        <span className={`badge ${badgeClass}`}>{decks[index].state}</span>
      </div>

      <audio
        ref={audioRef}
        src={src}
        onEnded={() => {
          const newDecks = [...decks];
          newDecks[index] = { ...newDecks[index], state: 'stop' };
          dispatch({ type: ACTIONS.assignDeck, payload: newDecks });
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

      <div className="deck-controls">
        <button
          type="button"
          className="btn btn-warning"
          disabled={decks[index].state !== 'stop'}
          onClick={() => {
            const newDecks = [...decks];
            newDecks[index] = { ...newDecks[index], state: 'fadeIn' };
            dispatch({ type: ACTIONS.assignDeck, payload: newDecks });
          }}
        >
          Play
        </button>
        <button
          type="button"
          className="btn btn-warning"
          disabled={decks[index].state !== 'play'}
          onClick={() => {
            const newDecks = [...decks];
            newDecks[index] = { ...newDecks[index], state: 'fadeOut' };
            dispatch({ type: ACTIONS.assignDeck, payload: newDecks });
          }}
        >
          Stop
        </button>
      </div>

      <div className="deck-info">
        <span className="file-name">{name.replace('.mp3', '') || 'No Media'}</span>
        <div className="time-badges">
          <span className={`badge ${time.remain < 30 ? 'badge-danger' : 'badge-info'}`}>{time.remain}</span>
          <span className="badge badge-dark">{time.current} / {time.duration}</span>
        </div>
      </div>

      <div className="deck-stats">
        <div>
          <span className="stat-label">Volume</span>
          <div className="stat-value">{`${volumeValue}%`}</div>
        </div>
        <div>
          <span className="stat-label">Fade In</span>
          <div className="stat-value">{`${fadeIn}s`}</div>
        </div>
        <div>
          <span className="stat-label">Fade Out</span>
          <div className="stat-value">{`${fadeOut}s`}</div>
        </div>
        {decks[index].media.dim !== undefined && (
          <div>
            <span className="stat-label">Dim</span>
            <div className="stat-value">{`${Math.round(decks[index].media.dim * 100)}%`}</div>
          </div>
        )}
      </div>
    </div>
  );
};
