# Choose a setup for your VPS

## Can I use the server password in a VPN app?

The provider gave you a way to [sign in to the VPS](unbox.en.md). Set up a service on that server and generate a connection profile for the device. If you have a profile, [import it on your device](first-vps.en.md).

## Which setup fits?

**Browse through the VPS while leaving games on your home connection.** Start with a proxy for one app. For FlClash, follow the [fresh server example](beginner-walkthrough.en.md#build) to prepare both configurations. Import the `.yaml` file. In Connections, check which node handled the page you just opened. Try an app you intended to leave alone too.

**Send your phone’s internet traffic through a VPN.** Try [WireGuard](first-vps.en.md). Check that UDP is allowed and create a separate `.conf` for each device. After connecting, check the latest handshake, then verify the browser’s IPv4 and IPv6 paths separately. A handshake alone leaves browsing untested.

**Read files at home while away.** You need a device at home that can stay on and reach the files. Join that device and your phone to the same private network. Switch off Wi-Fi on the phone and open a file available only at home over mobile data. Your public IP can stay the same. Renting a VPS alone gives you no path into the house.

## Decide whether you need a backup

Another protocol can help with some connection failures. Both entries on the same VPS go down when it loses power. [Test browsing and reconnecting](acceptance.en.md) on your everyday network before choosing an [independent backup](failover-test.en.md).
