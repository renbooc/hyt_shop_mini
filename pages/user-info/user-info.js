const app = getApp();
Page({
  data: {
    avatar: app.data.default_user_head_src,
    nickname: "用户名",
    customer_service_tel: null,
    common_user_center_notice: null,
    message_total: 0,
	user: false,
  },

  onShow() {
    wx.setNavigationBarTitle({title: '个人资料'});
    this.init();
  },

  init(e) {
    var user = app.get_user_info(this, "init"),
      self = this;
	  self.setData({
		  user: user,
	  })
    if (user != false) {
      // 用户未绑定用户则转到登录页面
      if (app.user_is_need_login(user)) {
        wx.showModal({
          title: '温馨提示',
          content: '绑定手机号码',
          confirmText: '确认',
          cancelText: '暂不',
          success: (result) => {
            wx.stopPullDownRefresh();
            if(result.confirm) {
              wx.navigateTo({
                url: "/pages/login/login?event_callback=init"
              });
            }
            self.setData({
              avatar: user.avatar || app.data.default_user_head_src,
              nickname: user.nickname || '用户名',
            });
          },
        });
      } else {
        self.setData({
          avatar: user.avatar || app.data.default_user_head_src,
          nickname: user.nickname || '用户名',
        });
        
        self.get_data();
      }
    }
  },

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
