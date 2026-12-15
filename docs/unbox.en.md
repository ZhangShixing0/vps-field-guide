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

<a id="tunnel"></a>
## 3 · Phone

After [setup](plan.en.md), transfer the profile privately. In FlClash add a local file under profiles, select it, start and accept the OS VPN prompt. Labels vary. Select the primary, open a real page and repeat on cellular with Wi-Fi off. Record profile, time and result. Restore the old profile on failure and choose “I’m stuck”. Verify a real handshake for tunnels. TCP cannot prove UDP.
