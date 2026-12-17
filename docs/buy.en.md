# Buying your first VPS

[简体中文](buy.md) · [English](buy.en.md) · [Interactive guide](https://zhangshixing0.github.io/vps-field-guide/en/buy.html)

For personal browsing and online AI tools, consider a **monthly plan with 1 CPU core, 1–2 GB of RAM and a dedicated public IPv4 address**.

## Where to look

[XBuding VPS](https://vps.xbuding.com/) is an independent comparison site by 布丁 (@lengs4189). Filter by budget and region, then check routes for your internet provider. Some links on XBuding earn commissions. Confirm prices with the provider.

<!-- offer-example -->
## What does “1 core, 1 GB, 300 Mbps, 500 GB” buy me?

For browsing and online AI tools, the AI service runs the model. Your VPS forwards traffic. **One CPU core and 1 GB of memory** are a reasonable starting point for a light personal setup.

**300 Mbps** is a speed limit. **500 GB** is a data allowance. If only outgoing data counts, 5 GB a day comes to about 150 GB over 30 days. Add inbound traffic if the provider counts both directions. Check the reset date too.

Check the **IPv4** line too. If it says “shared” or “NAT”, ask which public ports you get and whether they support the TCP or UDP traffic you need. A plan with a few assigned ports may require a different port from our example.

<a id="needs"></a>
<a id="compare"></a>
## Both plans look fine. Which one should I pick?

Same currency, same two years. Assume both offers meet your data needs.

| Plan | Year 1 | Renewal | 2 years |
| --- | ---: | ---: | ---: |
| A | $20 | $50 | $70 |
| B | $30 | $30 | $60 |

**B saves $10 over two years.** If only A works well on your home network in the evening, decide whether the difference is worth paying. If the renewal price is missing, ask the provider first.

<details>
<summary>A message you can send to the provider</summary>

Does this plan allow a personal VPN on my own devices? Is there an approved test address and port in the same location and on the same route? What is the renewal price? How is traffic counted? What is the refund deadline, including time zone, data limits and any fees?

</details>
<!-- /offer-example -->

## Before you pay

- **Renewal and data limits.** Check the renewal price and whether both uploads and downloads count toward your allowance.
- **Evening performance.** Ask for a test address on the same route and permission to [test it from home in the evening](measure.en.md?scope=buy). If none is available, check the refund terms first.

[Ask AI to review public offers](https://zhangshixing0.github.io/vps-field-guide/en/assistant.html?stage=buy) · [Sign in to your new VPS](unbox.en.md)

## Make a decision before paying

Check next year’s renewal and monthly traffic. Buy only when the cost, network evidence and refund terms work for you. Prefer a short trial when only a demo host was tested. If there is no test host or refund option, or the cutoff leaves no evening to retest, label performance unknown and consider waiting. Record the provider’s time zone and exact deadline, then retest the delivered host.
