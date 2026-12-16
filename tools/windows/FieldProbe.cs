// Build with the .NET Framework C# compiler. No installer, elevation or remote code.
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;

public class Sample {
 public int n,ok,unknown;
 public double? median,p95;
 public static Sample From(List<double> v) {
  var a=v.Where(x=>x>=0).OrderBy(x=>x).ToArray();
  int k=a.Length;
  var m=new Sample{ok=k,unknown=v.Count(x=>x==-2),n=v.Count(x=>x!=-2)};
  if(k>0){m.median=Math.Round((a[k/2]+a[(k-1)/2])/2,2);m.p95=Math.Round(a[(int)Math.Ceiling(.95*k)-1],2);}
  return m;
 }
}
public class Row {public string target,family;public int port;public Sample ping,tcp;}
public class Run {public string slot,at;public Row[] rows;}
public class Evidence {
 public string schema="vfg-2",exit="untested",scope;
 public int count;
 public List<string> plan=new List<string>(),missed=new List<string>();
 public List<Run> runs=new List<Run>();
}
public class Session {
 public string[] hosts;
 public Evidence data;
 public static string Stamp(DateTime d){return d.ToString("yyyy-MM-dd'T'HH:mm:sszzz",CultureInfo.InvariantCulture);}
 public static int Port(string s){
  var bits=s.Split('@');int port=443;
  if(bits.Length>2||Uri.CheckHostName(bits[0])==UriHostNameType.Unknown||
    (bits.Length==2&&!int.TryParse(bits[1],out port))||port<1||port>65535)throw new FormatException();
  return port;
 }
 public static Session Create(string input,string times,int days,int count,string scope,DateTime now){
  var hosts=input.Split(new[]{' ','\n','\r','\t',','},StringSplitOptions.RemoveEmptyEntries);
  if(hosts.Length<1||hosts.Length>(scope=="buy"?6:1)||days<1||days>7||count<1||count>120)throw new FormatException();
  foreach(var h in hosts)Port(h);
  var d=new Evidence{scope=scope,count=count};
  if(times==null)d.plan.Add(Stamp(now));
  else foreach(var time in times.Split(',').Select(x=>x.Trim()).Distinct()){
   var t=DateTime.ParseExact(time,"HH:mm",CultureInfo.InvariantCulture);
   DateTime first=now.Date.Add(t.TimeOfDay);
   if(first<now.AddSeconds(-59))first=first.AddDays(1);
   for(int i=0;i<days;i++)d.plan.Add(Stamp(first.AddDays(i)));
  }
  if(d.plan.Count>84)throw new FormatException();
  d.plan.Sort(StringComparer.Ordinal);
  return new Session{hosts=hosts,data=d};
 }
 internal static double Echo(IPAddress ip){
  try{using(var p=new Ping()){var r=p.Send(ip,2000);return r.Status==IPStatus.Success?r.RoundtripTime:-1;}}
  catch{return -2;}
 }
 internal static double Connect(IPAddress ip,int port){
  try{using(var c=new TcpClient(ip.AddressFamily)){
   var watch=Stopwatch.StartNew();var ar=c.BeginConnect(ip,port,null,null);
   using(var wait=ar.AsyncWaitHandle){if(!wait.WaitOne(2000))return -1;c.EndConnect(ar);}
   return watch.Elapsed.TotalMilliseconds;
  }}catch(SocketException e){return e.SocketErrorCode==SocketError.AccessDenied?-2:-1;}catch{return -2;}
 }
 public Row Probe(int index,CancellationToken cancel){
  string h=hosts[index];int port=Port(h);IPAddress ip=null;
  try{var lookup=Dns.GetHostAddressesAsync(h.Split('@')[0]);if(lookup.Wait(6000))ip=lookup.Result.FirstOrDefault();}catch{}
  var a=new List<double>();var b=new List<double>();
  for(int i=0;i<data.count;i++){
   cancel.ThrowIfCancellationRequested();
   if(ip==null){a.Add(-2);b.Add(-2);continue;}
   var sw=Stopwatch.StartNew();var ping=Task.Run(()=>Echo(ip));b.Add(Connect(ip,port));a.Add(ping.Result);
   if(i+1<data.count)cancel.WaitHandle.WaitOne(Math.Max(0,1000-(int)sw.ElapsedMilliseconds));
  }
  return new Row{target=((char)('A'+index)).ToString(),port=port,family=ip==null?"dns-error":ip.AddressFamily==AddressFamily.InterNetwork?"v4":"v6",ping=Sample.From(a),tcp=Sample.From(b)};
 }
 public string Next(){return data.plan.FirstOrDefault(s=>!data.missed.Contains(s)&&!data.runs.Any(r=>r.slot==s));}
 public void Tick(DateTimeOffset now,CancellationToken token){
  string s=Next();if(s==null)return;
  double seconds=(now-DateTimeOffset.Parse(s,CultureInfo.InvariantCulture)).TotalSeconds;
  if(seconds<0)return;
  if(seconds>300){data.missed.Add(s);return;}
  var jobs=Enumerable.Range(0,hosts.Length).Select(i=>Task.Run(()=>Probe(i,token))).ToArray();
  try{Task.WaitAll(jobs);}catch(AggregateException){token.ThrowIfCancellationRequested();throw;}
  token.ThrowIfCancellationRequested();
  data.runs.Add(new Run{slot=s,at=Stamp(now.LocalDateTime),rows=jobs.Select(j=>j.Result).ToArray()});
 }
 public static void Write(string file,string text){
  string tmp=file+"."+Guid.NewGuid().ToString("N")+".tmp";
  File.WriteAllText(tmp,text);
  if(File.Exists(file))File.Replace(tmp,file,null);else File.Move(tmp,file);
 }
 public void Save(string dir){
  var json=new JavaScriptSerializer();
  Write(Path.Combine(dir,"private-session.json"),json.Serialize(this));
  Write(Path.Combine(dir,"measurements.json"),json.Serialize(data));
  var lines=new List<string>{"Local time,ID,Port,Probe,Success,Measured,Unknown,No reply or failure %,Median ms,P95 ms"};
  foreach(var run in data.runs)foreach(var r in run.rows)foreach(string k in new[]{"ICMP","TCP"}){
   Sample m=k=="ICMP"?r.ping:r.tcp;
   lines.Add(String.Format(CultureInfo.InvariantCulture,"{0},{1},{2},{3},{4},{5},{6},{7},{8},{9}",run.at,r.target,r.port,k,m.ok,m.n,m.unknown,m.n==0?"":(100.0*(m.n-m.ok)/m.n).ToString("F1",CultureInfo.InvariantCulture),m.median,m.p95));
  }
  Write(Path.Combine(dir,"summary.csv"),String.Join(Environment.NewLine,lines));
 }
 public static Session Resume(string file){
  if(new FileInfo(file).Length>2000000)throw new FormatException();
  var s=new JavaScriptSerializer().Deserialize<Session>(File.ReadAllText(file));
  var d=s.data;
  if(d.schema!="vfg-2"||!(d.scope=="buy"||d.scope=="host")||d.plan.Count<1||d.plan.Count>84||d.runs.Count+d.missed.Count>d.plan.Count)throw new FormatException();
  Create(String.Join(" ",s.hosts),null,1,d.count,d.scope,DateTime.Now);
  foreach(string h in s.hosts)Port(h);
  foreach(string t in d.plan)DateTimeOffset.ParseExact(t,"yyyy-MM-dd'T'HH:mm:sszzz",CultureInfo.InvariantCulture);
  foreach(var r in d.runs){
   DateTimeOffset.ParseExact(r.at,"yyyy-MM-dd'T'HH:mm:sszzz",CultureInfo.InvariantCulture);
   if(!d.plan.Contains(r.slot)||r.rows.Length!=s.hosts.Length)throw new FormatException();
   for(int i=0;i<r.rows.Length;i++)if(r.rows[i].target!=((char)('A'+i)).ToString()||r.rows[i].port!=Port(s.hosts[i]))throw new FormatException();
  }
  return s;
 }
}
public class FieldForm:Form {
 TextBox hosts=new TextBox(),times=new TextBox(),log=new TextBox();
 NumericUpDown days=new NumericUpDown(),count=new NumericUpDown();
 ComboBox scope=new ComboBox();
 Button now=new Button(),schedule=new Button(),resume=new Button(),stop=new Button(),open=new Button();
 CancellationTokenSource cancel;string folder;
 T Place<T>(T c,string text,int x,int y,int w,int h) where T:Control{
  c.Text=text;c.SetBounds(x,y,w,h);Controls.Add(c);return c;
 }
 void LabelAt(string s,int y){Place(new Label(),s,24,y,690,26);}
 public FieldForm(){
  Text="VPS Field Guide 4.0";Font=new Font("Microsoft YaHei UI",10);BackColor=Color.FromArgb(16,24,23);ForeColor=Color.FromArgb(239,245,241);
  AutoScaleMode=AutoScaleMode.Dpi;AutoScroll=true;ClientSize=new Size(740,665);StartPosition=FormStartPosition.CenterScreen;
  Place(new Label(),"VPS Field Guide    /    线路实测",24,18,450,40).Font=new Font(Font.FontFamily,17,FontStyle.Bold);
  var week=Place(new Button(),"首周观察  /  First week",484,12,220,40);
  week.Click+=(o,e)=>{using(var form=new WeekForm())form.ShowDialog(this);};
  Place(scope,"",24,66,680,32);scope.DropDownStyle=ComboBoxStyle.DropDownList;
  scope.Items.AddRange(new object[]{"买前对比 · Compare up to 6 permitted targets","到手复测 · Test ONE purchased server"});scope.SelectedIndex=0;
  LabelAt("每行一个获准地址，默认端口 443。One per line, e.g. host.example@443. No passwords.",109);
  Place(hosts,"",24,138,680,76);hosts.Multiline=true;hosts.Height=76;hosts.ScrollBars=ScrollBars.Vertical;
  Place(new Label(),"本机时刻 / Local times",24,228,350,26);
  Place(new Label(),"天数 / Days",396,228,120,26);
  Place(new Label(),"每轮次数 / Attempts",537,228,170,26);
  Place(times,"11:00,16:00,20:30",24,256,352,32);
  Place(days,"",396,256,120,32);days.Minimum=1;days.Maximum=7;days.Value=2;
  Place(count,"",537,256,167,32);count.Minimum=1;count.Maximum=120;count.Value=30;
  Place(now,"立即测试 / Now",24,304,160,42);
  Place(schedule,"定时 / Schedule",196,304,160,42);
  Place(resume,"续测 / Resume",368,304,160,42);
  Place(stop,"暂停 / Pause",540,304,164,42);stop.Enabled=false;
  LabelAt("保持窗口开启、电脑唤醒。Keep awake. Reopen your own private-session.json to resume.",361);
  LabelAt("只导入 measurements.json。Private session contains addresses. Do not share it.",387);
  Place(log,"",24,422,680,150);log.Multiline=true;log.Height=150;log.ReadOnly=true;log.ScrollBars=ScrollBars.Vertical;
  Place(open,"打开结果文件夹 / Open results",24,590,300,42);open.Enabled=false;
  foreach(var input in new Control[]{hosts,times,days,count,scope,log}) {
   input.BackColor=Color.FromArgb(32,49,44);input.ForeColor=ForeColor;
  }
  foreach(var button in new[]{now,schedule,resume,stop,open,week}) {
   button.FlatStyle=FlatStyle.Flat;
   button.FlatAppearance.BorderColor=Color.FromArgb(67,94,83);
   button.ForeColor=BackColor;
   button.BackColor=button==now?Color.FromArgb(189,254,136):Color.FromArgb(213,230,221);
  }
  open.Click+=(o,e)=>Process.Start("explorer.exe","\""+folder+"\"");
  now.Click+=(o,e)=>Start(false,false);schedule.Click+=(o,e)=>Start(true,false);resume.Click+=(o,e)=>Start(false,true);
  stop.Click+=(o,e)=>cancel.Cancel();
  FormClosing+=(o,e)=>{if(stop.Enabled){cancel.Cancel();e.Cancel=true;}};
 }
 async void Start(bool timed,bool restore){
  try{
   Session s;
   if(restore){
    using(var dialog=new OpenFileDialog{Filter="Own session|private-session.json"}){
     if(dialog.ShowDialog()!=DialogResult.OK)return;
     s=Session.Resume(dialog.FileName);
     if(MessageBox.Show("确认是自己的任务并继续测试？ Resume your own targets?\n"+String.Join("\n",s.hosts)+"\n"+s.Next(),"Resume",MessageBoxButtons.YesNo)!=DialogResult.Yes)return;
     // Resume into a new directory. Never overwrite files alongside an imported session.
     hosts.Text=String.Join(Environment.NewLine,s.hosts);scope.SelectedIndex=s.data.scope=="buy"?0:1;
    }
   }else s=Session.Create(hosts.Text,timed?times.Text:null,(int)days.Value,(int)count.Value,scope.SelectedIndex==0?"buy":"host",DateTime.Now);
   folder=Directory.CreateDirectory(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"VPS Field Guide",DateTime.Now.ToString("yyyyMMdd-HHmmss-fff"))).FullName;
   cancel=new CancellationTokenSource();var token=cancel.Token;
   now.Enabled=schedule.Enabled=resume.Enabled=hosts.Enabled=times.Enabled=count.Enabled=scope.Enabled=days.Enabled=false;stop.Enabled=open.Enabled=true;
   s.Save(folder);
   while(s.Next()!=null){
    token.ThrowIfCancellationRequested();
    log.Text=folder+"\r\n"+DateTime.Now.ToString("F")+"\r\n下一轮 / Next "+s.Next()+"\r\n已保存 / Saved "+s.data.runs.Count+"    错过 / Missed "+s.data.missed.Count;
    if(DateTimeOffset.Parse(s.Next(),CultureInfo.InvariantCulture)>DateTimeOffset.Now){await Task.Delay(1000,token);continue;}
    await Task.Run(()=>s.Tick(DateTimeOffset.Now,token));s.Save(folder);
   }
   log.Text="完成 / Finished    已保存 / Saved "+s.data.runs.Count+"    错过 / Missed "+s.data.missed.Count+"\r\n"+folder+"\r\nOpen summary.csv or import measurements.json on the website.";
  }catch(OperationCanceledException){log.AppendText("\r\n已暂停 / Paused. Use Resume with private-session.json.");}
  catch(Exception e){MessageBox.Show("检查地址、端口、时间、文件和写入权限。Check input, file or permissions.\n"+e.GetType().Name);}
  finally{stop.Enabled=false;now.Enabled=schedule.Enabled=resume.Enabled=hosts.Enabled=times.Enabled=count.Enabled=scope.Enabled=days.Enabled=true;}
 }
 [STAThread] public static int Main(string[] args){
  Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
  if(args.Length==1&&args[0]=="--preview-week"){
   using(var w=new WeekForm()){
    w.ShowInTaskbar=false;w.Opacity=0;w.StartPosition=FormStartPosition.Manual;w.Location=new Point(-30000,-30000);w.Show();w.Refresh();Application.DoEvents();
    using(var b=new Bitmap(w.Width,w.Height)){w.DrawToBitmap(b,new Rectangle(0,0,b.Width,b.Height));b.Save("windows-week.png",System.Drawing.Imaging.ImageFormat.Png);}
   }
   return 0;
  }
  using(var form=new FieldForm()){
   if(args.Length==1&&args[0]=="--preview"){
    form.hosts.Text="a.example@443\r\nb.example@8443";
    form.ShowInTaskbar=false;form.Opacity=0;form.StartPosition=FormStartPosition.Manual;form.Location=new Point(-30000,-30000);form.Show();form.Refresh();Application.DoEvents();
    using(var b=new Bitmap(form.Width,form.Height)){form.DrawToBitmap(b,new Rectangle(0,0,b.Width,b.Height));b.Save("windows-guide.png",System.Drawing.Imaging.ImageFormat.Png);}
    return 0;
   }
   Application.Run(form);
  }
  return 0;
 }
}
