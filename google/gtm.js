Vue.service("googleTagManager", {
	services: ["page"],
	data: function () {
		return {
			injected: false /* prevents duplicate snippet injection */
		};
	},
	activate: function (done) {
		var self = this;

		/* 1. Register cookies owned by GTM so the CMP can wipe/allow them */
		this.$services.page.cookieProviders["googleTagManager"] = [
			"__googleTagManageruuid.*",
			"googleTagManagerConnectionTime.*",
			"AMCV_.*",
			"_hjSessionUser_.*",
			"_gcl_au",
			"utag_main",
			".*"
		];

		/* 2. React when consent toggles */
		this.$services.page.addCookieHook(function (allowedProviders) {
			var WANT_GTM = allowedProviders.includes("googleTagManager");
			var containerId = self.$services.page.getApplicationProperties().googleTagManagerId;
			if (!WANT_GTM || !containerId || self.injected) return;

			/* Inject GTM script (head) */
			var script = document.createElement("script");
			script.innerHTML =
				"(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':" +
				"new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0]," +
				"j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=" +
				"'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);" +
				"})(window,document,'script','dataLayer','" +
				containerId +
				"');";
			document.head.appendChild(script);

			/* Inject noscript iframe (body) */
			var noscript = document.createElement("noscript");
			noscript.innerHTML =
				'<iframe src="https://www.googletagmanager.com/ns.html?id=' +
				containerId +
				'" height="0" width="0" style="display:none;visibility:hidden"></iframe>';
			document.body.appendChild(noscript);

			self.injected = true;
		});

		done();
	},
	methods: {
		allow: function (storageType, _provider) {
			this.updateConsent(storageType, "granted");
		},
		deny: function (storageType, _provider) {
			this.updateConsent(storageType, "denied");
		},
		updateConsent: function (storageType, value) {
			if (typeof window.gtag === "function") {
				window.gtag("consent", "update", { [storageType]: value });
			} else {
				window.dataLayer = window.dataLayer || [];
				window.dataLayer.push({
					event: "consent-update",
					"consent-storage": storageType,
					"consent-value": value
				});
			}
		}
	},
});