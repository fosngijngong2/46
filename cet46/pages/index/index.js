Page({
  data: {
    level: 'cet4'
  },
  onLevelTap(e) {
    const level = e.currentTarget.dataset.level;
    if (level === this.data.level) return;
    this.setData({ level });
    this.loadUnits(level);
  },
  loadUnits(level) {
    console.log('加载题库：', level);
  },
  goToPronunciation() {
    wx.navigateTo({
      url: `/ai-pronunciation/ai-pronunciation?level=${this.data.level}`,
      fail: (err) => {
        console.error('跳转失败，请检查路径', err);
      }
    });
  },
  goToQuiz() {
    wx.navigateTo({
      url: `/pages/quiz/quiz?level=${this.data.level}`,
      fail: (err) => {
        console.error('跳转失败，请检查路径', err);
      }
    });
  }
});
