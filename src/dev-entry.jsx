import sfirPlayer from './app';
import options from './data';

const render = () => {
    // Clear existing player if any (simple approach)
    const container = document.getElementById('player');
    if (container) {
        container.innerHTML = '';
    }
    // Re-initialize
    window.player = sfirPlayer('player', options);
};

render();

// HMR for data updates
if (module.hot) {
    module.hot.accept('./data', () => {
        // When data changes, re-render
        // Note: This might re-mount the React app. 
        // Ideally we'd update the context state, but this is a good first step.
        render();
    });

    module.hot.accept('./app', () => {
        render();
    })
}
