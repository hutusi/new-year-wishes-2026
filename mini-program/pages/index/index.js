const WISHES = [
  { zh: "龙马精神", en: "Spirit of the Dragon and Horse", desc: "Wishing you vigorous health and high spirits!" },
  { zh: "马到成功", en: "Success Upon Arrival", desc: "May you achieve instant success in all your endeavors!" },
  { zh: "一马当先", en: "Always at the Forefront", desc: "May you be a leader and pioneer in your field!" },
  { zh: "骏马奔腾", en: "Galloping Steed", desc: "May your career and life advance at a rapid pace!" },
  { zh: "万事如意", en: "Everything Goes Your Way", desc: "May all your dreams and wishes come true!" },
  { zh: "福星高照", en: "Lucky Star Shines Bright", desc: "May good fortune always smile upon you!" },
];

Page({
  data: {
    currentWish: null,
    isOpening: false
  },

  onLoad() {
    // Enable sharing
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  handleOpenEnvelope() {
    this.setData({ isOpening: true });
    
    // Simulate opening animation delay
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * WISHES.length);
      this.setData({
        currentWish: WISHES[randomIndex],
        isOpening: false
      });
    }, 1000);
  },

  handleClose() {
    this.setData({ currentWish: null });
  },

  copyWish() {
    const wish = this.data.currentWish;
    const text = `${wish.zh} - ${wish.en}: ${wish.desc}`;
    wx.setClipboardData({
      data: text,
      success() {
        wx.showToast({
          title: '已复制祝福',
          icon: 'success'
        });
      }
    });
  },

  onShareAppMessage() {
    const wish = this.data.currentWish;
    const title = wish 
      ? `马年大吉！我抽到了：${wish.zh}` 
      : '2026马年贺新春 - 领取您的专属祝福';
    return {
      title: title,
      path: '/pages/index/index',
    };
  }
});
