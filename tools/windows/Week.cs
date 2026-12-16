// Built into FieldProbe.exe. Only the four measurement values and timestamps go to disk.
using System;
using System.IO;
using System.Text;
using System.Net;
using System.Linq;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.Threading;
using System.Threading.Tasks;
using System.Collections.Generic;
using System.Windows.Forms;

public sealed class WeekRun {
    public sealed class Point {
        public int Slot;
        public DateTimeOffset Time;
        public double Ping, Tcp, Router, Control;
    }
    readonly IPAddress host, router, control;
    readonly int port;
    readonly bool beijing;
    public readonly DateTimeOffset Start;
    public readonly int Step, Slots;
    public readonly List<Point> Rows = new List<Point>();
    public int Due { get; private set; }
    public int Gaps { get { return Due - Rows.Count; } }

    static IPAddress Address(string raw, bool optional) {
        raw = raw.Trim();
        if(optional && raw.Length == 0) return null;
        IPAddress ip;
        if(!IPAddress.TryParse(raw, out ip) || ip.AddressFamily != System.Net.Sockets.AddressFamily.InterNetwork ||
           raw != ip.ToString() || ip.GetAddressBytes()[0] >= 224 || ip.Equals(IPAddress.Any)) throw new FormatException();
        return ip;
    }

