import React from 'react';
import { ContextPlayerStateProvider } from './player-state';
import MediaList from './mediaList';
import Deck from './deck';

/**
 * Player Component
 * The main container for the Safir Audio Player.
 * It sets up the state provider and lays out the media list and audio decks.
 */
export default (props) => {
  const { options: { media, deckCount } } = props;
  const decks = [];

  // Generate the requested number of audio decks
  for (let i = 1; i <= deckCount; i += 1) {
    decks.push(<Deck id={i} key={`Deck_${i}`} />);
  }

  return (
    <ContextPlayerStateProvider deckCount={deckCount}>
      <div className="app-container">
        <div className="media-column">
          <h2 className="column-header">Media Library</h2>
          <MediaList media={media} deckCount={deckCount} />
        </div>
        <div className="decks-column">
          <h2 className="column-header">Audio Decks</h2>
          {decks}
        </div>
      </div>
    </ContextPlayerStateProvider>
  );
};
