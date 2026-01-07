import React from 'react';

/**
 * Context and Reducer for managing the global state of all audio decks.
 */
const ContextPlayerState = React.createContext();

/**
 * Initial state factory
 * @param {number} deckCount - Number of decks to initialize
 * @returns {object} - Initial state with empty media for each deck
 */
const initialState = ({ deckCount }) => {
  const decks = [];
  for (let i = 0; i < deckCount; i += 1) {
    decks.push({ media: {}, state: 'stop' });
  }
  return { decks: [...decks] };
};

// Available actions for the state reducer
const ACTIONS = {
  assignDeck: 0, // Updates the media or state of one or more decks
};

/**
 * Reducer for handling state transitions
 */
const reducer = (state, action) => {
  let newState;
  switch (action.type) {
    case ACTIONS.assignDeck:
      newState = { ...state, decks: [...action.payload] };
      break;
    default:
      return state;
  }
  // Persistence
  try {
    localStorage.setItem('safir_player_state_v1', JSON.stringify(newState));
  } catch (e) {
    console.warn('Failed to save state to localStorage', e);
  }
  return newState;
};

/**
 * Provider component that wraps the application and provides access to the player state.
 */
const ContextPlayerStateProvider = (props) => {
  // Initialize state from localStorage or default
  const init = (initialProps) => {
    try {
      const saved = localStorage.getItem('safir_player_state_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Validating structure might be needed here, but assuming it's correct for now
        if (parsed && parsed.decks && parsed.decks.length === initialProps.deckCount) {
          // Resume state from localStorage (including playback)
          return { decks: parsed.decks };
        }
      }
    } catch (e) {
      console.warn('Failed to load state from localStorage', e);
    }
    return initialState(initialProps);
  };

  const [state, dispatch] = React.useReducer(reducer, props, init);
  const value = { state, dispatch };
  const { children } = props;
  return <ContextPlayerState.Provider value={value}>{children}</ContextPlayerState.Provider>;
};

const ContextPlayerStateConsumer = ContextPlayerState.Consumer;

export {
  ContextPlayerState, ContextPlayerStateProvider, ContextPlayerStateConsumer, ACTIONS,
};
