// Speech to Text and Text to Speech functionality
document.addEventListener('DOMContentLoaded', () => {
    // Tab switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            // Remove active class from all tabs and contents
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active class to clicked tab and corresponding content
            btn.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });

    // ==================== SPEECH TO TEXT ====================
    let recognition = null;
    let isRecording = false;

    // Check if browser supports Speech Recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        const startRecordingBtn = document.getElementById('start-recording');
        const sttOutput = document.getElementById('stt-output');
        const statusIndicator = document.querySelector('.status-indicator');
        const statusText = document.querySelector('.status-text');
        const copyBtn = document.getElementById('copy-stt-btn');

        let finalTranscript = '';

        recognition.onresult = (event) => {
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript + ' ';
                } else {
                    interimTranscript += transcript;
                }
            }

            sttOutput.innerHTML = `<p>${finalTranscript}</p><p style="color: var(--text-muted); font-style: italic;">${interimTranscript}</p>`;
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            statusText.textContent = 'Error: ' + event.error;
            stopRecording();
        };

        recognition.onend = () => {
            if (isRecording) {
                recognition.start(); // Restart if still recording
            }
        };

        startRecordingBtn.addEventListener('click', () => {
            if (!isRecording) {
                startRecording();
            } else {
                stopRecording();
            }
        });

        function startRecording() {
            isRecording = true;
            finalTranscript = '';
            sttOutput.innerHTML = '<p class="placeholder-text">Listening...</p>';
            startRecordingBtn.classList.add('recording');
            startRecordingBtn.querySelector('.btn-text').textContent = 'Stop Recording';
            statusIndicator.classList.add('recording');
            statusText.textContent = 'Recording...';
            recognition.start();
        }

        function stopRecording() {
            isRecording = false;
            startRecordingBtn.classList.remove('recording');
            startRecordingBtn.querySelector('.btn-text').textContent = 'Start Recording';
            statusIndicator.classList.remove('recording');
            statusText.textContent = 'Ready';
            recognition.stop();
        }

        // Copy to clipboard
        copyBtn.addEventListener('click', () => {
            const text = finalTranscript.trim();
            if (text) {
                navigator.clipboard.writeText(text).then(() => {
                    copyBtn.innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M5 10L8 13L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
                    setTimeout(() => {
                        copyBtn.innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M13 3H5C3.89543 3 3 3.89543 3 5V13" stroke="currentColor" stroke-width="2"/><rect x="7" y="7" width="10" height="10" rx="2" stroke="currentColor" stroke-width="2"/></svg>';
                    }, 2000);
                });
            }
        });
    } else {
        document.getElementById('start-recording').disabled = true;
        document.getElementById('stt-output').innerHTML = '<p style="color: var(--text-muted);">Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.</p>';
    }

    // ==================== TEXT TO SPEECH ====================
    const synth = window.speechSynthesis;
    const ttsInput = document.getElementById('tts-input');
    const voiceSelect = document.getElementById('voice-select');
    const speedSlider = document.getElementById('speed-slider');
    const speedValue = document.getElementById('speed-value');
    const pitchSlider = document.getElementById('pitch-slider');
    const pitchValue = document.getElementById('pitch-value');
    const playBtn = document.getElementById('play-speech');
    const stopBtn = document.getElementById('stop-speech');

    let voices = [];
    let currentUtterance = null;
    let isSpeaking = false;

    // Load available voices
    function loadVoices() {
        voices = synth.getVoices();
        voiceSelect.innerHTML = '<option value="">Default Voice</option>';

        voices.forEach((voice, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `${voice.name} (${voice.lang})`;
            if (voice.default) {
                option.textContent += ' - Default';
            }
            voiceSelect.appendChild(option);
        });
    }

    // Load voices on page load and when they change
    loadVoices();
    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Update slider values
    speedSlider.addEventListener('input', (e) => {
        speedValue.textContent = parseFloat(e.target.value).toFixed(1) + 'x';
    });

    pitchSlider.addEventListener('input', (e) => {
        pitchValue.textContent = parseFloat(e.target.value).toFixed(1) + 'x';
    });

    // Play speech
    playBtn.addEventListener('click', () => {
        if (isSpeaking) {
            pauseSpeech();
        } else {
            playSpeech();
        }
    });

    // Stop speech
    stopBtn.addEventListener('click', () => {
        stopSpeech();
    });

    function playSpeech() {
        const text = ttsInput.value.trim();
        if (!text) {
            alert('Please enter some text to convert to speech.');
            return;
        }

        // Cancel any ongoing speech
        synth.cancel();

        currentUtterance = new SpeechSynthesisUtterance(text);

        // Set voice
        const selectedVoiceIndex = voiceSelect.value;
        if (selectedVoiceIndex) {
            currentUtterance.voice = voices[selectedVoiceIndex];
        }

        // Set rate and pitch
        currentUtterance.rate = parseFloat(speedSlider.value);
        currentUtterance.pitch = parseFloat(pitchSlider.value);

        // Event handlers
        currentUtterance.onstart = () => {
            isSpeaking = true;
            playBtn.classList.add('playing');
            playBtn.querySelector('.play-icon').style.display = 'none';
            playBtn.querySelector('.pause-icon').style.display = 'block';
            playBtn.querySelector('.btn-text').textContent = 'Pause';
        };

        currentUtterance.onend = () => {
            isSpeaking = false;
            playBtn.classList.remove('playing');
            playBtn.querySelector('.play-icon').style.display = 'block';
            playBtn.querySelector('.pause-icon').style.display = 'none';
            playBtn.querySelector('.btn-text').textContent = 'Play Speech';
        };

        currentUtterance.onerror = (event) => {
            console.error('Speech synthesis error:', event);
            stopSpeech();
        };

        synth.speak(currentUtterance);
    }

    function pauseSpeech() {
        if (synth.speaking) {
            synth.cancel();
            isSpeaking = false;
            playBtn.classList.remove('playing');
            playBtn.querySelector('.play-icon').style.display = 'block';
            playBtn.querySelector('.pause-icon').style.display = 'none';
            playBtn.querySelector('.btn-text').textContent = 'Play Speech';
        }
    }

    function stopSpeech() {
        synth.cancel();
        isSpeaking = false;
        playBtn.classList.remove('playing');
        playBtn.querySelector('.play-icon').style.display = 'block';
        playBtn.querySelector('.pause-icon').style.display = 'none';
        playBtn.querySelector('.btn-text').textContent = 'Play Speech';
    }

    // Add pause icon to play button
    const pauseIcon = document.createElement('svg');
    pauseIcon.setAttribute('width', '24');
    pauseIcon.setAttribute('height', '24');
    pauseIcon.setAttribute('viewBox', '0 0 24 24');
    pauseIcon.setAttribute('fill', 'none');
    pauseIcon.classList.add('pause-icon');
    pauseIcon.style.display = 'none';
    pauseIcon.innerHTML = '<rect x="6" y="4" width="4" height="16" fill="currentColor"/><rect x="14" y="4" width="4" height="16" fill="currentColor"/>';
    playBtn.insertBefore(pauseIcon, playBtn.querySelector('.btn-text'));
});
