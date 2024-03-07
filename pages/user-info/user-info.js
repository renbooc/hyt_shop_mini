const app = getApp();
Page({
	data: {
		avatar: app.data.default_user_head_src,
		nickname: "用户名",
		gender: '0',
    customer_service_tel: null,
    username: null,
    address: null,
    add_time_text: null
	},
	onShow() {
		wx.setNavigationBarTitle({
			title: '企业资料'
		});
		this.init();
	},
	init() {
		var user = app.get_user_info(this, 'init');
		console.log()
		if (user != false) {
			// 用户未绑定用户则转到登录页面
			if (app.user_is_need_login(user)) {
				wx.redirectTo({
					url: "/pages/login/login?event_callback=init"
				});
				return false;
			} else {		
				// 设置数据
				this.setData({
					avatar: user.avatar,
					nickname: user.nickname,
					gender: user.gender,
          customer_service_tel: user.mobile,
          username: user.username,
          address: user.address,
          add_time_text: user.add_time_text,
				});
			}
		}
  },
  
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail 
    this.setData({
      avatar: avatarUrl
    })
  },
	
	//切换账号
	change_user_event() {
		wx.redirectTo({
			url: "/pages/login/login?event_callback=init"
		});
	}

});