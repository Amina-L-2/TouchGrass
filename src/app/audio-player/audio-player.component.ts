import { Component, signal, computed } from '@angular/core';

interface Track {
  title: string;
  src: string;
}

@Component({
  imports: [],
  selector: 'app-audio-player',
  templateUrl: './audio-player.component.html',
})
export class AudioPlayerComponent {
 
  tracks: Track[] = [
    { title: 'Nicky Youre, dazy - Sunroof', src: '/audio/Nicky Youre, dazy - Sunroof.mp3' },
    { title: 'Bob Marley & The Wailers - Three Little Birds', src: '/audio/Bob Marley & The Wailers - Three Little Birds.mp3' },
    { title: 'The Beatles - Blackbird', src: '/audio/The Beatles - Blackbird.mp3' },
  ];

  trackIndex = signal(0);
  currentTrack = computed(() => this.tracks[this.trackIndex()]);
  isPlaying = signal(false);
  currentTime = signal(0);
  duration = signal(0);
  error = signal('');

  // When true, the next track plays as soon as its src is ready (canplay).
  private playPending = false;

  formatTime(seconds: number): string {
    const total = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
    const minutes = Math.floor(total / 60);
    const secs = (total % 60).toString().padStart(2, '0');
    return `${minutes}:${secs}`;
  }

  loadDuration(player: HTMLAudioElement) {
    this.duration.set(Number.isFinite(player.duration) ? player.duration : 0);
  }

  updateTime(player: HTMLAudioElement) {
    this.currentTime.set(player.currentTime);
  }

  togglePlay(player: HTMLAudioElement) {
    if (player.paused) {
      void player.play().catch(() => this.error.set('Press Play to start the track.'));
    } else {
      player.pause();
    }
  }

  selectTrack(player: HTMLAudioElement, index: number) {
    if (index === this.trackIndex()) {
      this.togglePlay(player);
      return;
    }
    player.pause();
    this.error.set('');
    this.playPending = true;
    this.trackIndex.set(index);
  }

  previous(player: HTMLAudioElement) {
    const count = this.tracks.length;
    this.selectTrack(player, (this.trackIndex() + count - 1) % count);
  }

  next(player: HTMLAudioElement) {
    this.selectTrack(player, (this.trackIndex() + 1) % this.tracks.length);
  }

  // Changing src doesn't start playback by itself: we call play() when the new track is ready.
  playIfPending(player: HTMLAudioElement) {
    if (this.playPending) {
      this.playPending = false;
      void player.play().catch(() => this.error.set('Press Play to start the track.'));
    }
  }

  onLoadError() {
    this.playPending = false;
    this.error.set('This track could not be loaded. Check that the file exists in public/audio.');
  }
}