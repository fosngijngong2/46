Page({
  data: {
    words: [],
    progress: 0,
    score: 0,
    showScore: false,
    showFeedback: false,
    suggestionText: '',
    isRecording: false,
    showWave: false
  },

  onLoad() {
    this.recorderManager = wx.getRecorderManager();
    this.innerAudioContext = wx.createInnerAudioContext();

    this.recorderManager.onStop(this.handleRecordStop.bind(this));

    const phrase = 'Relevant information for your travel companion.';
    const words = phrase
      .replace(/[.]/g, '')
      .split(' ')
      .map((word) => ({
        text: word,
        score: null,
        className: 'word-default'
      }));

    this.setData({ words });
  },

  onUnload() {
    if (this.typingTimer) {
      clearInterval(this.typingTimer);
    }
    if (this.innerAudioContext) {
      this.innerAudioContext.destroy();
    }
  },

  onTapListen() {
    this.innerAudioContext.src = '/assets/audio/sample-pronunciation.wav';
    this.innerAudioContext.play();
  },

  onHoldToRecordStart() {
    this.setData({
      isRecording: true,
      showWave: true
    });

    this.recorderManager.start({
      format: 'mp3',
      duration: 60000
    });
  },

  onHoldToRecordEnd() {
    this.setData({
      isRecording: false,
      showWave: false
    });

    this.recorderManager.stop();
  },

  handleRecordStop(res) {
    this.mockAiEvaluation(res.tempFilePath).then((result) => {
      const updatedWords = this.data.words.map((word, index) => {
        const score = result.wordScores[index] ?? 80;
        let className = 'word-default';
        if (score >= 70) className = 'word-correct';
        if (score < 70) className = 'word-wrong';
        return { ...word, score, className };
      });

      const nextProgress = Math.min(100, this.data.progress + 25);

      this.setData({
        words: updatedWords,
        score: result.overallScore,
        showScore: true,
        showFeedback: true,
        progress: nextProgress
      });

      this.startTyping(result.suggestion);
    });
  },

  mockAiEvaluation(tempFilePath) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockScores = [85, 92, 66, 78, 88, 60, 90];
        resolve({
          tempFilePath,
          wordScores: mockScores,
          overallScore: 86,
          suggestion: 'Great rhythm! Your “v” sounds a bit like “w”. Try gently touching your lower lip with your upper teeth.'
        });
      }, 2000);
    });
  },

  startTyping(text) {
    if (this.typingTimer) {
      clearInterval(this.typingTimer);
    }

    this.setData({ suggestionText: '' });
    let index = 0;

    this.typingTimer = setInterval(() => {
      index += 1;
      this.setData({ suggestionText: text.slice(0, index) });
      if (index >= text.length) {
        clearInterval(this.typingTimer);
      }
    }, 40);
  }
});
