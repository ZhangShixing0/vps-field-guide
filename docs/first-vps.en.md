# First login and WireGuard setup

[简体中文](first-vps.md) · **[English](first-vps.en.md)** · [Full walkthrough](beginner-walkthrough.en.md)

## Protect access first

Check the provider console, SSH user, port and host key. Log out and back in through the console. Keep one SSH session open while you test a separate key-only login. Back up the key and recovery materials and try decrypting them before tightening access. Check the effective OpenSSH settings, install Ubuntu security updates and plan any restart while the console is available. [Detailed login steps](beginner-walkthrough.en.md#access)

## Pick your first connection

Use the [TCP walkthrough](beginner-walkthrough.en.md#build) for a FlClash node and optional automatic fallback. For a network tunnel, choose which subnets or default routes belong in WireGuard and confirm that UDP can reach the server. Test one client first.

## WireGuard on a fresh Ubuntu VPS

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

## Reproducing the proxy case

The original pair used VLESS with REALITY and Trojan with TLS. Match each configuration to its own core. Generate unique credentials, verify server identity, document certificate rotation and check for port conflicts with existing websites or certificate issuance. QQG used TCP 80 for TLS after an A/B test on that path. [REALITY example](https://github.com/XTLS/Xray-examples/tree/main/VLESS-TCP-XTLS-Vision-REALITY) · [Trojan example](https://github.com/XTLS/Xray-examples/tree/main/Trojan-TCP-TLS%20(minimal)) · [sing-box configuration](https://sing-box.sagernet.org/configuration/)

Hysteria 2 normally uses QUIC over UDP. A successful TCP probe on the same port number tests TCP alone. Check the client and server versions and distinguish a timeout from certificate or authentication errors. [Hysteria troubleshooting](https://v2.hysteria.network/docs/advanced/Troubleshooting/)
