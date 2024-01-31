const app = getApp();
Page({
	data: {
		price_symbol: app.data.price_symbol,
		data_list_loding_status: 0,
		nav_active_index: 0,
		data_list: [],
		category_show_level: 3,
		data_content: null,
		params: null,
		post_data: {},
		goods_list: null,
		init_category_id: '909',
		loading: true, // 开启骨架屏
		user: null,
		popup_status: false,

		goods_spec_base_price: 0,
		goods_spec_base_original_price: 0,
		goods_spec_base_inventory: 0,
		goods_spec_base_images: '',
		goods_spec_base_inventory_unit: '',
		goods_spec_base_expire_time: '',
		temp_buy_number: 1,
		buy_min_number: 1,
		buy_max_number: 1,
		goods_spec_base_goodsid: '',
		goods_spec_base_spec: '',
		medium_package: 1,
		goods_promotion: '',

		goods_specifications_choose: [],
		buy_event_type: 'buy',

		// 购物车快捷导航
		quick_nav_cart_count: 0,

	},

	onShow() {
		wx.setNavigationBarTitle({
			title: app.data.common_pages_title.goods_category
		});
		this.init();
		// 显示分享菜单
		app.show_share_menu();
	},

	// 获取数据
	init() {
		// 加载loding
		this.setData({
			data_list_loding_status: 1,
		});

		// 加载loding
		wx.request({
			url: app.get_request_url("category", "goods"),
			method: "POST",
			data: {},
			dataType: "json",
			header: {
				'content-type': 'application/x-www-form-urlencoded'
			},
			success: res => {
				wx.stopPullDownRefresh();
				if (res.data.code == 0) {
					var category = res.data.data.category;

					var data_content = [];
					var index = this.data.nav_active_index || 0;
					if (category.length > 0) {
						category[index]['active'] = 'nav-active';
						data_content = category[index];
					}
					this.setData({
						data_list: category,
						category_show_level: res.data.data.category_show_level || 3,
						data_content: data_content,
						data_list_loding_status: category.length == 0 ? 0 : 3,
						data_bottom_line_status: true,
						loading: false,
          });
          
          console.log('init===>',this.data.post_data)
          //默认显示909分类商品
          if (this.data.post_data) {
            this.getCategoryGoodsList({category_id: this.data.init_category_id})
          } else {
            this.getCategoryGoodsList({category_id: this.data.post_data})
          }
				} else {
					this.setData({
						data_list_loding_status: 0,
						data_bottom_line_status: true,
						loading: false,
					});

					app.showToast(res.data.msg);
				}
			},
			fail: () => {
				wx.stopPullDownRefresh();
				this.setData({
					data_list_loding_status: 2,
					data_bottom_line_status: true,
					loading: false,
				});
				app.showToast("服务器请求出错");
			}
    });

	},

	// 下拉刷新
	onPullDownRefresh() {
		this.init();
	},

	// 导航事件 2022-04-27
	nav_event(e) {
		var index = e.currentTarget.dataset.index;
		var temp_data = this.data.data_list;
		var category_id = e.currentTarget.dataset.value; //分类id

		for (var i in temp_data) {
			temp_data[i]['active'] = (index == i) ? 'nav-active' : '';

		}
		this.setData({
			data_list: temp_data,
			nav_active_index: index
		});
		// 参数
		// var params = this.data.params;
		var post_data = this.data.post_data;
		// post_data['page'] = this.data.data_page;
		post_data['category_id'] = category_id;
		this.getCategoryGoodsList(post_data);
		this.data.post_data['category_id'] = category_id;
	},

	//根据分类id获取商品数据  2022-04-27
	getCategoryGoodsList(post_data) {
		wx.showLoading({
			title: '加载中...'
    });
		wx.request({
			url: app.get_request_url("index", "search"),
			method: "POST",
			data: post_data,
			dataType: "json",
			header: {
				'content-type': 'application/x-www-form-urlencoded'
			},
			success: res => {
        // console.log('cate===>', res)
				wx.hideLoading();
				wx.stopPullDownRefresh();
				if (res.data.code == 0) {
					if (res.data.data.data.length > 0) {
						var goods_list = []
            goods_list = res.data.data;
					}
				}
				this.setData({
					goods_list: goods_list,
					data_list_loding_status: 1,
					user: res.data.user,	
					
				});
				
				// console.log(this.data.goods_list)
			}
		})
	},

	// 事件
	category_event(e) {
		wx.navigateTo({
			url: '/pages/goods-detail/goods-detail?goods_id=' + e.currentTarget.dataset.value
		});
	},

	// 自定义分享
	onShareAppMessage() {
		var user = app.get_user_cache_info() || null;
		var user_id = (user != null && (user.id || null) != null) ? user.id : 0;
		return {
			title: app.data.application_title,
			desc: app.data.application_describe,
			path: '/pages/goods-category/goods-category?referrer=' + user_id
		};
	},

	//加入购物车
	cart_submit_event(e) {
		var goods_id = e.currentTarget.dataset.value;

		if(goods_id == '213') {
			app.stop_sale_goods(goods_id);
			return
		}
		
		this.setData({
			popup_status: true,
			buy_event_type: 'cart',
		});
		
		//请求商品
		wx.request({
			url: app.get_request_url("detail", "goods"),
			method: "POST",
			data: {
				goods_id: goods_id
			},
			dataType: "json",
			header: {
				'content-type': 'application/x-www-form-urlencoded'
			},
			success: res => {
				if (res.data.code == 0) {
					// console.log(res)
					this.setData({
						goods_spec_base_goodsid: res.data.data.goods.id,
						goods_spec_base_spec: res.data.data.goods.product_spec,
						goods_spec_base_price: res.data.data.goods.price,
						goods_spec_base_original_price: res.data.data.goods.pop_price,
						goods_spec_base_inventory: res.data.data.goods.inventory,
						goods_spec_base_images: res.data.data.goods.images,
						goods_spec_base_inventory_unit: res.data.data.goods.inventory_unit,
						goods_spec_base_expire_time: res.data.data.goods.expire_time,
						temp_buy_number: res.data.data.goods.medium_package || 1,
						medium_package: res.data.data.goods.medium_package || 1,
						buy_min_number: res.data.data.goods.buy_min_number || 1,
						buy_max_number: res.data.data.goods.buy_max_number || 1,
						user: res.data.data.user,
						goods_promotion: res.data.data.goods.promotion || ''
					});
				}
			}

		})

	},

	// 加入购物车弹层关闭
	popup_close_event(e) {
		this.setData({
			popup_status: false
		});
	},

	// 确认
	goods_buy_confirm_event(e) {
		var user = app.get_user_info(this, 'goods_buy_confirm_event');
		if (user != false) {
			// 用户未绑定用户则转到登录页面
			if (app.user_is_need_login(user)) {
				wx.navigateTo({
					url: "/pages/login/login?event_callback=goods_buy_confirm_event"
				});
				return false;
			} else {
				// 属性
				console.log(this.data)
				var temp_data = this.data.goods_specifications_choose;
				var sku_count = temp_data.length;
				var active_count = 0;
				var spec = [];
				if (sku_count > 0) {
					for (var i in temp_data) {
						for (var k in temp_data[i]['value']) {
							if ((temp_data[i]['value'][k]['is_active'] || null) != null) {
								active_count++;
								spec.push({
									"type": temp_data[i]['name'],
									"value": temp_data[i]['value'][k]['name']
								});
							}
						}
					}
				
				}
				console.log(this.data.buy_event_type);
				// // 操作类型
				switch (this.data.buy_event_type) {
					case 'buy':
				
						break;

					case 'cart':
						var spec = []
						this.goods_cart_event(spec);
						break;

					default:
						app.showToast("操作事件类型有误");
				}
			}
		}
	},

	// 加入购物车事件
	goods_cart_event(spec) {
		var user = app.get_user_info(this, 'goods_buy_confirm_event');
		if (user != false) {
			// 用户未绑定用户则转到登录页面
			if (app.user_is_need_login(user)) {
				wx.navigateTo({
					url: "/pages/login/login?event_callback=goods_buy_confirm_event"
				});
				return false;
			} else {
				wx.showLoading({
					title: '处理中...'
				});
				wx.request({
					url: app.get_request_url('save', 'cart'),
					method: 'POST',
					data: {
						"goods_id": this.data.goods_spec_base_goodsid,
						"stock": this.data.temp_buy_number,
						"spec": JSON.stringify(spec)
					},
					dataType: 'json',
					success: (res) => {
						console.log(res)
						wx.hideLoading();
						if (res.data.code == 0) {
							this.setData({
								quick_nav_cart_count: res.data.data
							});
							this.popup_close_event();
							app.showToast(res.data.msg, "success");
							app.set_tab_bar_badge(3, 1, this.data.quick_nav_cart_count);
						} else {
							if (app.is_login_check(res.data, this, 'goods_buy_confirm_event')) {
								app.showToast(res.data.msg);
							}
						}
					},
					fail: () => {
						wx.hideLoading();
						app.showToast('服务器请求出错');
					}
				});
			}
		}
	},

	// 数量输入事件
	goods_buy_number_blur(e) {
		var buy_number = parseInt(e.detail.value) || 1;
		this.setData({
			temp_buy_number: buy_number
		});
		this.goods_buy_number_func(buy_number);
	},

	// 数量操作事件
	goods_buy_number_event(e) {
		var type = parseInt(e.currentTarget.dataset.type) || 0;
		var temp_buy_number = parseInt(this.data.temp_buy_number);
		if (type == 0) {
			var buy_number = temp_buy_number - parseInt(this.data.medium_package);
		} else {
			var buy_number = temp_buy_number + parseInt(this.data.medium_package);
		}
		this.goods_buy_number_func(buy_number);
	},

	// 数量处理方法
	goods_buy_number_func(buy_number) {
		var buy_min_number = parseInt(this.data.buy_min_number) || 1;
		var buy_max_number = parseInt(this.data.buy_max_number) || 0;
		var inventory = parseInt(this.data.goods_spec_base_inventory);
		var inventory_unit = this.data.goods_spec_base_inventory_unit;
		if (buy_number < buy_min_number) {
			buy_number = buy_min_number;
			if (buy_min_number > 1) {
				app.showToast('起购' + buy_min_number + inventory_unit);
			}
		}
		if (buy_max_number > 0 && buy_number > buy_max_number) {
			buy_number = buy_max_number;
			app.showToast('限购' + buy_max_number + inventory_unit);
		}
		if (buy_number > inventory) {
			buy_number = inventory;
			app.showToast('库存数量' + inventory + inventory_unit);
		}
		if (buy_number < parseInt(this.data.medium_package)) {
			buy_number = parseInt(this.data.medium_package)
		}
		this.setData({
			temp_buy_number: buy_number
		});
	},

});
