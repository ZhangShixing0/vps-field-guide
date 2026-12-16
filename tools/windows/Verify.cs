using System;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Threading;
class Verify {
 static void Check(bool ok){if(!ok)throw new Exception("Unexpected result");}
 static void Main(){
 var l=new TcpListener(IPAddress.Loopback,0);l.Start();
 var t=DateTime.Now;var target="127.0.0.1@"+((IPEndPoint)l.LocalEndpoint).Port;
 var s=Session.Create(target,null,1,2,"host",t);
 var clock=new DateTimeOffset(2026,1,2,6,0,0,TimeSpan.Zero);
 var week=new WeekRun(target,"","",7,1,true,clock);
 Check(week.Slots==10080 && week.Tick(clock) && !week.Tick(clock.AddSeconds(49)));
 Check(week.Rows[0].Tcp>=0 && week.Rows[0].Router==-2);
 Check(week.Tick(clock.AddMinutes(5),()=>new WeekRun.Point{Ping=-1,Tcp=1111,Router=2,Control=10}));
 Check(week.Gaps==4 && !week.Tick(clock.AddDays(7)) && week.Gaps==10078);
 Check(WeekRun.Band(14)==0 && WeekRun.Band(17)==2 && WeekRun.Band(19)==1 && WeekRun.Band(23)==2);
 bool rejected=false;
 try{new WeekRun(target,"127.0.0.1","",7,1,true,clock);}catch(FormatException){rejected=true;}
 Check(rejected);
 var once=new WeekRun(target,"","",0,5,false,clock);
 Check(once.Tick(clock) && !once.Tick(clock.AddMinutes(2)));
 s.Tick(t,CancellationToken.None);l.Stop();
 var r=s.data.runs[0].rows[0];Check(r.tcp.ok==2&&r.ping.ok==2&&s.Next()==null);
 var dir=Directory.CreateDirectory(Path.Combine(Path.GetTempPath(),"vfg-"+Guid.NewGuid())).FullName;
 week.Save(dir,false,clock.AddDays(7));week.Save(dir,true,clock.AddDays(7));
 var html=File.ReadAllText(Path.Combine(dir,"week.html"));
 var csv=File.ReadAllLines(Path.Combine(dir,"samples.csv"));
 Check(html.Contains("2/10080") && html.Contains("2/1260") && html.Contains("0/1680"));
 Check(!html.Contains("127.0.0.1") && !html.Contains("http-equiv") && !html.Contains("http:"));
 Check(csv.Length==3 && !String.Join("",csv).Contains("127.0.0.1"));
 var trend=new WeekRun(target,"","",7,5,true,clock);
 Check(trend.Slots==2016);
 Check(trend.Tick(clock,()=>new WeekRun.Point{Ping=-2,Tcp=-1,Router=-2,Control=-2}));
 Check(trend.Report(true,clock).Contains("Stopped"));
 Console.WriteLine("PASS week schedule, controls, privacy, stop, gaps, hourly groups and loopback.");
 var future=t.AddHours(1);s.data.plan.Add(Session.Stamp(future));s.Save(dir);
 Check(!File.ReadAllText(Path.Combine(dir,"measurements.json")).Contains("127.0.0.1"));
 var line=File.ReadAllText(Path.Combine(dir,"report.html"));
 Check(!line.Contains("127.0.0.1") && !line.Contains("__FIELD_DATA__") && line.Contains("\"kind\":\"line\""));
 var copy=Session.Resume(Path.Combine(dir,"private-session.json"));
 Check(copy.Next()==Session.Stamp(future));copy.Tick(future.AddMinutes(6),CancellationToken.None);
 Check(copy.data.missed.Count==1&&copy.data.runs.Count==1);
 var daily=Session.Create(target,"11:00,16:00,20:30",2,1,"buy",t);
 Check(daily.data.plan.Count==6);
 var closed=Session.Create(target,null,1,1,"host",t);closed.Tick(t,CancellationToken.None);
 Check(closed.data.runs[0].rows[0].tcp.ok==0);
 Console.WriteLine("PASS Windows loopback, closed port, scheduling, resume, missed slot and privacy. "+dir);
 }
}
