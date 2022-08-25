const app = getApp();
Page({
	data: {
		avatar: app.data.default_user_head_src,
		nickname: "用户名",
		gender: '0',
		customer_service_tel: null,
	},
	onShow() {
		wx.setNavigationBarTitle({
			title: '个人资料'
		});
		this.init();
	},
	init() {
		var user = app.get_user_info(this, 'init');
		console.log(user)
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
				});
			}
		}
	},
	
	//切换账号
	change_user_event() {
		wx.redirectTo({
			url: "/pages/login/login?event_callback=init"
		});
	}

});


//上传图像
// uploadAvatar(e) {
//         let that = this
//         console.log(e.currentTarget.dataset.name);
//         let name = e.currentTarget.dataset.name
//         wx.chooseImage({ //微信上传接口
//             count: 1,
//             sizeType: 'compressed', //压缩图片
//             sourceType: ['album', 'camera'],//相册，相机
//             success(res)  
//                 console.log(res);
//                 wx.uploadFile({
//                     url: 'https://test.com/api/upload/shopTypeImg', //地址
//                     name: 'file',//指定的文件类型
//                     filePath: res.tempFilePaths[0],//微信回传的照片路劲
//                     header: {//请求头
//                         'Content-Type': 'multipart/form-data',
//                         'Accept': 'application/json',
//                         'accessToken': wx.getStorageSync('logs')[0].accessToken, //用户令牌
//                         'timestamp': Date.parse(new Date()), //时间戳
//                         'sign': util.hexMD5((wx.getStorageSync('logs')[0] && wx.getStorageSync('logs')[0].accessToken || '') + Date.parse(new Date()) + 'HQSMTECH'), //签名
//                     },
//                     query: {//传参
//                         type: 5
//                     },
//                     success(res) {
//                         // console.log(res);
//                         const result = JSON.parse(res.data)
//                         // console.log(result);
//                         if (name == '头像') {
//                             that.setData({
//                                 shopLogo: result.data
//                             })
//                         } else if (name == '背景') {
//                             that.setData({
//                                 backgroundImg: result.data
//                             })
//                         }
//                         console.log('logo', that.data.shopLogo);
//                         console.log('bg', that.data.backgroundImg);
//                     },
//                 })
//             }
//         })
//     },
