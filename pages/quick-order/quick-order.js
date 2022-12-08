const app = getApp();
Page({
	data: {
		price_symbol: app.data.price_symbol,
		data_list: [],
		data_page_total: 0,
		data_page: 1,
		data_list_loding_status: 1,
		data_bottom_line_status: false,
		params: null,
		load_status: 0,
	
		nav_status_list: [{
				name: "近期已采购",
				value: "0",
			},
			{
				name: "近期未采购",
				value: "1",
			},

		],
		nav_status_index: 0,
		goods_recentBuy_num: '',
		goods_recentNoBuy_num: '',
		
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
		
		goods_specifications_choose: [],
		buy_event_type: 'buy',
		popup_status: false,
		goods_promotion: '',

	},

	onLoad(params) {
		// 是否指定状态
		var nav_status_index = 0;
		if ((params.status || null) != null) {
			for (var i in this.data.nav_status_list) {
				if (this.data.nav_status_list[i]['value'] == params.status) {
					nav_status_index = i;
					break;
				}
			}
		}

		this.setData({
			params: params,
			nav_status_index: nav_status_index,
		});
		this.init();
	},

	onShow() {
		wx.setNavigationBarTitle({
			title: app.data.common_pages_title.quick_order
		});
	},

	init() {
		var user = app.get_user_info(this, 'init');
		if (user != false) {
			// 用户未绑定用户则转到登录页面
			if (app.user_is_need_login(user)) {
				wx.redirectTo({
					url: "/pages/login/login?event_callback=init"
				});
				return false;
			} else {
				// 获取数据		
				this.get_data_list(this.data.nav_status_index);
			}
		} else {
			this.setData({
				data_list_loding_status: 0,
				data_bottom_line_status: false,
			});
		}
	},


	// 获取数据
	get_data_list(is_mandatory) {
		// 分页是否还有数据
		if ((is_mandatory || 0) == 0) {
		  if (this.data.data_bottom_line_status == true) {
		    return false;
		  }
		}	
		// 加载loding
		wx.showLoading({title: "加载中..." });
		this.setData({
		  data_list_loding_status: 1,
		});
		
		var buyStr = this.data.nav_status_index == '0' ? 'recentBuy' : 'recentNoBuy';
		wx.request({
			url: app.get_request_url(buyStr, "user"),
			method: "POST",
			data: {
				page: this.data.data_page,
				is_more: 1,
			},
			dataType: "json",
			success: res => {
				wx.hideLoading();
				wx.stopPullDownRefresh();
				if (res.data.code == 0) {
					if (res.data.data.length > 0) {

						if (this.data.data_page <= 1) {
							var temp_data_list = res.data.data;
						} else {
							var temp_data_list = this.data.data_list;
							var temp_data = res.data.data
							for (var i in temp_data) {
								temp_data_list.push(temp_data[i]);
							}
						}

						this.setData({
							data_list: temp_data_list,
							// data_total: res.data.data.total,
							data_list_loding_status: 3,
							data_page: this.data.data_page + 1,
							load_status: 1,
						
						});

						// console.log(this.data.data_list)

						// 是否还有数据
						if (this.data.data_page > 1 && this.data.data_page > this.data
							.data_page_total) {
							this.setData({
								data_bottom_line_status: true
							});
						} else {
							this.setData({
								data_bottom_line_status: false
							});
						}
					} else {
						this.setData({
							data_list_loding_status: 0,
							load_status: 1,
							data_list: [],
							data_bottom_line_status: false,
						});
					}
				} else {
					this.setData({
						data_list_loding_status: 0,
						load_status: 1,
					});
					if (app.is_login_check(res.data.data, this, 'get_data_list')) {
						// app.showToast(res.data.msg);
						this.setData({
							data_list_loding_status: 0,
							load_status: 1,
							data_list: [],
							data_bottom_line_status: false,
						})
					}
				}
			},
			fail: () => {
				wx.hideLoading();
				wx.stopPullDownRefresh();

				this.setData({
					data_list_loding_status: 2,
					load_status: 1,
				});
				app.showToast("服务器请求出错");
			}
		});
		
	},

	// //下拉刷新
	onPullDownRefresh() {
		this.setData({
			data_page: 1
		});
		this.get_data_list(1);
	},

	// //滚动加载
	scroll_lower(e) {
		this.get_data_list();
	},


	// 导航事件
	nav_event(e) {
		this.setData({
			nav_status_index: e.currentTarget.dataset.index || 0,
			data_page: 1,
			order_select_ids: [],
		});
		
		// console.log(this.data.nav_status_index)
		// 重新拉取数据
	
		this.get_data_list(1);
		
		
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
				// console.log(this.data)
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
					// if(active_count < sku_count)
					// {
					//   app.showToast('请选择属性');
					//   return false;
					// }
				}
				// console.log(this.data.buy_event_type);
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
						// console.log(res)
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
