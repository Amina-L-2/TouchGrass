import { Component, signal, computed } from '@angular/core';

interface Chapter {
  time: number;
  title: string;
}

interface InfoCue {
  start: number;
  end: number;
  text: string;
}

interface Question {
  time: number;
  text: string;
  options: string[];
  correctIndex: number;
}

@Component({
  imports: [],
  selector: 'app-video-player',
  styleUrl: './video-player.component.css',
  templateUrl: './video-player.component.html',
})
export class VideoPlayerComponent {
  // Adjust these seconds to the real moments of touchGrassSong.
  readonly speeds = [0.5, 1, 1.25, 1.5, 2];

  readonly chapters: Chapter[] = [
    { time: 0, title: 'Intro' },
    { time: 30, title: 'Chorus' },
    { time: 60, title: 'Outro' },
  ];

  // Random facts that will pop up during video
  readonly infoCues: InfoCue[] = [
    { start: 5, end: 12, text: 'Touching grass means going outside and physically touching grass.' },
    { start: 20, end: 30, text: 'Several studies link time in nature with lower stress levels.' },
    { start: 45, end: 55, text: 'Walking barefoot on grass is sometimes called "grounding", although the evidence is still limited.' },
  ];

  // question: the video pauses and waits for an answer.
  readonly question: Question = {
    time: 40,
    text: 'What do you need to do to touch grass?',
    options: ['Scroll on your phone', 'Go outside and walk on the grass', 'Order grass online'],
    correctIndex: 1,
  };

  currentTime = signal(0);
  duration = signal(0);
  isPlaying = signal(false);
  isMuted = signal(false);
  currentSpeed = signal(1);
  subtitlesOn = signal(true);
  error = signal('');

  questionShown = false;
  questionVisible = signal(false);
  selectedOption = signal<number | null>(null);
  feedback = signal('');

  // Text of the info cue that matches the current time.
  activeInfo = computed(() => {
    const time = this.currentTime();
    return this.infoCues.find((cue) => time >= cue.start && time < cue.end)?.text ?? '';
  });

  formatTime(seconds: number): string {
    const total = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
    const minutes = Math.floor(total / 60);
    const secs = (total % 60).toString().padStart(2, '0');
    return `${minutes}:${secs}`;
  }

  loadDuration(video: HTMLVideoElement) {
    this.duration.set(Number.isFinite(video.duration) ? video.duration : 0);
  }

  // timeupdate-> updates the time and checks whether the question must appear.
  updateTime(video: HTMLVideoElement) {
    this.currentTime.set(video.currentTime);

    if (!this.questionShown && video.currentTime >= this.question.time) {
      this.questionShown = true;
      video.pause();
      this.feedback.set('');
      this.questionVisible.set(true);
    }
  }

  // blocks playback while the question is waiting for an answer.
  onPlay(video: HTMLVideoElement) {
    if (this.questionVisible()) {
      video.pause();
      return;
    }
    this.isPlaying.set(true);
  }

  togglePlay(video: HTMLVideoElement) {
    if (video.paused) {
      void video.play().catch(() => this.error.set("The video can't be played right now."));
    } else {
      video.pause();
    }
  }

  restart(video: HTMLVideoElement) {
    video.pause();
    video.currentTime = 0;
    this.questionShown = false;
    this.questionVisible.set(false);
    this.selectedOption.set(null);
    this.feedback.set('');
    this.error.set('');
  }

  seek(video: HTMLVideoElement, value: string) {
    video.currentTime = Number(value);
  }

  changeVolume(video: HTMLVideoElement, value: string) {
    video.volume = Number(value);
    if (video.volume > 0) {
      video.muted = false;
      this.isMuted.set(false);
    }
  }

  toggleMute(video: HTMLVideoElement) {
    video.muted = !video.muted;
    this.isMuted.set(video.muted);
  }

  changeSpeed(video: HTMLVideoElement, value: string) {
    video.playbackRate = Number(value);
    this.currentSpeed.set(Number(value));
  }

  // The <track> is the Spanish subtitles file, switch it between showing and hidden.
  toggleSubtitles(video: HTMLVideoElement) {
    const subtitleTrack = video.textTracks[0];
    if (!subtitleTrack) return;
    const show = subtitleTrack.mode !== 'showing';
    subtitleTrack.mode = show ? 'showing' : 'hidden';
    this.subtitlesOn.set(show);
  }

  // function to jump to a moment in the video.
  goTo(video: HTMLVideoElement, seconds: number) {
    video.currentTime = seconds;
  }

  answer(video: HTMLVideoElement) {
    const index = this.selectedOption();
    if (index === null) return;

    this.feedback.set(
      index === this.question.correctIndex
        ? 'Correct!'
        : 'Not quite. The right answer was: ' + this.question.options[this.question.correctIndex],
    );
    this.questionVisible.set(false);
    this.selectedOption.set(null);

    // After the answer, the video resumes.
    void video.play().catch(() => this.error.set("The video can't be played right now."));
  }

  // Shown when the video fails to load 
  onLoadError() {
    this.error.set("The video couldn't be loaded. Check that the file exists and that the format is supported.");
  }
}





/*
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
@Component({selector:'app-video-player',standalone:true,templateUrl:'./video-player.component.html',styleUrl:'./video-player.component.css'})
export class VideoPlayerComponent implements AfterViewInit, OnDestroy {
  // Només assignem les fonts quan el vídeo entra a la zona visible.
  @ViewChild('animation') videoRef!: ElementRef<HTMLVideoElement>;
  videoVisible = false;
  private observer?: IntersectionObserver;

  ngAfterViewInit(): void {
    if (!('IntersectionObserver' in window)) {
      this.activateVideo(); // Alternativa per a navegadors antics
      return;
    }
    this.observer = new IntersectionObserver(([entry]) => {
      this.videoVisible = entry.isIntersecting;
      if (entry.isIntersecting) {
        this.activateVideo();
        this.observer?.disconnect();
      }
    }, { rootMargin: '100px' });
    this.observer.observe(this.videoRef.nativeElement);
  }

  private activateVideo(): void {
    this.vi></video>deoVisible = true;
    const video = this.videoRef.nativeElement;
    // Assignació imperativa de fonts perquè el navegador les detecti immediatament.
    const mp4 = video.querySelector<HTMLSourceElement>('[data-format="mp4"]');
    const webm = video.querySelector<HTMLSourceElement>('[data-format="webm"]');
    if (mp4) mp4.src = '/video/touchGrassAnimation.mp4';
    if (webm) webm.src = '/video/touchGrassAnimation.webm';
    video.load();
  }

  ngOnDestroy(): void { this.observer?.disconnect(); }
}
*/