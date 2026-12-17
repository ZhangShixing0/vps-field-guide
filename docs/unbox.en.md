# How to sign in to your first VPS

[简体中文](unbox.md) · [English](unbox.en.md)

<a id="entry"></a>
## 1. Find your server in the provider dashboard

Open the server details and keep **IP address, username and SSH port** in view. Your website password opens the billing account. The server has its own password or key.

Choose **Console** or **VNC**. A black window with text is normal for Ubuntu. Type the server username at `login:` and press Enter. At `Password:` type the server password and press Enter again. **You may see no characters at all as you type.**

If your provider issued only a key, check its instructions for key access and recovery. Never paste a private key at a password prompt or reinstall the server to get past it.

## 2. Check that you signed in

When you see a prompt ending in `$` or `#`, type this line and press Enter.

```sh
whoami
```

Look for the username shown on your server details page. Leave this window open. In another tab, check whether the provider lists an SSH host key fingerprint. You will compare it with the server your computer reaches.

If the provider does not list one, type this in the Ubuntu console. Note the full `SHA256:…` value and the key type, `ED25519`.

```sh
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

> **Can’t paste into VNC?** Type this one command by hand. Use your computer’s terminal for longer commands once connected.

## 3. Use SSH from your own computer

On Windows search for **PowerShell**. On a Mac open **Terminal**. Replace `22` with the SSH port, `USER` with the server username and `HOST` with its address. For a shared IP use the external port from the provider.

```sh
ssh -p 22 USER@HOST
```

On the first connection, type `yes` only when **both the key type and the entire fingerprint match**. If a key file is missing, the type differs or the host key has changed, check with the provider first. Keep any existing host key records.

Sign in with the server password or your own key. Run `whoami` again and compare the username with the web console. Keep both windows open.

<details>
<summary>Still locked out? Read the last line</summary>

- `Login incorrect` in the console. Check Caps Lock and the server credentials. The billing account has a different password.
- `Permission denied` means you reached the login service. Check the username, authentication method and key.
- `Connection timed out` means no response arrived in time. Check power, address and port in the dashboard. Keep the console open and leave your password alone.

</details>

### Which window takes the next command?

On Windows, PowerShell often starts with `PS C:\Users\…>`. After SSH connects to Ubuntu you might see `user@host:~$` or a prompt ending in `#`. Run `hostname` in the provider console and the SSH window. Both should show the server’s name. This helps identify the window. Use the verified fingerprint above to identify the host.

<a id="inspect"></a>
## 4. Can you get back in?

Keep SSH open while signing out and back in through the provider console. Then [set up and verify key access](beginner-walkthrough.en.md#access) in a second, independent terminal. Encrypt your key and recovery materials and try restoring them in a private folder.

**Keep the original login method until all of this works.** For a read-only [AI inspection](assistant.en.md?stage=new), ask what the assistant will check before it makes any changes. Keep passwords and private keys off chat.

<details>
<summary>Changing SSH or working on a server with existing services?</summary>

| Situation | First check |
| --- | --- |
| Retiring password access | Retest console login, keep the first SSH session, back up and verify recovery. After syntax validation, test key login and required privileges over an independent connection. Preserve the old path on failure. Changing ports is optional. |
| Ubuntu 24.04 still uses the old port | Compare listeners, effective configuration, `ssh.socket` and both host and provider firewalls. Verify the new path before retiring the old one. [Ubuntu notes](https://discourse.ubuntu.com/t/sshd-now-uses-socket-based-activation-ubuntu-22-10-and-later/30189) |
| Low memory or disk | Check available memory, OOM events, swap, free disk and log growth. Keep defaults without evidence. BBR, ZRAM and swap are optional. |
| Docker already runs | Check published ports, bindings and cloud rules. UFW alone can miss published services. Preserve containers and volumes. [Docker guidance](https://docs.docker.com/engine/network/packet-filtering-firewalls/#docker-and-ufw) |

</details>

The next useful check is to [test the VPS you received](measure.en.md?scope=host) before your refund period ends.

<a id="tunnel"></a>
<details>
<summary>Already set up a connection? Try your phone</summary>

After [setup](plan.en.md), transfer the profile privately. In FlClash add a local file under profiles, select it, start and accept the OS VPN prompt. Labels vary.

Select the primary node, open a familiar page and repeat on mobile data with Wi-Fi off. Record the profile, time and result. If the connection fails, switch back to the last working profile and [troubleshoot by symptom](faq.en.md#connect). For a UDP tunnel, verify the actual handshake separately.

</details>
