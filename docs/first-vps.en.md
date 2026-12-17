# Connect your first device

[简体中文](first-vps.md) · **[English](first-vps.en.md)**

## Already have a profile?

- **A WireGuard `.conf` file or QR code**. Install the app from [WireGuard](https://www.wireguard.com/install/). On a computer, import a tunnel from file. On a phone you can scan its own code. Check the profile name and activate it.
- **A FlClash-compatible `.yaml` file**. Add the local file in Profiles, select it, pick one node manually and start. On mobile, confirm the VPN permission request comes from the app you opened.
- **Just an IP, username and password**. Those sign you in to the server. Keep the password out of your proxy app. Continue below to set up a service.

Keep profiles and QR codes private. They can contain passwords or private keys. Open a familiar page and [check which address it sees](acceptance.en.md). If it loads through the expected connection, skip installation.

### Why is the old node still active after import?

For example, you downloaded “Phone v2” but Connections still shows yesterday’s node. Check which profile is **selected**, activate the new one and load a fresh page. If it updates automatically, check that the address stays correct after a refresh. Keep the working copy until the new one passes.

## Need a profile? Pick one setup

First [check recovery access](unbox.en.md#inspect). If the server already runs services, check for port conflicts and back up the configuration. Avoid fresh-server installers on a working host.

**Using FlClash?** Go to the [TCP setup guide](beginner-walkthrough.en.md#build). Expand “Setup example and client settings” in step three and follow the server instructions before the client instructions. Skip the WireGuard installation below.

**Using WireGuard?** Check that UDP is available. A full tunnel and access to home devices need different routes. Private access also needs a reachable peer at home. If unsure, [choose a setup](plan.en.md).

<details>
<summary>Install WireGuard on a fresh Ubuntu VPS</summary>

You need administrative access, a usable incoming UDP port, a recovery console and curl. The pinned third-party installer changes network rules and system services as root. Review it and back up existing services before running it. We checked the download and installer options. The RackNerd and QQG proxy cases did not exercise this installer. [Pinned source](https://github.com/angristan/wireguard-install/tree/76c22c1f7cbd8fef329434c1ad33697bc6336bdb) · [WireGuard quick start](https://www.wireguard.com/quickstart/)

From an empty directory as a regular server user, download the script and verify its digest. Stop on any error.

```bash
curl -fLO https://raw.githubusercontent.com/angristan/wireguard-install/76c22c1f7cbd8fef329434c1ad33697bc6336bdb/wireguard-install.sh
printf '%s  %s\n' e47b7754f954e147cc8db98d3c734488d285790409dcb55b06b0e5ad8f9098e9 wireguard-install.sh | sha256sum -c -
```

After seeing `OK` and reviewing the script, run the interactive installer.

```bash
sudo bash ./wireguard-install.sh install -i
```

Record the public endpoint, UDP port and client file location. Allow the same UDP port through the provider and host firewalls while retaining management access. Use a separate peer profile per device. Retrieve it over verified SSH, import it into the WireGuard client and activate it. Both the profile and QR code contain private key material.

Generate traffic to a destination covered by your routes. Run `sudo wg show` on the server and check for a recent handshake and increasing counters on the correct peer. Test your private service for split routes. For a full tunnel verify both public reflectors, checking IPv4 and IPv6 separately. If there is no handshake, compare endpoint, port, peer public keys and both firewalls. [Test procedure](beginner-walkthrough.en.md#verify)

</details>

## Add a phone while the computer stays connected

Keep the working device connected. These commands apply only to the pinned WireGuard installer above. If you used another tool, add a client there and skip reinstallation.

1. **On the server**, return to the folder with the reviewed script. Run `sudo bash ./wireguard-install.sh client list` and identify the existing computer. Keep the list private.
2. **Issue a separate phone profile.** If the name is unused, run `sudo bash ./wireguard-install.sh client add phone01`. Note the output path. Both the QR code and the file contain a private key. Keep them on a private screen. Use one profile per device.
3. **On the new device**, find your client on the [official WireGuard downloads page](https://www.wireguard.com/install/). If no QR code appears, retrieve the file over a verified SSH connection. If access is denied, check ownership. Avoid broadening permissions or posting a download link.

### Import on your device

- **Windows**　Use SFTP after verifying the host key. Download this device’s `.conf` to a private folder outside cloud sync. In WireGuard import a tunnel from the file, check its name and activate it.
- **Android**　Add a tunnel and scan the new phone code on your private computer screen. Alternatively transfer the file over your own USB connection and import it from storage. Check that WireGuard requested the VPN permission.
- **iPhone or iPad**　Add a tunnel and scan the dedicated device code or import its profile from local Files. Check the app before allowing a VPN configuration.
- **macOS**　Use verified SFTP to save the dedicated file in a private local folder. Import it from the WireGuard menu, approve the system prompt and activate it.

### Can both devices connect at once?

On the phone load a familiar page on Wi-Fi, then repeat on mobile data with Wi-Fi off. Refresh the page on the computer. Check recent handshakes and increasing counters for each peer on the server, then verify the intended exit or private resource. Record each result separately. Leave the computer unchanged if the phone fails.

**Retire a lost or unused phone.** Disable its tunnel if available. Verify recovery access and the exact peer name before revoking access. Only if you intend to revoke this phone, run `sudo bash ./wireguard-install.sh client revoke phone01` in the same server directory. Check the list and retest the computer. Reconnecting the phone will require a new profile. Never send QR codes, private profiles or raw logs to chat.

<details>
<summary>Advanced · Adding a backup proxy</summary>

The original pair used VLESS with REALITY and Trojan with TLS. Match each configuration to its own core. Generate unique credentials, verify server identity, document certificate rotation and check for port conflicts with existing websites or certificate issuance. QQG used TCP 80 for TLS after an A/B test on that path. [REALITY example](https://github.com/XTLS/Xray-examples/tree/main/VLESS-TCP-XTLS-Vision-REALITY) · [Trojan example](https://github.com/XTLS/Xray-examples/tree/main/Trojan-TCP-TLS%20(minimal)) · [sing-box configuration](https://sing-box.sagernet.org/configuration/)

Hysteria 2 normally uses QUIC over UDP. A successful TCP probe on the same port number tests TCP alone. Check the client and server versions and distinguish a timeout from certificate or authentication errors. [Hysteria troubleshooting](https://v2.hysteria.network/docs/advanced/Troubleshooting/)

</details>
