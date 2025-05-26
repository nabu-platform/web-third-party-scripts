Vue.service("googleTagManager", {
	services: ["page"],
	activate: function(done) {
		var self = this;
		
		// Define allowed cookies with wildcard patterns
		this.$services.page.cookieProviders["googleTagManager"] = [
			"__googleTagManageruuid.*",
			"googleTagManagerConnectionTime.*",
			"AMCV_.*",
			"_hjSessionUser_.*",
			"_gcl_au",
			"utag_main"
		];

		this.$services.page.addCookieHook(function(cookies) {
			if (cookies.includes("googleTagManager")) {

				var gtmContainerId = self.$services.page.getApplicationProperties().googleTagManagerId;
				if (!gtmContainerId) {
					return;
				}

				// 1. Inject GTM script into <head>
				var script = document.createElement("script");
				script.innerHTML = "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':" +
					"new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0]," +
					"j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=" +
					"'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);" +
				"})(window,document,'script','dataLayer','" + gtmContainerId + "');";
				document.head.appendChild(script);

				// 2. Inject GTM noscript iframe into <body>
				var noscript = document.createElement("noscript");
				noscript.innerHTML = '<iframe src="https://www.googletagmanager.com/ns.html?id=' + gtmContainerId + '"' +
					' height="0" width="0" style="display:none;visibility:hidden"></iframe>';
				document.body.appendChild(noscript);
			}
		});

		done();
	}
});
