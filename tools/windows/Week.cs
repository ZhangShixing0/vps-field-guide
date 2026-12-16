// Built into FieldProbe.exe. Only the four measurement values and timestamps go to disk.
using System;
using System.IO;
using System.Text;
using System.Net;
using System.Linq;
using System.Globalization;
using System.Threading.Tasks;
using System.Collections.Generic;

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

    internal static IPAddress Address(string raw, bool optional) {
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
    public bool English;
    static object Group(string name,int due,List<Point> rows) {
        var tcp=Sample.From(rows.Select(r=>r.Tcp).ToList());
        var paired=rows.Where(r=>r.Ping==-1&&r.Router!=-2&&r.Control!=-2).ToList();
        return new {
            name, planned=due, recorded=rows.Count, coverage=rows.Count+"/"+due,
            tcp, ping=Sample.From(rows.Select(r=>r.Ping).ToList()),
            router=Sample.From(rows.Select(r=>r.Router).ToList()),
            control=Sample.From(rows.Select(r=>r.Control).ToList()),
            slow=rows.Count(r=>r.Tcp>1000),paired=paired.Count,alone=paired.Count(r=>r.Router>=0&&r.Control>=0)
        };
    }
    public string Report(bool stopped, DateTimeOffset updated) {
        var groups=new SortedDictionary<string,List<Point>>();
        var sizes=new Dictionary<string,int>();
        var bySlot=Rows.ToDictionary(r=>r.Slot);
        for(int i=0;i<Due;i++){
            var when=Wall(Start.AddMinutes(i*Step));
            string band=Band(when.Hour).ToString(CultureInfo.InvariantCulture);
            string date=when.ToString("yyyy-MM-dd",CultureInfo.InvariantCulture);
            foreach(string key in new[]{band,date+"/"+band}){
                if(!groups.ContainsKey(key)){groups[key]=new List<Point>();sizes[key]=0;}
                sizes[key]++;
                Point row;
                if(bySlot.TryGetValue(i,out row))groups[key].Add(row);
            }
        }
        bool live=!stopped&&Due<Slots;
        return LocalReport.Render(new {
            kind="week",en=English,state=live?"running":Due==Slots?"done":"stopped",
            start=Wall(Start).ToString("o",CultureInfo.InvariantCulture),
            updated=Wall(updated).ToString("o",CultureInfo.InvariantCulture),
            step=Step,slots=Slots,all=Group("all",Due,Rows),
            groups=groups.Select(kv=>Group(kv.Key,sizes[kv.Key],kv.Value)).ToArray()
        },live);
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
