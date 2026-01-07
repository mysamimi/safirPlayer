import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { ContextPlayerStateProvider } from './player-state';
import MediaList from './mediaList';
import Deck from './deck';

/**
 * Player Component
 * The main container for the Safir Audio Player.
 * It sets up the state provider and lays out the media list and audio decks in a grid.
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
      <Container>
        <Row>
          <Col md={4}>
            <h4>Media Library</h4>
            <MediaList media={media} deckCount={deckCount} />
          </Col>
          <Col md={8}>
            <h4>Audio Decks</h4>
            {decks}
          </Col>
        </Row>
      </Container>
    </ContextPlayerStateProvider>
  );
};
