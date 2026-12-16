# First login

[简体中文](unbox.md) · [English](unbox.en.md) · [Interactive guide](https://zhangshixing0.github.io/vps-field-guide/en/unbox.html)

<a id="entry"></a>
## 1 · Open the provider console

Sign in to the site where you bought the VPS. Open the server details and find Console or VNC. This is a remote screen. At `login:`, enter the server username. Type the password even if no characters appear, then press Enter.

| Find | Check |
|---|---|
| OS and address | Verify order and shared port mapping |
| User, SSH port and OS password | Keep separate from billing login |
| VNC or serial console | Sign out and back in to prove recovery |

In the Ubuntu console type each line separately. Expect your username and host fingerprint. Password input can be invisible.

```sh
whoami
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

## 2 · Your PowerShell or terminal

Replace user, host and port. Use this window for long commands if the web console cannot paste.

```sh
ssh -p 22 USER@HOST
```

Compare fingerprints for the same algorithm before accepting. Verify unexpected or missing keys with the provider. Run whoami again. Keep this window open and [test key login](beginner-walkthrough.en.md#access) in another. On failure preserve existing access and restore through the console.

<a id="inspect"></a>
## What should stay untouched?

Unsure what is already running? In AI setup choose New VPS → Read-only inspection. Record **before, proposal, actual change, retest and recovery** for each item. Stop after proposals for inspection-only requests. Keep credentials, keys and complete profiles local.

| Situation | First check |
| --- | --- |
| Retiring password access | Retest console login, keep the first SSH session, back up and verify recovery. After syntax validation, test key login and required privileges over an independent connection. Preserve the old path on failure. Changing ports is optional. |
| Ubuntu 24.04 still uses the old port | Compare listeners, effective configuration, `ssh.socket` and both host and provider firewalls. Verify the new path before retiring the old one. [Ubuntu notes](https://discourse.ubuntu.com/t/sshd-now-uses-socket-based-activation-ubuntu-22-10-and-later/30189) |
| Low memory or disk | Check available memory, OOM events, swap, free disk and log growth. Keep defaults without evidence. BBR, ZRAM and swap are optional. |
| Docker already runs | Check published ports, bindings and cloud rules. UFW alone can miss published services. Preserve containers and volumes. [Docker guidance](https://docs.docker.com/engine/network/packet-filtering-firewalls/#docker-and-ufw) |

<a id="tunnel"></a>
## 3 · Phone

After [setup](plan.en.md), transfer the profile privately. In FlClash add a local file under profiles, select it, start and accept the OS VPN prompt. Labels vary. Select the primary, open a real page and repeat on cellular with Wi-Fi off. Record profile, time and result. Restore the old profile on failure and choose “I’m stuck”. Verify a real handshake for tunnels. TCP cannot prove UDP.
