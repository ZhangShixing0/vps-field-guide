# VPS troubleshooting guide

[简体中文](README.md) · **English**

Start with the symptom the user observed. Mark missing evidence as untested. Offer one action at a time with location, expected result and stop condition. Preserve working access. Confirm authorization and recovery before changes. Never request passwords, private keys or full profiles.

Select a branch only for a confirmed observation. If none matches, ask what happened. Community reports have not been reproduced by this project.

- [All connections time out](#all-timeout)
- [One connection times out](#one-timeout)
- [Connected but no internet](#connected-no-internet)
- [Global mode shows a local IP](#unexpected-ip)
- [Only one device works](#phone-desktop)
- [Slow only in the evening](#evening-slow)
- [SSH sign-in stopped working](#ssh-login)
- [Still offline after an IP change](#after-ip-change)

<a id="all-timeout"></a>

## Why do all my connections time out?

**First comparison**　Keep the device and network unchanged. Select a familiar connection. Open two familiar sites afresh and compare that with the app’s latency test.

- **Sites load but the test times out**　Check whether the test URL itself loads. The test destination may be unavailable. Keep the working settings.
- **Neither site loads**　On the same phone, switch to mobile data and open the same pages. If both networks fail, identify the last time it worked.
- **Only one site fails**　Try the failing site in a second browser to check whether the problem is limited to that site or browser.

### Why can every test fail while pages load?

Suppose three tests turn red together, but two familiar websites still load. Open Connections in the app, refresh one site and find its domain. If the new request used the selected node, keep the profile and check whether all three tests rely on the same unavailable URL.

If the entry says DIRECT, the page bypassed the proxy. Try a site your rules normally send through it.

**Limits**　A timeout in a test does not establish an outage or a blocked IP.

**Retest**　Reopen both sites on the original network. Record the page and latency results separately.

[Read the chapter](../docs/faq.en.md) · [Build a prompt from your result](https://zhangshixing0.github.io/vps-field-guide/en/all-timeout.html)

<a id="one-timeout"></a>

## Can I still use a node that says “Timeout”?

**First comparison**　In your app (for example, FlClash), select the node marked “Timeout” and make sure the proxy is on. In a new browser tab, open a site you usually access through the VPN. If the page won’t load, try another node on the same device and network.

- **The original node works**　Open another familiar site with the same node. If both sites load, keep your settings. The app’s test URL may be temporarily unavailable.
- **The other connection works**　Keep the working node. When convenient, select the original node on one phone. Open the same page over Wi-Fi and mobile data to see whether only one network fails.
- **Both connections fail**　Try another site to rule out a test-page problem, then check whether both entries share a host.
- **It fails and I only have one node**　You don’t need another VPS. On one phone, load the page using Wi-Fi. Turn off Wi-Fi and try again on mobile data. Keep the same node selected.

### If switching helps, is the server at fault?

For example, profile A works on home Wi-Fi and B times out. Keep A. On the same phone, switch to mobile data and retry B with the same page. If it works, focus on the difference between those two networks.

If B fails on both networks, check its active address, port and protocol. TCP and UDP can share a port number and still behave differently.

**Limits**　A timeout means the app couldn’t finish this test in time. It alone can’t tell you whether the server is down, the IP address is blocked or the provider restricts a connection type.

**Retest**　Return to the original network and node. Reopen two familiar sites. Record whether they load separately from whether the app’s test times out.

[Read the chapter](../docs/hysteria-timeout.en.md) · [Build a prompt from your result](https://zhangshixing0.github.io/vps-field-guide/en/one-timeout.html)

<a id="connected-no-internet"></a>

## Why can’t I load pages when my VPN is connected?

**First comparison**　Keep the connection active. Open two sites that usually work in fresh tabs in the same browser. Check actual pages alongside the connection indicator.

- **Only one site fails**　Open the same page in a different browser. If that works, review the original browser’s settings and extensions.
- **Neither site opens**　On the same network, try the same pages on another device. Note whether the error concerns name resolution, timeout or certificates.
- **Both work in new tabs**　Keep your settings. If it happens again, note whether you just switched networks or unlocked the phone.

### Which browser message matters?

If both sites say “Server IP address could not be found”, check whether the client can resolve their names. For one failing domain, check the spelling and try that site’s home page. Save the exact error before changing DNS settings.

With HTTP 403 a site or intermediary returned a refusal. Check the URL and sign-in state. Stop at a certificate warning and keep verification enabled.

**Limits**　The connection indicator cannot confirm the path of every browser request.

**Retest**　Repeat in the original browser. If only one site recovers, leave the second issue open.

[Read the chapter](../docs/acceptance.en.md) · [Build a prompt from your result](https://zhangshixing0.github.io/vps-field-guide/en/connected-no-internet.html)

<a id="unexpected-ip"></a>

## Why does global mode still show my local IP?

**First comparison**　Identify which field shows local information. Web requests, DNS and WebRTC measure different things. Keep full addresses and screenshots private.

- **A web page shows my local exit**　Find that domain in the client connection log. Check the actual rule and final connection used for this request.
- **Only DNS looks local**　Record the web exit and resolver separately. Review browser and system DNS settings and keep the original values.
- **WebRTC shows local information**　Distinguish a private network address from a public one. Retest in the same browser without sharing the address.

### The page sees the VPS but DNS looks local

Suppose only the browser uses a proxy. A page can see your VPS while the DNS test names a local provider. The first result describes the web request. The second shows who looked up the domain.

If name lookups should follow a specific path too, run a fresh DNS test and compare it with the browser’s secure DNS and client settings. Record which results matched without sharing the screenshot.

**Limits**　One location label cannot establish the path of all requests or prove residential IP status.

**Retest**　Retest web, DNS and WebRTC in a fresh session. Mark each as expected, unexpected or untested.

[Read the chapter](../docs/global-ip-leak.en.md) · [Build a prompt from your result](https://zhangshixing0.github.io/vps-field-guide/en/unexpected-ip.html)

<a id="phone-desktop"></a>

## Why does the VPN work on just one device?

**First comparison**　Use the same Wi-Fi, connection and website on your phone and computer. Change just the device.

- **Only the phone works**　Compare the active profile, app and proxy settings on the computer. Preserve any working connection.
- **Only the computer works**　Check the phone uses the same service, with its own profile for WireGuard. Compare Wi-Fi and mobile data on that phone.
- **Both give the same result**　Keep the phone fixed and try mobile data. See whether the difference follows the network.

### What differs between the two devices?

For example, the phone works on the same Wi-Fi where the computer fails. Compare the active profile names and update times. The computer may still be using the old file even after a new download.

With WireGuard, check that each device has its own profile. Sharing a key can make one device lose connectivity when the other starts sending. Keep the phone’s private key off the computer.

**Limits**　Changing the device and network together leaves the cause unclear.

**Retest**　Return the phone to its original network and retest. Keep separate results for each device.

[Read the chapter](../docs/cases.en.md#racknerd) · [Build a prompt from your result](https://zhangshixing0.github.io/vps-field-guide/en/phone-desktop.html)

<a id="evening-slow"></a>

## How can I check evening slowdowns on a VPS?

**First comparison**　Compare daytime and evening observations from the same device, network and website. Choose “Not checked yet” if these conditions differ.

- **Slower in the evening but pages load**　Compare a second site. Record whether the delay occurs before loading or during a transfer, alongside average latency.
- **Some evening attempts fail**　Record successes, failures and unknowns for the same window. Confirm the target was serving requests at that time.
- **Also slow by day or little difference**　Note local network conditions and how other sites perform before testing more time windows.

### How do I read a ten-minute evening slowdown?

For example, all 30 afternoon attempts worked. Three of 30 evening TCP connections failed, leaving 27 timings. Count the failures separately from the time successful connections took.

Compare the times with your router checks. If the router also struggled, try again nearby or over Ethernet. If local checks stayed steady, repeat on the same VPS the next evening to see whether the slowdown returns.

**Limits**　TCP connection failures do not measure packet loss directly. One evening cannot establish long-term performance.

**Retest**　On your own computer, schedule off-peak, afternoon and evening checks in local time. Make sure it stays awake.

[Read the chapter](../docs/measure.en.md) · [Build a prompt from your result](https://zhangshixing0.github.io/vps-field-guide/en/evening-slow.html)

<a id="ssh-login"></a>

## What should I check when SSH sign-in fails?

**First comparison**　Keep any working session open. Identify the type of message on the last line. Keep passwords, keys, addresses and full logs private.

- **The connection times out**　Check the power state, address, login port and web console in the provider panel.
- **I see Permission denied**　Verify the account name in the provider panel. Check that the local identity is the one previously used successfully.
- **The host identity changed**　Stop and verify the server identity and fingerprint via the independent provider console before trusting a changed identity.

### Which password is the terminal asking for?

“Enter passphrase for key” unlocks the selected key on your computer. “user@host’s password” asks for the remote account password. Keep your billing account password out of both prompts.

For a key-only test, pause at the second prompt. Use your working session to check the account, public key and authentication settings. Verify any changed host fingerprint through a trusted provider console before continuing.

**Limits**　Preserve the original session, system and login settings until recovery access has been verified.

**Retest**　Once identity is verified, confirm sign-in and required privileges in a second session before closing the original.

[Read the chapter](../docs/field.en.md) · [Build a prompt from your result](https://zhangshixing0.github.io/vps-field-guide/en/ssh-login.html)

<a id="after-ip-change"></a>

## Why am I still offline after a VPS IP change?

**First comparison**　Compare the provider panel, active client profile and a fresh connection log. Note old versus new without sharing actual addresses.

- **New requests still use the old address**　Check that the updated profile is actually selected, then review refresh time and cached connections.
- **New address in use but still failing**　Preserve the old profile. Compare assigned port, entry rules and certificate messages. Note the failing stage.
- **Devices use different addresses**　On one network compare selected profiles and refresh times, starting with the device using the old profile.

### Why does the client still use the old address?

Suppose the computer works again but the phone still contacts the old address. Check the server in the phone’s active profile against a fresh connection. If refreshing the subscription restores the old address, check its source.

For a hostname, check where it currently resolves. Preserve the name used for certificate checks. The website may still see the same upstream exit after an entry change.

**Limits**　A working alternative neither verifies the original entry nor establishes why it failed.

**Retest**　Make a new request on each device. Check the updated entry, page access and expected exit separately.

[Read the chapter](../docs/cases.en.md#racknerd) · [Build a prompt from your result](https://zhangshixing0.github.io/vps-field-guide/en/after-ip-change.html)

## Case notes and sources

**Comparison** · [QQG · One VPS, only Hysteria 2 timed out](../docs/cases.en.md#udp)　Tests failed on both devices. The server saw no matching traffic during the observation window. The point of loss remains unknown.

**Comparison** · [RackNerd · The phone worked but the computer failed](../docs/cases.en.md#racknerd)　The device and network changed together. Repeat with both devices on one Wi-Fi network.

**Retested** · [FlClash · Why did one page show two regions?](../docs/cases.en.md#browser)　One request went direct. We verified the web exit in two browsers after changes and recorded the other checks separately.

**Comparison** · [IP · Does a matching IP prove residential access?](../docs/cases.en.md#isp)　Two sites saw the expected address. Databases disagreed on classification. The access type still needs evidence.

**Community · unverified** · [FlClash #1130 · The timeout indicator persisted after returning to Wi-Fi](https://github.com/chen08209/FlClash/issues/1130)　An Android user reported a stale indicator after connectivity returned. Check a fresh web request.

**Community · unverified** · [wg-easy #2266 · No internet after switching on WireGuard](https://github.com/wg-easy/wg-easy/discussions/2266)　The user reported trouble after activation. Record the device and site scope without posting a profile.

**Community · unverified** · [Hysteria #1510 · Android disconnects while idle or locked](https://github.com/HyNetworks/hysteria/issues/1510)　The report involves several Android clients. Compare before and after locking with the same network and connection.

<!-- Generated from knowledge/routes.mjs and knowledge/records.mjs with node site/knowledge.mjs --write -->
