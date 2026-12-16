import wave
import math
import struct

def generate_tone(freq, duration, sample_rate=44100, volume=0.5):
    n_samples = int(duration * sample_rate)
    samples = []
    for i in range(n_samples):
        # Generate a sine wave with some harmonics for richness
        t = float(i) / sample_rate
        value = math.sin(2 * math.pi * freq * t)
        value += 0.5 * math.sin(2 * math.pi * (freq * 1.5) * t)  # 5th harmonic
        value += 0.25 * math.sin(2 * math.pi * (freq * 2) * t)    # Octave
        samples.append(int(value * volume * 32767))
    return samples

def save_wav(filename, samples, sample_rate=44100):
    with wave.open(filename, 'w') as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(sample_rate)
        for sample in samples:
            wav_file.writeframes(struct.pack('h', sample))

# Generate 5 tracks
track_data = [
    {"name": "track-1.wav", "freq": 261.63, "duration": 30}, # C4
    {"name": "track-2.wav", "freq": 293.66, "duration": 30}, # D4
    {"name": "track-3.wav", "freq": 329.63, "duration": 30}, # E4
    {"name": "track-4.wav", "freq": 349.23, "duration": 30}, # F4
    {"name": "track-5.wav", "freq": 392.00, "duration": 30}, # G4
]

for track in track_data:
    print(f"Generating {track['name']}...")
    samples = generate_tone(track['freq'], track['duration'])
    save_wav(f"E:/100 Days UI UX challenge/100-days-of-daily-ui/days/day-09-music-player/audio/{track['name']}", samples)

print("Audio generation complete.")
