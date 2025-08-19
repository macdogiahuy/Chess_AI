// Dịch vụ xử lý âm thanh cho ứng dụng
class SoundService {
  private sounds: Record<string, HTMLAudioElement> = {};
  private isMuted: boolean = false;

  constructor() {
    // Tạo sẵn các âm thanh
    this.preloadSounds();

    // Khôi phục trạng thái từ localStorage
    const savedMuted = localStorage.getItem('chessSoundMuted');
    if (savedMuted !== null) {
      this.isMuted = savedMuted === 'true';
    }
  }

  // Tải trước tất cả âm thanh
  private preloadSounds(): void {
    const soundFiles = {
      move: '/assets/sounds/move.mp3',
      capture: '/assets/sounds/capture.mp3',
      check: '/assets/sounds/check.mp3',
      castle: '/assets/sounds/castle.mp3',
      promote: '/assets/sounds/promote.mp3',
      checkmate: '/assets/sounds/checkmate.mp3',
      draw: '/assets/sounds/draw.mp3',
      notification: '/assets/sounds/notification.mp3',
      error: '/assets/sounds/error.mp3',
      lowTime: '/assets/sounds/low-time.mp3',
      gameStart: '/assets/sounds/game-start.mp3',
      gameEnd: '/assets/sounds/game-end.mp3',
    };

    // Tạo các đối tượng Audio
    Object.entries(soundFiles).forEach(([name, path]) => {
      this.sounds[name] = new Audio(path);

      // Đặt các thuộc tính
      this.sounds[name].preload = 'auto';
      this.sounds[name].volume = 0.5; // Mặc định âm lượng 50%
    });
  }

  // Phát âm thanh theo tên
  play(soundName: string): void {
    if (this.isMuted || !this.sounds[soundName]) return;

    try {
      // Nếu đang phát, reset về đầu
      const sound = this.sounds[soundName];
      sound.currentTime = 0;
      sound.play().catch((err) => console.error('Error playing sound:', err));
    } catch (error) {
      console.error('Error playing sound:', error);
    }
  }

  // Bật/tắt âm thanh
  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    localStorage.setItem('chessSoundMuted', this.isMuted.toString());
    return this.isMuted;
  }

  // Kiểm tra trạng thái âm thanh
  isSoundMuted(): boolean {
    return this.isMuted;
  }

  // Đặt âm lượng cho tất cả âm thanh
  setVolume(volume: number): void {
    // Đảm bảo volume trong khoảng 0-1
    const safeVolume = Math.max(0, Math.min(1, volume));

    Object.values(this.sounds).forEach((sound) => {
      sound.volume = safeVolume;
    });
  }
}

// Tạo instance và export
const soundService = new SoundService();
export default soundService;
