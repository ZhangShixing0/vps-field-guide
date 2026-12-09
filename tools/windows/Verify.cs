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
 s.Tick(t,CancellationToken.None);l.Stop();
 var r=s.data.runs[0].rows[0];Check(r.tcp.ok==2&&r.ping.ok==2&&s.Next()==null);
 var dir=Directory.CreateDirectory(Path.Combine(Path.GetTempPath(),"vfg-"+Guid.NewGuid())).FullName;
 var future=t.AddHours(1);s.data.plan.Add(Session.Stamp(future));s.Save(dir);
 Check(!File.ReadAllText(Path.Combine(dir,"measurements.json")).Contains("127.0.0.1"));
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
