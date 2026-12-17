import { pages, repo, origin, base } from './catalog.mjs'
import { readGuide } from './coach.mjs'
import { resolveIssue } from '../knowledge/routes.mjs'

// Each row pairs a question with the first safe thing to try in both languages.
const shopping = [
  ['没有测试地址', 'No test address',
    '先向商家要一个允许测试的地址。拿不到时，确认退款截止时间，把实测安排在开通后的第一个晚高峰。',
    'Ask the provider for an approved test address. If none is available, check the refund deadline and plan a test for your first evening.'],
  ['不知道怎么选地区', 'Which region should I choose?',
    '找两款预算内的套餐，用家里同一台电脑在同一时段比较。地理距离只能帮你初选。',
    'Pick two plans within budget. Compare them from the same computer at home during the same hours. Treat distance as a starting point.'],
]
const login = [
  ['控制台不能粘贴', 'I can’t paste into the console',
    '保留网页控制台。在自己的电脑上打开 PowerShell（Windows）或终端（Mac），按手册里的 SSH 步骤登录。先核对主机指纹，再输入密码。',
    'Keep the web console open. On your own computer, open PowerShell on Windows or Terminal on a Mac. Follow the SSH sign-in steps and verify the host fingerprint before entering a password.'],
  ['输入密码没反应', 'No password characters appear',
    '看到 Password 提示后，输入密码时屏幕通常不会显示字符。确认窗口有焦点，输完按一次回车。如果提示登录失败，先核对服务器用户名和系统密码。',
    'A password prompt usually shows no characters as you type. Focus the terminal, enter the password and press Enter once. If login fails, check the server username and system password.'],
  ['密钥登录失败', 'My SSH key was rejected',
    '保留当前能登录的窗口和原来的登录方式。在第二个终端核对用户名、SSH 端口和所选密钥。新窗口登录成功前，先别关闭密码登录。',
    'Keep the working session and login method. In a second terminal, check the username, SSH port and selected key. Keep password login available until the new session works.'],
]
const probes = [
  ['晚上没有记录', 'Evening results are missing',
    '先核对测试时区，再看电脑当时是否休眠、工具是否还在运行。缺少记录的时段先标为缺测，今晚保持电脑唤醒后再测。',
    'Check the test time zone and whether the tool was running and the computer awake. Leave missing periods unmeasured and repeat the check tonight with the computer awake.'],
  ['不知道数字好不好', 'How do I judge the numbers?',
    '先看每个时段测了几次、成功几次。用同一台设备和同一网络，对比下午和晚高峰。单次建连失败不能直接换算成丢包率。',
    'Check the attempt and success counts for each period. Compare afternoon and evening on the same device and network. Failed connection attempts alone cannot measure packet loss.'],
]
const reports = [
  ['不知道导入哪个文件', 'Which file do I import?',
    '找测线工具输出目录里的 measurements.json。只在报告页选这个文件。private-session.json 留在电脑上，不要分享整个文件夹。',
    'Look in the probe output folder for measurements.json. Select just that file on the report page. Keep private-session.json on your computer and avoid sharing the folder.'],
  ['报告说证据不足', 'My report says evidence is incomplete',
    '打开报告的待处理项，先选一项未测的检查。按原来的设备和网络补测，保留实际结果。示例里的通过记录不能算作你的结果。',
    'Open the pending checks and pick one untested item. Repeat it on your original device and network. Use only your own observations to mark a check as passed.'],
]
const panel = [
  ['只看到示例数据', 'I only see sample data',
    '示例页只用来熟悉面板。请在电脑上解压并启动 Field Monitor，在新打开的本机页面选择「连接我的 VPS」。不用在这里填写地址。',
    'The demo shows sample data. Extract and run Field Monitor on your computer. Select “Connect my VPS” on the local page it opens. Leave addresses out of this guide.'],
  ['三网延迟是空的', 'Carrier charts are empty',
    '先看电脑到 VPS 的结果。三网卡片需要单独配置已验证的 SSH 别名和获准测试的运营商测点。还没配置时可以留空。',
    'Check the computer-to-VPS chart first. Carrier checks need a verified SSH alias and authorized carrier targets. Leave them blank until you have both.'],
  ['收不到提醒', 'Alerts are missing',
    '先在面板里看提醒记录，确认电脑没休眠、启动窗口仍在。Windows 用户可以在记录里试发提醒，再检查系统通知权限和勿扰模式。',
    'Check the alert history and confirm the computer stayed awake with the launcher running. On Windows, send a test notification and check system permissions and Do Not Disturb.'],
]
const checkExit = [
  ['两个网站显示不同地址', 'Two sites show different addresses',
    '先在同一设备、同一网络上核对客户端当前使用的节点，再检查这两次请求各自走了哪条规则。分享时只说地址是否一致。',
    'On one device and network, verify the active node and the rule used for each request. When sharing, say only whether the addresses match.'],
  ['不确定是不是住宅 IP', 'Is this a residential IP?',
    '先确认各数据库查询的是同一个出口。记录分类是否一致，再对照商家的书面承诺。仅凭一个评分无法确认线路类型。',
    'Confirm the databases are evaluating the same exit. Compare their classifications with the provider’s written offer. A single score cannot establish the connection type.'],
]
const troubleshoot = [
  ['没有备用节点', 'I have no backup node',
    '先保留现有配置。用同一部手机、同一个节点打开同一个网页，只切换 Wi-Fi 和移动数据，记下哪次能打开。',
    'Keep your current settings. On the same phone and node, try the same page over Wi-Fi and mobile data. Change only the network and note which attempt works.'],
  ['只看到超时', 'All I see is a timeout',
    '先区分客户端延迟测试超时和网页打不开。保持节点不变，试两个平时能访问的 HTTPS 页面，分别记下结果。',
    'Separate a client latency timeout from a page that fails to load. Keep the same node and try two familiar HTTPS pages. Record each result.'],
]
const setup = [
  ['不知道从哪一步开始', 'Where do I start?',
    '还没买机器，先看选购。已经开通，先确认能从商家控制台登录。已经能上网，先用电脑和手机分别打开同一个网页。',
    'Before buying, start with the buying guide. If you have a VPS, verify provider console access. If you are connected, open the same page on your computer and phone.'],
  ['电脑能用，手机不行', 'Only my computer works',
    '先让手机和电脑连同一个 Wi-Fi，选同一节点，打开同一网页。再只把手机换到移动数据，记下结果。',
    'Connect both devices to the same Wi-Fi and open the same page on the same node. Then switch only the phone to mobile data and note the result.'],
]
const ai = [
  ['AI 打不开仓库', 'My AI can’t open the repository',
    '在指令预览下方找到手册文本，下载后把它作为附件发给 AI。请它先说出引用的章节，确认读到了再继续。',
    'Download the guide text below the prompt and attach it to your AI chat. Ask the assistant to name the chapter it used before continuing.'],
  ['AI 一次给了太多命令', 'My AI gave too many commands',
    '先停下来。让 AI 只解释第一步，写清在哪个窗口操作、会看到什么、何时应该停。等核对结果后再继续。',
    'Pause. Ask the assistant to explain just the first step, including which window to use, what to expect and when to stop. Check the result before moving on.'],
]
const general = [
  ['看不懂一个词', 'A term is unclear',
    '先点正文里有虚线的词，或在 VPS 小词典里搜索缩写。也可以复制下面的问题，请 AI 用你正在做的事举例。',
    'Select an underlined term or look up the abbreviation in the VPS glossary. You can also copy the question below for an example based on your task.'],
  ['结果与说明不同', 'My result looks different',
    '先停在当前步骤，记下原本应该看到什么、实际看到什么。用简短描述代替截图或完整日志。',
    'Pause here. Write down the expected result and what appeared instead. Use a brief description and leave out screenshots and raw logs.'],
]
const other = ['其他问题', 'Something else',
  '用一句话说明你想完成什么、卡在哪一步。可以先问 AI，也可以告诉我们这页缺了什么。',
  'Describe your goal and where you got stuck in one sentence. Ask your assistant or tell us what this page is missing.']