    public WeekRun(string target, string gw, string reference, int days, int step, bool utc8, DateTimeOffset start) {
        string[] parts = target.Trim().Split('@');
        if(parts.Length != 2 || !Int32.TryParse(parts[1], NumberStyles.None, CultureInfo.InvariantCulture, out port)
           || port < 1 || port > 65535 || days < 0 || days > 7 || (step != 1 && step != 5)) throw new FormatException();
        host = Address(parts[0], false);
        router = Address(gw,true);
        control = Address(reference,true);
        if(host.Equals(router) || host.Equals(control) || (router != null && router.Equals(control)))
            throw new FormatException();
        Start = start.ToUniversalTime();
        beijing = utc8;
        Step = step;
        Slots = days == 0 ? 1 : days * 1440 / step;
    }
    DateTimeOffset Wall(DateTimeOffset time) {
        return beijing ? time.ToOffset(TimeSpan.FromHours(8)) : time.ToLocalTime();
    }
    public static int Band(int h) {
        return h >= 14 && h < 17 ? 0 : h >= 19 && h < 23 ? 1 : 2;
    }
    Point Probe() {
        var ping = Task.Run(() => Session.Echo(host));
        var gw = Task.Run(() => router == null ? -2 : Session.Echo(router));
        var other = Task.Run(() => control == null ? -2 : Session.Echo(control));
        double tcp = Session.Connect(host,port);
        return new Point{Ping=ping.Result,Tcp=tcp,Router=gw.Result,Control=other.Result};
    }
    // UTC slots do not drift when an individual check is slow. No catch-up burst after sleep.
    public bool Tick(DateTimeOffset now, Func<Point> sample = null) {
        if(now < Start || Due >= Slots) return false;
        var elapsed = (now - Start).TotalMinutes / Step;
        if(elapsed >= Slots) { Due = Slots; return false; }
        int slot = (int)elapsed;
        if(slot < Due) return false;
        Point row = sample == null ? Probe() : sample();
        row.Slot = slot;
        row.Time = Wall(now);
        Rows.Add(row);
        Due = slot + 1;
        return true;
    }
    static string Ratio(int n, int total) {return total == 0 ? "—" : n + "/" + total;}
    static string Miss(Sample s) {return Ratio(s.n - s.ok,s.n);}
    public static string Summary(string name, int due, List<Point> rows) {
        var tcp = Sample.From(rows.Select(r=>r.Tcp).ToList());
        var paired = rows.Where(r=>r.Ping==-1 && r.Router!=-2 && r.Control!=-2).ToList();
        string[] cells = {
            WebUtility.HtmlEncode(name), Ratio(rows.Count,due),
            Miss(Sample.From(rows.Select(r=>r.Ping).ToList())),Miss(tcp),
            Ratio(rows.Count(r=>r.Tcp>1000),tcp.ok),
            tcp.ok>0 ? Math.Round(tcp.median.Value)+" / "+Math.Round(tcp.p95.Value) : "—",
            Miss(Sample.From(rows.Select(r=>r.Router).ToList())),
            Miss(Sample.From(rows.Select(r=>r.Control).ToList())),
            Ratio(paired.Count(r=>r.Router>=0 && r.Control>=0),paired.Count)
        };
        return "<tr><td>"+String.Join("</td><td>",cells)+"</td></tr>";
    }
    public string Report(bool stopped, DateTimeOffset updated) {
        var html = new StringBuilder();
        bool live = !stopped && Due < Slots;
        html.Append("<!doctype html><html lang='zh-CN'><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>");
        if(live) html.Append("<meta http-equiv='refresh' content='60'>");
        html.Append(@"<title>首周观察 · First week</title><style>
body{font:16px/1.7 system-ui,sans-serif;background:#10201e;color:#e6efe9;margin:0}
main{padding:4vw;max-width:1200px;margin:auto}h1{font-size:clamp(24px,4vw,34px);margin:5px 0}
p,th{color:#b8cfc8}small,td:first-child{color:#91dec5}div{overflow:auto;border:1px solid #33534c;border-radius:12px}
table{width:100%;border-collapse:collapse;font-size:14px;white-space:nowrap;font-variant-numeric:tabular-nums}
td,th{text-align:right;border-bottom:1px solid #33534c;padding:12px}th{background:#19342e}
td:first-child,th:first-child{text-align:left;position:sticky;left:0;background:#19342e}summary{cursor:pointer;margin:18px 0}
</style><main><small>VPS FIELD GUIDE　/　");
        html.Append(live ? "采集中 · Running" : Due==Slots ? "已结束 · Finished" : "已中断 · Stopped");
        html.Append("</small><h1>首周观察 · First-week checks</h1><p>开始 / Started　"+Wall(Start).ToString("yyyy-MM-dd HH:mm zzz")+
                    "　·　更新 / Updated　"+Wall(updated).ToString("MM-dd HH:mm zzz")+
                    "<br>每轮间隔 / Interval "+Step+" min　·　已到 / Due "+Due+"/"+Slots+"　·　缺测 / Gaps "+Gaps+"</p>");
        string table = @"<div><table><thead><tr><th>时段<br>Period</th><th>已测 / 应测<br>Recorded / due</th>
<th>Ping 未回<br>No reply</th><th>TCP 失败<br>Failed</th><th>超 1 秒<br>Slow / OK</th><th>中位 / P95<br>TCP ms</th>
<th>网关未回<br>Router</th><th>参照未回<br>Control</th><th>仅主机未回<br>Host only*</th></tr></thead><tbody>";
        string[] labels = {"下午 14–17 / Afternoon","晚高峰 19–23 / Evening","其他 / Other"};
        var buckets = new SortedDictionary<string,List<Point>>();
        var counts = new SortedDictionary<string,int>();
        int[] totals = new int[3];
        var bySlot = Rows.ToDictionary(r=>r.Slot);
        for(int i=0;i<Due;i++){
            var when = Wall(Start.AddMinutes(i*Step));
            int b = Band(when.Hour);
            string key = when.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)+" · "+labels[b];
            if(!counts.ContainsKey(key)){counts[key]=0;buckets[key]=new List<Point>();}
            counts[key]++; totals[b]++;
            if(bySlot.ContainsKey(i)) buckets[key].Add(bySlot[i]);
        }
        html.Append(table).Append(Summary("总计 / All",Due,Rows));
        for(int b=0;b<3;b++)html.Append(Summary(labels[b],totals[b],Rows.Where(r=>Band(Wall(Start.AddMinutes(r.Slot*Step)).Hour)==b).ToList()));
        html.Append(@"</tbody></table></div><p>只统计有明确结果的探测。延迟仅含成功建连，横线代表没有有效样本。
<br>Known outcomes only. Latency uses successful connections. A dash means no usable sample.
<br>* 主机未回复、两项对照均有结果时，两者都回复了几次？<br>* For host misses with both controls measured, how often did both reply?</p>");
        html.Append("<details><summary>逐日查看 / Daily breakdown</summary>"+table);
        foreach(var k in counts.Keys) html.Append(Summary(k,counts[k],buckets[k]));
        html.Append(@"</tbody></table></div></details><p>时间停止更新时检查程序。网页、手机和实际出口需要另测。
<br>Check the app if updates stall. Verify browsing, mobile and exit separately.</p></main></html>");
        return html.ToString();
    }
    static string Value(double n) {
        return n == -2 ? "unknown" : n < 0 ? "failed" : n.ToString("F2",CultureInfo.InvariantCulture);
    }
    int persisted;
    public void Save(string dir, bool stopped, DateTimeOffset now) {
        string path=Path.Combine(dir,"samples.csv");
        if(persisted<Rows.Count) {
            var csv = new StringBuilder();
            if(!File.Exists(path))csv.AppendLine("slot,at,ping_ms,tcp_ms,router_ms,control_ms");
            for(int i=persisted;i<Rows.Count;i++) {
                var r=Rows[i];
                csv.AppendLine(String.Join(",",r.Slot.ToString(),r.Time.ToString("o"),Value(r.Ping),Value(r.Tcp),Value(r.Router),Value(r.Control)));
            }
            File.AppendAllText(path,csv.ToString());
            persisted=Rows.Count;
        }
        Session.Write(Path.Combine(dir,"week.html"),Report(stopped,now));
    }
}

public sealed class WeekForm:Form {
    TextBox host=new TextBox(), router=new TextBox(), control=new TextBox();
    ComboBox days=new ComboBox(), step=new ComboBox(), zone=new ComboBox();
    Button once=new Button(), start=new Button(), stop=new Button(), open=new Button();
    Label state=new Label();
    CancellationTokenSource cancel;
    string folder;
    T Put<T>(T c,string text,int x,int y,int w,int h) where T:Control {
        c.Text=text;c.SetBounds(x,y,w,h);Controls.Add(c);return c;
    }
    void Hint(string s,int x,int y,int w){Put(new Label(),s,x,y,w,29);}
    void Options(ComboBox c,int x,int w,params string[] values) {
        Put(c,"",x,278,w,32);c.DropDownStyle=ComboBoxStyle.DropDownList;
        c.Items.AddRange(values);c.SelectedIndex=0;
    }
    public WeekForm(){
        Text="VPS Field Guide 4.0 · First week";Font=new Font("Microsoft YaHei UI",10);
        BackColor=Color.FromArgb(16,32,30);ForeColor=Color.FromArgb(231,244,238);
        AutoScaleMode=AutoScaleMode.Dpi;AutoScroll=true;ClientSize=new Size(736,578);
        StartPosition=FormStartPosition.CenterParent;
        Put(new Label(),"首周观察   /   First-week checks",24,18,680,39).Font=new Font(Font.FontFamily,17,FontStyle.Bold);
        Hint("只测自有或获准目标。无需密码。Authorized endpoints only. No credentials.",24,63,684);
        Hint("主机 IPv4@开放端口  /  Your IPv4@TCP port   ·   192.0.2.1@443",24,100,684);
        Put(host,"",24,131,686,32);
        Hint("网关 IPv4  /  Router (optional)",24,177,335);
        Hint("参照 IPv4  /  Control (optional)",375,177,335);
        Put(router,"",24,206,335,30);Put(control,"",375,206,335,30);
        Hint("天数 / Days",24,249,176);Hint("间隔 / Interval",214,249,194);Hint("时区 / Time zone",423,249,286);
        Options(days,24,175,"1","3","7");Options(step,214,194,"1 min","5 min");
        Options(zone,423,287,"电脑时间 / Local","北京时间 / UTC+8");
        Put(once,"试一次 / Test",24,336,157,44);Put(start,"开始 / Start",193,336,157,44);
        Put(stop,"停止 / Stop",362,336,150,44);Put(open,"结果 / Results",524,336,186,44);
        foreach(var input in new Control[]{host,router,control,days,step,zone}){
            input.BackColor=Color.FromArgb(32,54,49);input.ForeColor=ForeColor;
        }
        foreach(var button in new[]{once,start,stop,open}){
            button.FlatStyle=FlatStyle.Flat;button.ForeColor=BackColor;button.FlatAppearance.BorderSize=0;
            button.BackColor=button==once?Color.FromArgb(191,250,148):Color.FromArgb(205,231,220);
        }
        stop.Enabled=open.Enabled=false;
        Put(state,"先试一次。请保留窗口，可最小化。睡眠记缺测，关闭后重新开始。\r\nTest once first. Keep this window open. Sleep leaves gaps. Closing ends the run.",24,406,686,118);
        Hint("结果保存在电脑上 / Local only   ·   week.html   +   samples.csv",24,532,684);
        once.Click+=(o,e)=>Begin(true); start.Click+=(o,e)=>Begin(false);
        stop.Click+=(o,e)=>cancel.Cancel();
        open.Click+=(o,e)=>Process.Start("explorer.exe","\""+folder+"\"");
        FormClosing+=(o,e)=>{if(cancel!=null){cancel.Cancel();e.Cancel=true;}};
    }
    async void Begin(bool single) {
        if(cancel!=null)return;
        try{
            var run=new WeekRun(host.Text,router.Text,control.Text,single?0:Int32.Parse(days.Text),
                                step.SelectedIndex==0?1:5,zone.SelectedIndex==1,DateTimeOffset.UtcNow);
            folder=Directory.CreateDirectory(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "VPS Field Guide","week-"+DateTime.UtcNow.ToString("yyyyMMdd-HHmmss-fff")+"-"+Guid.NewGuid().ToString("N").Substring(0,6))).FullName;
            cancel=new CancellationTokenSource();
            var token=cancel.Token;
            stop.Enabled=true;open.Enabled=false;
            once.Enabled=start.Enabled=host.Enabled=router.Enabled=control.Enabled=days.Enabled=step.Enabled=zone.Enabled=false;
            state.Text="正在检测 / Checking…";
            while(!token.IsCancellationRequested && run.Due<run.Slots){
                bool added=await Task.Run(()=>run.Tick(DateTimeOffset.UtcNow));
                if(added){
                    await Task.Run(()=>run.Save(folder,false,DateTimeOffset.UtcNow));
                    open.Enabled=true;
                    var p=run.Rows.Last();
                    state.Text="已测 / Recorded "+run.Rows.Count+"   ·   缺测 / Gaps "+run.Gaps+"   ·   计划 / Planned "+run.Slots+
                      "\r\nTCP "+(p.Tcp>=0?Math.Round(p.Tcp)+" ms":p.Tcp==-1?"失败 / Failed":"未知 / Unknown")+
                      "   ·   Ping "+(p.Ping>=0?p.Ping+" ms":p.Ping==-1?"未回复 / No reply":"未知 / Unknown")+
                      "\r\n结果 / Results → week.html";
                }
                if(run.Due>=run.Slots)break;
                var until=run.Start.AddMinutes(run.Due*run.Step)-DateTimeOffset.UtcNow;
                try{await Task.Delay((int)Math.Min(10000,Math.Max(100,until.TotalMilliseconds)),token);}
                catch(OperationCanceledException){break;}
            }
            await Task.Run(()=>run.Save(folder,true,DateTimeOffset.UtcNow));
            open.Enabled=true;
            state.Text+=(run.Due>=run.Slots?"\r\n已结束 / Finished":"\r\n已停止 / Stopped");
        }catch(FormatException){
            state.Text="请填 IPv4@端口，检查对照地址且不要重复。\r\nUse IPv4@port and distinct optional IPv4 controls.";
        }catch(Exception e){state.Text="无法完成，请检查写入权限 / Check local permissions. "+e.GetType().Name;}
        finally{
            if(cancel!=null){cancel.Dispose();cancel=null;}
            stop.Enabled=false;
            once.Enabled=start.Enabled=host.Enabled=router.Enabled=control.Enabled=days.Enabled=step.Enabled=zone.Enabled=true;
        }
    }
}
