# Voice Intelligence

## Web NLP Demo: Speech to Text and Text to Speech

Voice Intelligence is a modern, browser-based project that demonstrates real-time speech recognition and natural
text-to-speech synthesis using the Web Speech API. All processing happens locally in the browser for privacy.

## Author

Murtaza Baig

## Features

- Real-time speech-to-text conversion
- Natural text-to-speech playback
- Adjustable voice, speed, and pitch controls
- Copy transcribed text with one click
- Responsive, modern UI

## Project Structure

```
voice-intelligence/
  index.html        # Home page
  project.html      # Demo page
  start.html        # Quick start page
  styles.css        # Main styles
  project.css       # Demo styles
  script.js         # Home page behavior
  project.js        # Demo functionality
```

## Getting Started

1. Open `index.html` in your browser, or
2. Serve locally for best results:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Browser Compatibility

Speech-to-text works in Chrome, Edge, and Safari. Firefox does not support the Web Speech API speech recognition.

## License

MIT. See `LICENSE`.