const groups = {
  buy: shopping, unbox: login, field: login, measure: probes, week: probes,
  report: reports, acceptance: reports, worksheet: reports, monitor: panel, komari: panel,
  'ip-check': checkExit, 'global-ip-leak': checkExit,
  'beginner-walkthrough': setup, plan: setup, 'first-vps': setup, assistant: ai,
  diagnose: troubleshoot, 'hysteria-timeout': troubleshoot, 'failover-test': troubleshoot,
}

// All text is drawn from the public catalog. Never serialize a URL, form, log or saved session.
export function readerHelp(id, en = false) {
  const page = pages.find(([slug]) => slug === id)
  if (!page) return []
  const t = (zh, eng) => en ? eng : zh
  const label = t(page[1], page[2])
  const address = origin + base + (en ? 'en/' : '') + id + '.html'
  const problem = resolveIssue(id, 'unknown', en)
  const localize = ([zh, eng, cnHint, enHint]) => [t(zh, eng), t(cnHint, enHint)]
  const choices = problem ? [
    [t('先检查什么？', 'What should I check first?'), problem.next],
    [t('怎么确认恢复了？', 'How do I verify recovery?'), problem.verify],
  ] : (groups[id] || general).map(localize)
  return [...choices, localize(other)].map(([question, hint]) => {
    const prompt = [
      readGuide(en),
      t('我读到「' + label + '」，卡在这里。', 'I got stuck in “' + label + '”.') + '\n' + address,
      question,
      t('手册给的建议如下，我还没说明是否试过。', 'The guide suggests this. Please ask what I have already tried.') + '\n' + hint,
      t(
        '只帮我解决这一步。先问一个必要的问题，再给一个只读检查。说明在哪操作、应该看到什么、什么情况下要停，等我回复。不要索取密码、私钥、完整配置或日志。任何改动先征得我同意。',
        'Stay on this step. Ask one essential question, then suggest one read-only check. Explain where to do it, what to expect and when to stop. Wait for my reply. Never request credentials, private keys, full configurations or logs. Get my consent before making changes.',
      ),
    ].join('\n\n')
    const body = [
      address,
      question,
      t('希望补充的说明', 'What would help me here'),
      t('<!-- 用一句话描述。请勿公开地址、密码、密钥、配置、日志或截图。 -->',
        '<!-- One sentence is enough. Omit addresses, credentials, keys, configurations, logs and screenshots. -->'),
    ].join('\n\n')
    const title = t('[教程] ', '[Guide] ') + label + ' · ' + question
    const issue = repo + '/issues/new?' + new URLSearchParams({ title, body })
    return { question, hint, prompt, issue }
  })
}
