using System;
using System.IO;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Diagnostics;
using System.Globalization;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;

public sealed class FieldForm:Form {
    sealed class Surface:Panel {
        public Surface(){DoubleBuffered=true;BackColor=WeekInk.Paper;}
    }
    readonly Surface page=new Surface();
    readonly WeekInput hosts=new WeekInput(456,92),times=new WeekInput(298),days=new WeekInput(142),count=new WeekInput(142);
    readonly WeekChoice scope=new WeekChoice(456,44,2),when=new WeekChoice(298,44,2),language=new WeekChoice(128,36,2);
    readonly WeekAction start=new WeekAction(), resume=new WeekAction(), open=new WeekAction(),
        view=new WeekAction(), week=new WeekAction(), pause=new WeekAction();
    readonly string root;
    CancellationTokenSource cancel;
    bool updating, closing, saved;
    int total, completed, missed;
    string folder, problem, next;
    enum Phase { Idle, Waiting, Sampling, Finished, Paused }
    Phase phase;
    bool English { get{return language.Index==1;} }
    bool Buying { get{return scope.Index==0;} }
    bool Timed { get{return when.Index==1;} }
    int Extra { get{return Timed?86:0;} }
    bool Running { get{return cancel!=null;} }
    string T(string zh,string en){return English?en:zh;}
    protected override bool ShowWithoutActivation {get{return !ShowInTaskbar&&Opacity==0;}}
    internal FieldForm(bool english,string output=null){
        root=output??Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"VPS Field Guide");
        AutoScaleMode=AutoScaleMode.None;StartPosition=FormStartPosition.CenterScreen;
        FormBorderStyle=FormBorderStyle.FixedSingle;MaximizeBox=false;ShowIcon=false;
        BackColor=WeekInk.Paper;Controls.Add(page);
        var controls=new Control[]{scope,hosts,when,count,times,days,start,pause,view,open,resume,week,language};
        for(int i=0;i<controls.Length;i++){controls[i].TabIndex=i;page.Controls.Add(controls[i]);}
        scope.Location=new Point(32,151);hosts.Location=new Point(32,237);
        when.Location=new Point(32,399);count.Location=new Point(346,399);
        times.Location=new Point(32,485);days.Location=new Point(346,485);
        week.SetBounds(534,33,140,36);language.Location=new Point(692,33);
        language.Names("中文","EN");language.Index=english?1:0;language.AccessibleName="语言 / Language";
        times.Edit.Text="11:00,16:00,20:30";times.Edit.MaxLength=512;
        days.Edit.Text="2";count.Edit.Text="30";
        foreach(var field in new[]{hosts,count,times,days})field.Edit.TextChanged+=(o,e)=>Changed();
        scope.Selected+=(o,e)=>Changed();
        when.Selected+=(o,e)=>{if(!updating){ResizePage();Changed();}};
        language.Selected+=(o,e)=>Copy();
        week.Click+=(o,e)=>{using(var w=new WeekForm(English))w.ShowDialog(this);};
        resume.Click+=(o,e)=>ResumeFile();
        open.Click+=(o,e)=>OpenOutput(false);
        view.Click+=(o,e)=>OpenOutput(true);
        start.Click+=(o,e)=>{var s=Prepare();if(s!=null)Start(s);};
        pause.Click+=(o,e)=>{if(Running){pause.Enabled=false;cancel.Cancel();Copy();}};
        FormClosing+=(o,e)=>{if(Running){e.Cancel=true;closing=true;cancel.Cancel();}};
        page.Paint+=PaintPage;
        ResizePage();Copy();
    }
    void ResizePage(){
        int height=558+Extra;
        var screen=Screen.FromControl(this).WorkingArea;
        int limit=Math.Min(height,Math.Max(260,screen.Height-56));
        SuspendLayout();AutoScroll=false;
        page.Size=new Size(852,height);
        ClientSize=new Size(Math.Min(852+(limit<height?SystemInformation.VerticalScrollBarWidth:0),screen.Width-20),limit);
        times.Visible=days.Visible=Timed;AutoScroll=true;ResumeLayout(true);
        if(Visible && Bottom>screen.Bottom)Top=Math.Max(screen.Top,screen.Bottom-Height);
    }
    void Changed(){
        if(updating||Running)return;
        phase=Phase.Idle;problem=null;saved=false;
        foreach(var field in new[]{hosts,count,times,days}){field.Invalid=false;field.Invalidate();}
        Copy();
    }
    void Copy(){
        Text=T("线路实测","Connection checks")+"   ·   VPS Field Guide";
        scope.AccessibleName=T("你想测什么？","What are you checking?");
        scope.Names(T("买前对比","Compare offers"),T("已购 VPS","My VPS"));
        when.AccessibleName=T("检测时间","When to test");
        when.Names(T("现在测","Now"),T("定时测","Schedule"));
        hosts.NameAndHint(Buying?T("商家提供的测试地址","Provider test addresses"):T("自己的 VPS 地址","Your VPS address"),
            Buying?T("例如 a.example@443","e.g. a.example@443"):T("例如 192.0.2.1@443","e.g. 192.0.2.1@443"));
        count.NameAndHint(T("每轮次数","Tests per round"),"1–120");
        times.NameAndHint(T("电脑本地时间","Computer local time"),"11:00,16:00,20:30");
        days.NameAndHint(T("连续天数","Days"),"1–7");
        foreach(var field in new[]{hosts,count,times,days}){
            field.Edit.ReadOnly=Running;field.Edit.TabStop=!Running;
            field.Edit.ForeColor=Running?WeekInk.Hint:WeekInk.White;
        }
        scope.Enabled=when.Enabled=week.Enabled=!Running;
        week.Text=T("首周观察","First week");
        int y=490+Extra;
        start.SetBounds(648,y,172,44);pause.SetBounds(648,y,172,44);
        resume.SetBounds(27,y,218,44);open.SetBounds(27,y,220,44);view.SetBounds(460,y,172,44);
        resume.Link=true;resume.Text=T("继续上次检测","Resume from file");resume.Symbol="folder";
        open.Symbol="folder";open.Link=true;open.Text=T("打开结果文件夹","Open results folder");
        start.Text=Timed?T("启动定时检测","Start schedule"):T("开始测试","Run test");
        start.Symbol="test";start.Primary=!saved;
        pause.Danger=true;pause.Symbol="stop";
        pause.Text=Running&&cancel.IsCancellationRequested?T("正在暂停","Pausing"):T("暂停检测","Pause");
        view.Primary=true;view.Text=T("查看报告","View report");
        resume.Visible=!Running&&!saved;open.Visible=saved;view.Visible=saved;
        start.Visible=!Running;pause.Visible=Running;
        if(saved&&!Running){
            resume.SetBounds(254,y,200,44);resume.Visible=true;
        }
        page.AccessibleName=Heading();page.AccessibleDescription=Tip();
        page.Invalidate(true);
    }
    string Heading(){
        if(problem!=null)return problem=="write"||problem=="open"?T("文件访问失败","File unavailable"):T("请检查输入","Check your input");
        switch(phase){
            case Phase.Waiting:return T("等待下一轮","Waiting for next round");
            case Phase.Sampling:return T("正在检测","Checking connection");
            case Phase.Paused:return T("已暂停","Paused");
            case Phase.Finished:return missed==0?T("检测完成","Checks complete"):T("检测结束，有缺测","Finished with gaps");
            default:return T("本次计划","Your plan");
        }
    }
    string Tip(){
        switch(problem){
            case "targets":return Buying?T("填 1 到 6 个获准的地址，每行一个。例如 a.example@443。","Enter 1 to 6 authorized addresses, one per line. Try the format a.example@443."):T("只填一台已购 VPS 的地址。例如 192.0.2.1@443。","Enter one authorized VPS address, such as 192.0.2.1@443.");
            case "count":return T("每轮可测 1 到 120 次。初次测试可以先填 1。","Enter 1 to 120 tests per round. Try 1 for a quick check.");
            case "days":return T("请填写 1 到 7 天。","Enter a duration of 1 to 7 days.");
            case "times":return T("用英文逗号分隔 24 小时制时间，例如 16:00,20:30。总计最多 84 轮。","Enter 24-hour times, e.g. 16:00,20:30. Up to 84 rounds.");
            case "file":return T("请选择自己的 private-session.json。已结束的计划请新建一轮。","Choose your own private-session.json. Completed plans need a new test.");
            case "write":return T("检测已中断。请检查磁盘空间、文件和写入权限。","Check interrupted. Check storage and write access.");
            case "open":return T("请从本机 VPS Field Guide 文件夹打开 report.html。","Open report.html from your local VPS Field Guide folder.");
        }
        switch(phase){
            case Phase.Waiting:return T("保持电脑唤醒并联网。可以最小化窗口。","Keep this PC awake and online. You can minimize this window.");
            case Phase.Sampling:return T("正在测试 TCP 端口和 Ping。只统计完成的轮次。","Checking TCP and Ping. Only complete rounds are saved.");
            case Phase.Paused:return T("点「继续上次检测」，选自己的 private-session.json。","Use Resume from file and select your private-session.json.");
            case Phase.Finished:return T("点「查看报告」读结果。要继续在线验收，只导入 measurements.json。","View the report here. Import only measurements.json for online review.");
            default:return Timed?T("过了的时刻从明天开始。请保持电脑唤醒、联网。","Past times begin tomorrow. Keep your PC awake and online."):
                T("先确认能连上。想比较白天和晚上，再选「定时测」。","Check connectivity first. Use Schedule to compare different times of day.");
        }
    }
    string[] Targets(){
        return hosts.Edit.Text.Split(new[]{' ','\n','\r','\t',',','，'},StringSplitOptions.RemoveEmptyEntries);
    }
    void PaintPage(object sender,PaintEventArgs e){
        var g=e.Graphics;g.SmoothingMode=SmoothingMode.AntiAlias;
        var flags=TextFormatFlags.VerticalCenter|TextFormatFlags.NoPadding|TextFormatFlags.SingleLine;
        Action<string,int,int,int,Font,Color> label=(s,x,y,w,f,c)=>TextRenderer.DrawText(g,s,f,new Rectangle(x,y,w,24),c,flags);
        Action<string,int,int,int> field=(s,x,y,w)=>label(s,x,y,w,WeekInk.Strong,WeekInk.White);
        WeekInk.Messenger(g,33,26);
        TextRenderer.DrawText(g,T("线路实测","Connection checks"),WeekInk.Title,new Rectangle(104,15,408,42),WeekInk.White,flags);
        label(T("从这台电脑测试连接。只填获准的地址，无需密码。","Check an authorized address from this PC. No password."),105,55,424,WeekInk.Base,WeekInk.Hint);
        using(var pen=new Pen(WeekInk.Line)){
            g.DrawLine(pen,32,100,820,100);g.DrawLine(pen,32,466+Extra,820,466+Extra);
        }
        field(scope.AccessibleName,32,120,400);field(hosts.Edit.AccessibleName,32,207,456);
        label(Buying?T("每行一个，最多 6 个。省略端口时默认用 443。","One per line, up to 6. The default port is 443."):
            T("只填一个地址。用 @ 指定 TCP 端口，默认 443。","One address. Add @port to change the default TCP port 443."),32,333,456,WeekInk.Small,WeekInk.Hint);
        field(when.AccessibleName,32,368,295);field(count.Edit.AccessibleName,346,368,148);
        if(Timed){field(times.Edit.AccessibleName,32,454,298);field(days.Edit.AccessibleName,346,454,150);}
        WeekInk.Round(g,new Rectangle(520,123,300,319+Extra),14,WeekInk.Panel,WeekInk.Line);
        WeekInk.Route(g,519,126+Extra/4);
        int top=246+Extra/2;
        label(Heading(),541,top,254,WeekInk.Strong,problem==null?WeekInk.Teal:WeekInk.Amber);
        using(var rule=new Pen(WeekInk.Line))g.DrawLine(rule,541,top+33,799,top+33);
        Action<int,string,string> row=(idx,key,value)=>{
            int y=top+42+idx*29;
            label(key,541,y,123,WeekInk.Base,WeekInk.Hint);
            TextRenderer.DrawText(g,value,WeekInk.Strong,new Rectangle(658,y,141,24),WeekInk.White,flags|TextFormatFlags.Right);
        };
        if(phase==Phase.Idle){
            int n,d;
            bool valid=Int32.TryParse(count.Edit.Text,out n)&&n>=1&&n<=120;
            int rounds=1;
            if(Timed){
                try{
                    if(!Int32.TryParse(days.Edit.Text,out d))throw new FormatException();
                    rounds=Session.Create("preview.example",times.Edit.Text.Replace('，',','),d,1,"buy",DateTime.Now).data.plan.Count;
                }catch(FormatException){rounds=0;}
            }
            row(0,T("检测目标","Targets"),Targets().Length==0?T("待填写","Not set"):Targets().Length.ToString());
            row(1,T("检测轮次","Rounds"),rounds==0?"—":rounds.ToString());
            row(2,T("每个目标","Per target"),valid&&rounds>0?(n*rounds)+T(" 次"," tests"):"—");
        }else{
            row(0,T("已测 / 计划","Done / planned"),completed+" / "+total);
            row(1,T("错过轮次","Missed rounds"),missed.ToString());
            row(2,T("下次检测","Next check"),next??"—");
        }
        TextRenderer.DrawText(g,Tip(),WeekInk.Small,new Rectangle(541,top+136,258,55+Extra/2),
            problem==null?WeekInk.Hint:WeekInk.Amber,TextFormatFlags.WordBreak|TextFormatFlags.NoPadding);
    }
    void Reject(string reason,WeekInput field){
        problem=reason;field.Invalid=true;field.Edit.Focus();field.Edit.SelectAll();Copy();
    }
    Session Prepare(){
        int attempts,duration=1;
        if(!Int32.TryParse(count.Edit.Text,out attempts)||attempts<1||attempts>120){Reject("count",count);return null;}
        if(Timed&&(!Int32.TryParse(days.Edit.Text,out duration)||duration<1||duration>7)){Reject("days",days);return null;}
        var input=String.Join("\n",Targets());
        try{Session.Create(input,null,1,1,Buying?"buy":"host",DateTime.Now);}
        catch(FormatException){Reject("targets",hosts);return null;}
        try{return Session.Create(input,Timed?times.Edit.Text.Replace('，',','):null,duration,attempts,Buying?"buy":"host",DateTime.Now);}
        catch(FormatException){Reject("times",times);return null;}
    }
    void ResumeFile(){
        using(var dialog=new OpenFileDialog{Filter=T("自己的续测文件","Your session")+"|private-session.json"}){
            if(dialog.ShowDialog(this)!=DialogResult.OK)return;
            try{
                var s=Session.Resume(dialog.FileName);
                if(s.Next()==null)throw new FormatException();
                if(MessageBox.Show(this,T("请确认这些是你获准测试的地址，再继续原计划。","Resume this saved plan only for authorized addresses.")+
                    "\n\n"+String.Join("\n",s.hosts)+"\n\n"+s.Next(),T("继续检测","Resume checks"),MessageBoxButtons.YesNo,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2)!=DialogResult.Yes)return;
                updating=true;
                hosts.Edit.Text=String.Join(Environment.NewLine,s.hosts);
                count.Edit.Text=s.data.count.ToString();scope.Index=s.data.scope=="buy"?0:1;
                when.Index=1;
                var starts=s.data.plan.Select(t=>t.Substring(11,5)).Distinct().ToArray();
                times.Edit.Text=String.Join(",",starts);
                days.Edit.Text=((s.data.plan.Count+starts.Length-1)/starts.Length).ToString();
                updating=false;ResizePage();Start(s);
            }catch(Exception){updating=false;problem="file";Copy();}
        }
    }
    void OpenOutput(bool html){
        try{
            if(html)Process.Start(new ProcessStartInfo(Path.Combine(folder,"report.html")){UseShellExecute=true});
            else Process.Start("explorer.exe","\""+folder+"\"");
        }catch{problem="open";Copy();}
    }
    void Sync(Session s){
        total=s.data.plan.Count;completed=s.data.runs.Count;missed=s.data.missed.Count;
        var stamp=s.Next();
        next=stamp==null?null:DateTimeOffset.Parse(stamp,CultureInfo.InvariantCulture).LocalDateTime.ToString("MM-dd HH:mm");
        Copy();
    }
    async void Start(Session s){
        if(Running)return;
        saved=false;problem=null;
        try{
            cancel=new CancellationTokenSource();
            var token=cancel.Token;
            pause.Enabled=true;
            folder=Directory.CreateDirectory(Path.Combine(root,DateTime.Now.ToString("yyyyMMdd-HHmmss-fff")+"-"+Guid.NewGuid().ToString("N").Substring(0,6))).FullName;
            s.Save(folder,English);saved=true;
            while(s.Next()!=null){
                token.ThrowIfCancellationRequested();
                var delay=DateTimeOffset.Parse(s.Next(),CultureInfo.InvariantCulture)-DateTimeOffset.Now;
                phase=delay.TotalMilliseconds>0?Phase.Waiting:Phase.Sampling;
                Sync(s);
                if(delay.TotalMilliseconds>0){
                    await Task.Delay((int)Math.Max(1,Math.Min(10000,delay.TotalMilliseconds)),token);continue;
                }
                await Task.Run(()=>s.Tick(DateTimeOffset.Now,token));
                s.Save(folder,English);
            }
            phase=Phase.Finished;
        }catch(OperationCanceledException){phase=Phase.Paused;}
        catch(Exception){phase=Phase.Idle;problem="write";}
        finally{
            if(cancel!=null){cancel.Dispose();cancel=null;}
            Sync(s);
            if(closing)Close();
        }
    }
    static void Preview(bool english,bool scheduled){
        using(var form=new FieldForm(english)){
            form.ShowInTaskbar=false;form.Opacity=0;form.StartPosition=FormStartPosition.Manual;form.Location=new Point(-30000,-30000);
            if(scheduled){form.hosts.Edit.Text="a.example@443\r\nb.example@8443";form.when.Index=1;}
            form.Show();form.ActiveControl=null;form.Refresh();Application.DoEvents();
            using(var b=new Bitmap(form.Width,form.Height)){
                form.DrawToBitmap(b,new Rectangle(0,0,b.Width,b.Height));
                b.Save("windows-"+(scheduled?"schedule":"guide")+(english?".en":"")+".png",System.Drawing.Imaging.ImageFormat.Png);
            }
        }
    }
    [STAThread] public static int Main(string[] args){
        Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
        if(args.Length==1&&args[0]=="--preview-week"){WeekForm.Preview(false);WeekForm.Preview(true);return 0;}
        if(args.Length==1&&args[0]=="--preview"){foreach(bool en in new[]{false,true}){Preview(en,false);Preview(en,true);}return 0;}
        using(var form=new FieldForm(CultureInfo.CurrentUICulture.TwoLetterISOLanguageName!="zh"))Application.Run(form);
        return 0;
    }
}
