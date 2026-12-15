import { origin, base } from './catalog.mjs'
import { link, handoff, askAsNeeded } from './coach.mjs'
export const topics = ['buy', 'new', 'fix']
export function message({ topic, mode = 'chat', project, task, symptom }, en = false) {
  const t = (a, b) => (en ? b : a)
  if (topic === 'resume') {
    const p = { ...project, mode, cursor: task, help: project.help && task === project.cursor }
    return handoff(p, en)
  }
  const i = topics.indexOf(topic)
  const start =
    [
      t(
        '我还没买 VPS。先了解我打算用它做什么，再按需确认预算和常用网络。帮我比较续费、退款条件，安排平峰、下午和晚高峰测线。',
        'I am shopping for a VPS. Start with my goal. Check budget and network when needed. Compare renewals and refunds. Plan quiet, afternoon and evening tests.',
      ),
      t(
        '我刚买好 VPS。先带我找到服务商的救援控制台并验证登录。了解用途后再推荐方案，保留恢复通道。',
        'I just bought a VPS. Help me find the recovery console and verify login. Ask about my goals before suggesting a setup. Preserve recovery access.',
      ),
      t(
        '我的连接有问题。先了解具体症状，再判断需要核对哪些设备。从只读检查开始，保留可用配置，每次只改变一个条件。',
        'My connection is failing. Start with the symptom, then identify affected devices as needed. Start with read-only checks. Preserve working settings and change one variable at a time.',
      ),
    ][i] ||
    t(
      '我是新手，想自己搭 VPN。先问我是否买了 VPS，或是否需要排查已有连接。',
      'I am new to hosting a VPN. First ask whether I have a VPS or need help with an existing connection.',
    )
  const page = ['buy', 'unbox', 'diagnose'][i]
  return [
    start,
    ...(topic === 'fix' && ['0', '1', '2'].includes(symptom)
      ? [
          t(
            ['只有一个网站打不开。', '多个网站都打不开。', '还不确定哪些网站打不开。'][symptom],
            ['One site fails.', 'Several sites fail.', 'I do not know which sites fail yet.'][
              symptom
            ],
          ),
        ]
      : []),
    askAsNeeded(en),
    t(
      '请用中文，参考 VPS 实地手册。打不开时请告诉我需要哪一节。',
      'Guide me in English using VPS Field Guide. If unavailable, tell me which section to provide.',
    ),
    origin + base + (page ? link(page, en) : en ? 'en/' : ''),
    t('请同时参考项目的 AI 操作指南。', 'Also consult the project’s AI instructions.'),
    'https://raw.githubusercontent.com/ZhangShixing0/vps-field-guide/main/skills/deploy-personal-vps/SKILL.md',
    i >= 0 && mode === 'local'
      ? t(
          '先只读检查。说明风险、备份和回退方法，得到授权再改动。',
          'Inspect read-only first. Explain risks, backup and rollback. Get authorization before changes.',
        )
      : t('请指导，由我操作。', 'Guide me while I operate the device.'),
    t(
      '每次只给一个动作，说清在哪里操作、应该看到什么，等我反馈再继续。不要索取密码、私钥、订阅或二维码。最后给我一份验收报告，区分实测、失败和未测项。',
      'Give one action at a time. Say where to do it and what to expect. Wait for my reply. Never request secrets, private keys, subscriptions or QR codes. Finish with a report separating verified results, failures and untested items.',
    ),
  ]
    .filter(Boolean)
    .join('\n\n')
}
