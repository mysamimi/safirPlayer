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
  switch (action.type) {
    case ACTIONS.assignDeck:
      return { ...state, decks: [...action.payload] };
    default:
      return state;
  }
};

/**
 * Provider component that wraps the application and provides access to the player state.
 */
const ContextPlayerStateProvider = (props) => {
  const [state, dispatch] = React.useReducer(reducer, initialState(props));
  const value = { state, dispatch };
  const { children } = props;
  return <ContextPlayerState.Provider value={value}>{children}</ContextPlayerState.Provider>;
};

const ContextPlayerStateConsumer = ContextPlayerState.Consumer;

export {
  ContextPlayerState, ContextPlayerStateProvider, ContextPlayerStateConsumer, ACTIONS,
};
