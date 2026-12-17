// Shared order for the home page, handbook sections and AI prompts.
export const guideId = 'beginner-walkthrough'
export const start = [
  {
    id: 'buy', title: ['挑选 VPS，测试线路', 'Choose a VPS and test the route'],
    tip: ['买前先看晚高峰', 'Before buying'],
    pages: ['buy'],
  },
  {
    id: 'access', title: ['登录并检查新机', 'Sign in and check the server'],
    tip: ['留好登录入口，复测实机', 'Test your own VPS'],
    pages: ['unbox','measure'],
  },
  {
    id: 'build', title: ['搭建 VPN，连接设备', 'Set up your VPN'],
    tip: ['先连一台手机或电脑', 'Connect one device'],
    pages: ['plan', 'first-vps'],
  },
  {
    id: 'verify', title: ['验证连接和出口', 'Verify the connection'],
    tip: ['实测后保存报告', 'Save your results'],
    pages: ['acceptance', 'worksheet', 'report'],
  },
  {
    id: 'monitor', title: ['设置监控和提醒', 'Set up monitoring'],
    tip: ['按需开启，观察首周表现', 'Optional alerts'],
    pages: ['monitor', 'week', 'komari'], optional: true,
  },
]
export const stepIndex = (page) => start.findIndex(step => step.pages.includes(page))
