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
 public void Save(string dir,bool english=false){
  var json=new JavaScriptSerializer();
  Write(Path.Combine(dir,"private-session.json"),json.Serialize(this));
  Write(Path.Combine(dir,"measurements.json"),json.Serialize(data));
  var lines=new List<string>{"Local time,ID,Port,Probe,Success,Measured,Unknown,No reply or failure %,Median ms,P95 ms"};
  foreach(var run in data.runs)foreach(var r in run.rows)foreach(string k in new[]{"ICMP","TCP"}){
   Sample m=k=="ICMP"?r.ping:r.tcp;
   lines.Add(String.Format(CultureInfo.InvariantCulture,"{0},{1},{2},{3},{4},{5},{6},{7},{8},{9}",run.at,r.target,r.port,k,m.ok,m.n,m.unknown,m.n==0?"":(100.0*(m.n-m.ok)/m.n).ToString("F1",CultureInfo.InvariantCulture),m.median,m.p95));
  }
  Write(Path.Combine(dir,"summary.csv"),String.Join(Environment.NewLine,lines));
  Write(Path.Combine(dir,"report.html"),LocalReport.Line(data,english));
 }
 public static Session Resume(string file){
  if(new FileInfo(file).Length>2000000)throw new FormatException();
  var s=new JavaScriptSerializer().Deserialize<Session>(File.ReadAllText(file));
  var d=s.data;
  if(d.schema!="vfg-2"||!(d.scope=="buy"||d.scope=="host")||d.plan.Count<1||d.plan.Count>84||d.runs.Count+d.missed.Count>d.plan.Count)throw new FormatException();
  Create(String.Join(" ",s.hosts),null,1,d.count,d.scope,DateTime.Now);
  foreach(string h in s.hosts)Port(h);
  foreach(string t in d.plan)DateTimeOffset.ParseExact(t,"yyyy-MM-dd'T'HH:mm:sszzz",CultureInfo.InvariantCulture);
  if(d.plan.Distinct().Count()!=d.plan.Count || d.missed.Any(t=>!d.plan.Contains(t)) ||
     d.missed.Concat(d.runs.Select(r=>r.slot)).Distinct().Count()!=d.missed.Count+d.runs.Count)throw new FormatException();
  foreach(var r in d.runs){
   DateTimeOffset.ParseExact(r.at,"yyyy-MM-dd'T'HH:mm:sszzz",CultureInfo.InvariantCulture);
   if(!d.plan.Contains(r.slot)||r.rows.Length!=s.hosts.Length)throw new FormatException();
   foreach(var row in r.rows){
    if(!new[]{"v4","v6","dns-error"}.Contains(row.family))throw new FormatException();
    foreach(var m in new[]{row.ping,row.tcp})
     if(m==null||m.n<0||m.unknown<0||m.ok<0||m.ok>m.n||m.n>d.count||m.unknown!=d.count-m.n)throw new FormatException();
   }
   for(int i=0;i<r.rows.Length;i++)if(r.rows[i].target!=((char)('A'+i)).ToString()||r.rows[i].port!=Port(s.hosts[i]))throw new FormatException();
  }
  return s;
 }
}
