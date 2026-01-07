import root from 'window-or-global';
import React from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import Player from './player';

export default (id, options) => {
  const rootEl = root.document.getElementById(id);
  const rootInstance = createRoot(rootEl);
  rootInstance.render(<App options={options} id={id} />);
};
const App = ({ options, id }) => <Player options={options} key={`player-${id}`} />;
