// ==UserScript==
// @name         HDHive 自动签到脚本
// @namespace    https://hdhive.com/
// @version      1.1.0
// @description  每日自动签到（需手动填写token与csrf token）
// @author       You
// @match        https://hdhive.com/*
// @match        *://*/*
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @grant        GM_notification
// @connect      hdhive.com
// ==/UserScript==

;(function () {
	'use strict'

	// === 配置项 ===
	let token = GM_getValue('token', '')
	let csrfToken = GM_getValue('csrfToken', '')

	// 手动设置 Token
	GM_registerMenuCommand('📝 设置 Token', () => {
		const t = prompt('请输入 Bearer Token:', token || '')
		if (t) {
			GM_setValue('token', t.trim())
			token = t.trim()
			alert('✅ Token 已保存')
		}
	})

	// 手动设置 CSRF Token
	GM_registerMenuCommand('🧩 设置 CSRF Token', () => {
		const c = prompt('请输入 x-csrf-token:', csrfToken || '')
		if (c) {
			GM_setValue('csrfToken', c.trim())
			csrfToken = c.trim()
			alert('✅ CSRF Token 已保存')
		}
	})

	// 手动签到
	GM_registerMenuCommand('📅 立即签到', () => {
		checkIn(false)
	})

	// 每日自动签到
	const today = new Date().toDateString()
	const lastCheckDate = GM_getValue('lastCheckDate')

	if (lastCheckDate !== today) {
		// 简单的并发锁：检查最近一次尝试运行的时间（防止多标签页同时触发）
		const lastAttempt = GM_getValue('lastAttemptTime', 0)
		const now = Date.now()

		// 如果1分钟内没有尝试过，则尝试执行
		if (now - lastAttempt > 60 * 1000) {
			// 设置尝试时间
			GM_setValue('lastAttemptTime', now)

			// 随机延迟 1-5 秒，进一步减少并发冲突
			setTimeout(() => {
				// 再次检查是否已签到（可能其他标签页已经完成了）
				if (GM_getValue('lastCheckDate') !== today) {
					console.log('[HDHive] 自动执行签到...')
					checkIn(true)
				}
			}, Math.random() * 4000 + 1000)
		}
	}

	function checkIn(isAuto = false) {
		if (!token || !csrfToken) {
			if (!isAuto) alert('⚠️ 请先设置 Token 和 CSRF Token！')
			return
		}

		GM_xmlhttpRequest({
			method: 'POST',
			url: 'https://hdhive.com/api/customer/user/checkin',
			headers: {
				accept: 'application/json, text/plain, */*',
				authorization: `Bearer ${token}`,
				'x-csrf-token': csrfToken,
				origin: 'https://hdhive.com',
				referer: 'https://hdhive.com/user/dashboard',
			},
			data: '',
			onload: (res) => {
				try {
					const result = JSON.parse(res.responseText)
					console.log('签到结果：', result)

					GM_setValue('lastCheckDate', today)

					const msg = '✅ HDHive 签到成功！'
					if (isAuto) {
						GM_notification({
							title: 'HDHive 自动签到',
							text: msg,
							timeout: 5000,
						})
					} else {
						alert(msg)
					}
				} catch (e) {
					console.error('签到返回非 JSON：', res.responseText)
					const errMsg = '❌ 签到失败，Token 可能已过期'
					if (isAuto) {
						GM_notification({
							title: 'HDHive 签到失败',
							text: errMsg,
						})
					} else {
						alert(errMsg)
					}
				}
			},
			onerror: (err) => {
				console.error('请求错误：', err)
				const errMsg = '❌ 网络错误或未登录'
				if (isAuto) {
					GM_notification({ title: 'HDHive 网络错误', text: errMsg })
				} else {
					alert(errMsg)
				}
			},
		})
	}
})()
