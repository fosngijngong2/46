Page({
  onModeTap(e) {
    const target = e.currentTarget.dataset.target;
    let url = '';

    if (target === 'flash') {
      url = '/pages/quiz/quiz';
    }
    if (target === 'audio') {
      url = '/ai-pronunciation/ai-pronunciation';
    }
    if (target === 'ai') {
      url = '/pages/quiz/quiz?mode=ai';
    }

    if (!url) return;

    wx.navigateTo({
      url,
      fail: (err) => {
        console.error('跳转失败，请检查路径', err);
      }
    });
  }
});
