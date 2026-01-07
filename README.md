# Safir Audio Player

A professional multi-deck audio player built with React and Webpack, designed for broadcasters and live events. It supports concurrent playback, smooth volume transitions, and specialized mixing modes.

## Core Features

- **Multi-Deck Architecture**: Play multiple audio tracks concurrently across separate decks.
- **Smart Transitions**:
  - **Solo Mode**: Focus on one track while automatically fading out all other active decks.
  - **Dimming Mode**: Automatically lower (dim) the volume of background tracks when a specific "dim-enabled" track (like a narration) starts playing. Volume is restored once the track stops.
- **Customizable Fading**: Precise control over fade-in and fade-out durations for every media file.
- **State Persistence**: Real-time playback status tracking (Play, Stop, Dimmed, etc.) with visual feedback.

## Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (Recommended version v16 or higher)

### Setup
1. Clone the repository and navigate to the project directory.
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application
To start the development server:
```bash
npm start
```
The application will be served at [http://localhost:9001](http://localhost:9001).

## Media Configuration

The player is configured via an `options` object in `index-dev.ejs` (or your main HTML entry point).

### Media Object Properties

| Property | Type | Description |
| :--- | :--- | :--- |
| `filename` | String | Name of the file in the `media/` folder. |
| `volume` | Number | Target volume level (0.0 to 1.0). |
| `fade_in` | Number | Fade-in duration in milliseconds. |
| `fade_out` | Number | Fade-out duration in milliseconds. |
| `solo` | Boolean | If true, stops all other decks when this starts. |
| `dim` | Number | (Optional) Dim level for other decks (e.g., 0.2) when this track plays. |

### Example Configuration
```javascript
var options = {
  "deckCount": 2,
  "media": [
    {
      "filename": "BackgroundMusic.mp3",
      "volume": 0.70,
      "fade_in": 1000,
      "fade_out": 3000,
      "solo": false
    },
    {
      "filename": "Narration.wav",
      "volume": 1.0,
      "fade_in": 500,
      "fade_out": 1000,
      "solo": false,
      "dim": 0.2
    }
  ]
};
```

## Adding Your Own Media
1. Place your audio files (mp3, wav, m4a) into the `media/` directory.
2. Update the `options.media` array in the entry file to include your new tracks.

## Troubleshooting

### Node.js OpenSSL Compatibility
If you encounter an `ERR_OSSL_EVP_UNSUPPORTED` error on newer Node.js versions (v17+), run the following command before starting the server:

```bash
export NODE_OPTIONS=--openssl-legacy-provider
npm start
```

## License
ISC
