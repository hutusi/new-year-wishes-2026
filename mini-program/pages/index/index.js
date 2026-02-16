const WISHES = [
  { zh: "龙马精神", en: "Spirit of the Dragon and Horse", desc: "祝您身体健康，精力充沛！" },
  { zh: "马到成功", en: "Success Upon Arrival", desc: "祝您旗开得胜，万事顺遂！" },
  { zh: "一马当先", en: "Always at the Forefront", desc: "祝您敢为人先，勇攀高峰！" },
  { zh: "骏马奔腾", en: "Galloping Steed", desc: "祝您事业生活快步向前！" },
  { zh: "万事如意", en: "Everything Goes Your Way", desc: "祝您心想事成，美梦成真！" },
  { zh: "福星高照", en: "Lucky Star Shines Bright", desc: "祝您好运常在，福气满盈！" },
  { zh: "马到功成", en: "Immediate Success", desc: "祝您马年事业有成，功勋卓越！" },
  { zh: "天马行空", en: "Unconstrained Talent", desc: "祝您灵感迸发，创意无限！" },
  { zh: "跃马扬鞭", en: "Spur the Horse", desc: "祝您在新的一年里奋发图强！" },
  { zh: "快马加鞭", en: "Go with Greater Speed", desc: "祝您进步神速，一日千里！" },
  { zh: "金马贺岁", en: "Golden Horse Greeting", desc: "祝您马年大吉，财源滚滚！" },
  { zh: "马运亨通", en: "Prosperous Horse Luck", desc: "祝您时来运转，马年亨通！" },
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
