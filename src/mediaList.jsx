import React, { useContext } from 'react';
import { ContextPlayerState, ACTIONS } from './player-state';

/**
 * Button component for assigning a media file to a specific deck.
 */
const Assign2DeckBtn = (props) => {
  const { media, index } = props;
  const {
    state: { decks },
    dispatch,
  } = useContext(ContextPlayerState);

  const click = () => {
    const newDecks = [...decks];
    newDecks[index] = { ...newDecks[index], media };
    dispatch({ type: ACTIONS.assignDeck, payload: newDecks });
  };

  const isDisabled = decks[index].state !== 'stop';

  return (
    <button
      type="button"
      disabled={isDisabled}
      className="deck-btn"
      key={`Assign2DeckBtn-${index.toString()}`}
      onClick={click}
    >
      {index + 1}
    </button>
  );
};

/**
 * Component that renders a list of assignment buttons for all available decks.
 */
const Assign2Deck = (props) => {
  const { media, deckCount } = props;
  const deckBtn = [];
  for (let i = 0; i < deckCount; i += 1) {
    deckBtn.push(<Assign2DeckBtn media={media} index={i} key={`Assign2Deck-${i.toString()}`} />);
  }
  return deckBtn;
};

/**
 * MediaList Component
 * Renders a list of available media files with buttons to assign them to playback decks.
 */
export default (props) => {
  const { media, deckCount } = props;
  const items = [];

  for (let i = 0; i < media.length; i += 1) {
    items.push(
      <li className="media-item" key={`${media[i].filename}-${i}`}>
        <span className="media-name" title={media[i].filename}>
          {media[i].filename}
        </span>
        <div className="deck-btn-group">
          <Assign2Deck media={media[i]} deckCount={deckCount} />
        </div>
      </li>,
    );
  }

  return <ul className="media-list">{items}</ul>;
};
