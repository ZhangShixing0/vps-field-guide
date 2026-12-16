// WinForms presentation for first-week checks. Probing and persistence live in WeekRun.
using System;
using System.IO;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Globalization;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;

internal static class WeekInk {
    public static Color Hex(int color) { return Color.FromArgb(255,Color.FromArgb(color)); }
    public static readonly Color Paper=Hex(0x101A20), Panel=Hex(0x16262D), Box=Hex(0x0B141A),
        Line=Hex(0x31434B), Border=Hex(0x40545D), White=Hex(0xF0F6F6), Hint=Hex(0xACC1C8),
        Teal=Hex(0x69E3C1), Dark=Hex(0x07271E), Chosen=Hex(0x1A423E), Amber=Hex(0xFFB478);
    public static readonly Font Base=new Font("Microsoft YaHei UI",14,GraphicsUnit.Pixel),
        Strong=new Font("Microsoft YaHei UI",14,FontStyle.Bold,GraphicsUnit.Pixel),
        Small=new Font("Microsoft YaHei UI",13,GraphicsUnit.Pixel),
        Title=new Font("Microsoft YaHei UI",27,FontStyle.Bold,GraphicsUnit.Pixel),
        Data=new Font("Segoe UI",16,FontStyle.Bold,GraphicsUnit.Pixel),
        Input=new Font("Segoe UI",17,GraphicsUnit.Pixel);

    public static void Round(Graphics g, Rectangle r, int radius, Color fill, Color edge) {
        int d=radius*2;
        using(var curve=new GraphicsPath()){
            curve.AddArc(r.Left,r.Top,d,d,180,90);
            curve.AddArc(r.Right-d-1,r.Top,d,d,270,90);
            curve.AddArc(r.Right-d-1,r.Bottom-d-1,d,d,0,90);
            curve.AddArc(r.Left,r.Bottom-d-1,d,d,90,90);
            curve.CloseFigure();
            using(var brush=new SolidBrush(fill))g.FillPath(brush,curve);
            using(var pen=new Pen(edge))g.DrawPath(pen,curve);
        }
    }
    public static void Path(Graphics g,int color,float width,params int[] xy) {
        var points=new Point[xy.Length/2];
        for(int i=0;i<points.Length;i++)points[i]=new Point(xy[2*i],xy[2*i+1]);
        using(var p=new Pen(Hex(color),width)){
            p.LineJoin=LineJoin.Round;p.StartCap=p.EndCap=LineCap.Round;g.DrawLines(p,points);
        }
    }
    static void Face(Graphics g,int color,params int[] xy) {
        var points=new Point[xy.Length/2];
        for(int i=0;i<points.Length;i++)points[i]=new Point(xy[2*i],xy[2*i+1]);
        using(var b=new SolidBrush(Hex(color)))g.FillPolygon(b,points);
    }
    static void Node(Graphics g,int x,int y,int size,int color){
        using(var b=new SolidBrush(Hex(color)))g.FillEllipse(b,x-size,y-size,size*2,size*2);
    }
    // An envelope on a network cable, drawn at display size in the guide's colors.
    public static void Messenger(Graphics g,int x,int y) {
        var state=g.Save();g.TranslateTransform(x,y);
        using(var cord=new Pen(Hex(0x6FCBB4),4)){
            g.DrawBezier(cord,6,38,-5,23,0,8,24,7);
        }
        Path(g,0x95EFE0,3,21,6,29,4);
        Face(g,0x83BEB8,24,3,35,0,37,7,26,10);
        Path(g,0xFFB465,2,32,2,33,6);
        Round(g,new Rectangle(8,16,42,31),5,Hex(0xFF944C),Hex(0xFFBA73));
        Path(g,0x763620,2,10,19,29,33,47,19);
        Node(g,29,31,7,0x112C2E);Node(g,29,31,5,0xFFF1D9);
        Face(g,0x165256,29,26,30,30,34,31,30,32,29,36,28,32,24,31,28,30);
        Round(g,new Rectangle(3,31,9,16),2,Hex(0x135253),Hex(0x83DBBD));
        g.Restore(state);
    }
    // Decorative route, never a chart of synthetic samples.
    public static void Route(Graphics g,int x,int y) {
        var state=g.Save();g.TranslateTransform(x,y);
        for(int i=0;i<20;i++)for(int j=0;j<7;j++){
            using(var b=new SolidBrush(Color.FromArgb(72,91,147,148)))g.FillRectangle(b,18+14*i,14+14*j,1.6f,1.6f);
        }
        Face(g,0x0D1F26,164,83,219,57,272,82,217,109);
        for(int i=0;i<3;i++){
            int t=70-i*17;
            Face(g,0x377373,170,t,217,t+21,217,t+34,170,t+13);
            Face(g,0x235356,217,t+21,263,t,263,t+13,217,t+34);
            Face(g,i==2?0x9CDECC:0x669C94,170,t,216,t-21,263,t,217,t+21);
            Path(g,0x83D7BC,1,170,t,217,t+21,263,t);
            Path(g,0x4D9990,1,217,t+21,217,t+33,263,t+13,263,t);
            for(int j=0;j<6;j++)Path(g,0x163D46,2,177+4*j,t+7+2*j,177+4*j,t+10+2*j);
            Node(g,209,t+24,2,0x91FFCC);
            for(int j=0;j<2;j++)Path(g,0x67B2A0,1,225,t+22+4*j,254,t+9+4*j);
        }
        Face(g,0x65B6A4,194,36,216,26,238,36,216,46);
        Face(g,0xD1F7E3,199,36,216,28,233,36,216,44);
        Path(g,0x81DEC0,2,63,84,97,68,124,80,170,59);
        Node(g,98,68,5,0x245650);Node(g,98,68,2,0xB9FFE4);
        Node(g,124,80,4,0x21474D);Node(g,124,80,2,0x9CFFDD);
        Face(g,0x5B9999,26,70,72,91,94,81,48,60);
        Face(g,0xA1D3CB,26,70,72,91,72,94,26,73);
        Face(g,0x317371,72,91,94,81,94,84,72,94);
        Face(g,0x0F333B,27,69,27,35,71,55,71,89);
        Path(g,0x90D1BE,2,27,69,27,35,71,55,71,89,27,69);
        Path(g,0x6DE2BA,2,33,58,40,61,45,54,51,74,56,65,65,69);
        Path(g,0xFFAD66,1.6f,74,39,112,21,139,33,153,26);
        Node(g,74,39,3,0xFFAD66);Node(g,153,26,3,0xFFAD66);
        g.Restore(state);
    }
}

internal sealed class WeekAction : Button {
    public bool Primary, Link, Danger;
    public string Symbol;
    bool hover;
    public WeekAction(){
        FlatStyle=FlatStyle.Flat;FlatAppearance.BorderSize=0;
        BackColor=WeekInk.Paper;Cursor=Cursors.Hand;Font=WeekInk.Strong;
        SetStyle(ControlStyles.UserPaint | ControlStyles.OptimizedDoubleBuffer,true);
    }
    protected override void OnMouseEnter(EventArgs e){hover=true;Invalidate();base.OnMouseEnter(e);}
    protected override void OnMouseLeave(EventArgs e){hover=false;Invalidate();base.OnMouseLeave(e);}
    protected override void OnPaint(PaintEventArgs e){
        var g=e.Graphics;g.SmoothingMode=SmoothingMode.AntiAlias;
        Color fill=Primary?(hover?WeekInk.Hex(0x90F1D6):WeekInk.Teal):hover?WeekInk.Panel:WeekInk.Paper;
        Color ink=!Enabled?WeekInk.Hint:Danger?WeekInk.Amber:Primary?WeekInk.Dark:Link?WeekInk.Teal:WeekInk.White;
        if(!Link)WeekInk.Round(g,ClientRectangle,9,fill,Primary?fill:Focused||hover?WeekInk.Teal:WeekInk.Border);
        if(Focused)WeekInk.Round(g,new Rectangle(3,3,Width-6,Height-6),6,Link?WeekInk.Paper:fill,Primary?WeekInk.Dark:WeekInk.Teal);
        Font font=Link?WeekInk.Base:Font;
        int w=TextRenderer.MeasureText(Text,font,Size.Empty,TextFormatFlags.NoPadding).Width;
        int x=Link?6:(Width-w-(Symbol==null?0:25))/2;
        if(Symbol!=null){
            var s=g.Save();g.TranslateTransform(x,Height/2);
            using(var p=new Pen(ink,1.8f)){
                p.LineJoin=LineJoin.Round;
                if(Symbol=="test")g.DrawLines(p,new[]{new Point(0,0),new Point(4,0),new Point(7,-6),new Point(10,6),new Point(13,0),new Point(17,0)});
                if(Symbol=="plus"||Symbol=="minus"){g.DrawLine(p,1,0,13,0);if(Symbol=="plus")g.DrawLine(p,7,-6,7,6);}
                if(Symbol=="go")g.DrawPolygon(p,new[]{new Point(3,-6),new Point(13,0),new Point(3,6)});
                if(Symbol=="stop")g.DrawRectangle(p,2,-5,10,10);
                if(Symbol=="folder")g.DrawLines(p,new[]{new Point(0,-6),new Point(6,-6),new Point(8,-4),new Point(16,-4),new Point(16,6),new Point(0,6),new Point(0,-6)});
            }
            g.Restore(s);x+=Link?22:25;
        }
        TextRenderer.DrawText(g,Text,font,new Rectangle(x,0,Width-x,Height),ink,TextFormatFlags.NoPadding|TextFormatFlags.VerticalCenter|TextFormatFlags.SingleLine);
    }
}

internal sealed class WeekChoice : Panel {
    sealed class Option : RadioButton {
        public Option(){
            Appearance=Appearance.Button;FlatStyle=FlatStyle.Flat;FlatAppearance.BorderSize=0;
            Font=WeekInk.Base;Cursor=Cursors.Hand;BackColor=WeekInk.Box;
            SetStyle(ControlStyles.UserPaint|ControlStyles.OptimizedDoubleBuffer,true);
        }
        protected override void OnPaint(PaintEventArgs e){
            Graphics g=e.Graphics;g.SmoothingMode=SmoothingMode.AntiAlias;
            if(Checked||Focused)WeekInk.Round(g,ClientRectangle,6,Checked?WeekInk.Chosen:WeekInk.Box,Focused?WeekInk.Teal:WeekInk.Hex(0x34645F));
            TextRenderer.DrawText(g,Text,Checked?WeekInk.Strong:Font,ClientRectangle,
                Checked?WeekInk.Teal:Enabled?WeekInk.White:WeekInk.Hint,TextFormatFlags.HorizontalCenter|TextFormatFlags.VerticalCenter|TextFormatFlags.SingleLine);
        }
    }
    public event EventHandler Selected;
    readonly Option[] items;
    public int Index { get{return Array.FindIndex(items,v=>v.Checked);} set{items[value].Checked=true;} }
    public WeekChoice(int width,int height,int count){
        DoubleBuffered=true;BackColor=WeekInk.Paper;Size=new Size(width,height);
        items=new Option[count];
        for(int i=0;i<count;i++){
            var option=items[i]=new Option();
            int from=4+(width-8)*i/count;
            option.SetBounds(from,4,4+(width-8)*(i+1)/count-from,height-8);
            option.TabIndex=i;Controls.Add(option);
            option.CheckedChanged+=(o,e)=>{if(option.Checked&&Selected!=null)Selected(this,e);};
        }
        Index=0;
    }
    public void Names(params string[] names){ for(int i=0;i<items.Length;i++)items[i].Text=names[i]; }
    protected override void OnPaint(PaintEventArgs e){
        e.Graphics.SmoothingMode=SmoothingMode.AntiAlias;
        WeekInk.Round(e.Graphics,ClientRectangle,9,WeekInk.Box,WeekInk.Line);
    }
}

internal sealed class WeekInput : Panel {
    // Keep native text editing and draw hints on screen and in offline previews.
    sealed class HintEdit:TextBox {
        public string Hint;
        protected override void WndProc(ref Message message){
            base.WndProc(ref message);
            const int paint=0xF, print=0x317, printClient=0x318;
            bool capture=(message.Msg==print||message.Msg==printClient)&&message.WParam!=IntPtr.Zero;
            if(!capture&&message.Msg!=paint)return;
            if(TextLength!=0 || String.IsNullOrEmpty(Hint))return;
            using(var g=capture?Graphics.FromHdc(message.WParam):CreateGraphics())
                TextRenderer.DrawText(g,Hint,WeekInk.Base,new Rectangle(2,0,Width-2,Height),WeekInk.Hex(0x94ABB5),
                    TextFormatFlags.NoPadding|TextFormatFlags.VerticalCenter|TextFormatFlags.SingleLine);
        }
    }
    public readonly TextBox Edit=new HintEdit();
    public bool Invalid;
    public void NameAndHint(string title,string hint) {Edit.AccessibleName=title;((HintEdit)Edit).Hint=hint;Edit.Invalidate();}
    public WeekInput(int width, int height=44){
        DoubleBuffered=true;BackColor=WeekInk.Paper;Size=new Size(width,height);
        Edit.BorderStyle=BorderStyle.None;Edit.Font=WeekInk.Input;Edit.MaxLength=28;
        Edit.BackColor=WeekInk.Box;Edit.ForeColor=WeekInk.White;
        if(height>44){
            Edit.Multiline=true;Edit.MaxLength=2048;Edit.WordWrap=true;Edit.AcceptsReturn=true;
        }
        Edit.SetBounds(13,10,width-26,height-20);
        Controls.Add(Edit);
        Click+=(o,e)=>Edit.Focus();
        Edit.GotFocus+=(o,e)=>Invalidate();
        Edit.LostFocus+=(o,e)=>Invalidate();
        Edit.TextChanged+=(o,e)=>{Invalid=false;Invalidate();};
    }
    protected override void OnPaint(PaintEventArgs e){
        e.Graphics.SmoothingMode=SmoothingMode.AntiAlias;
        WeekInk.Round(e.Graphics,ClientRectangle,9,WeekInk.Box,Invalid?WeekInk.Amber:Edit.Focused?WeekInk.Teal:WeekInk.Border);
    }
}

public sealed class WeekForm : Form {
    sealed class Canvas: Panel {
        public Canvas(){DoubleBuffered=true;BackColor=WeekInk.Paper;}
    }
    const int Wide=852, High=558;
    readonly Canvas page=new Canvas();
    readonly WeekInput host=new WeekInput(316), port=new WeekInput(124), router=new WeekInput(220), control=new WeekInput(220);
    readonly WeekChoice days=new WeekChoice(222,44,3), step=new WeekChoice(218,44,2), zone=new WeekChoice(456,44,2), language=new WeekChoice(128,36,2);
    readonly WeekAction more=new WeekAction(), once=new WeekAction(), start=new WeekAction(), stop=new WeekAction(), open=new WeekAction(), view=new WeekAction();
    static readonly int[] durations={1,3,7};
    bool expanded, split, single, finished, hasReport, closing;
    CancellationTokenSource cancel;
    string folder, problem;
    WeekRun.Point last;
    int recorded,gaps,due,slots;
    int Offset {get{return expanded?91:0;}}
    bool English {get{return language.Index==1;}}
    string T(string zh,string en){return English?en:zh;}
    bool Success {get{return last!=null && last.Tcp>=0;}}
    bool Running {get{return cancel!=null;}}
    static void Position(Control c,int x,int y){c.Location=new Point(x,y);}
    // Creating a preview must never take focus from the user's active app.
    protected override bool ShowWithoutActivation {get{return !ShowInTaskbar && Opacity==0;}}
    public WeekForm():this(CultureInfo.CurrentUICulture.TwoLetterISOLanguageName!="zh"){}
    readonly string resultsRoot;
    internal WeekForm(bool english,string output=null) {
        resultsRoot=output??Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"VPS Field Guide");
        AutoScaleMode=AutoScaleMode.None;AutoScroll=true;BackColor=WeekInk.Paper;
        FormBorderStyle=FormBorderStyle.FixedSingle;MaximizeBox=false;ShowIcon=false;
        StartPosition=FormStartPosition.CenterParent;
        Controls.Add(page);
        var controls=new Control[]{host,port,more,router,control,days,step,zone,once,start,stop,open,language,view};
        for(int i=0;i<controls.Length;i++){controls[i].TabIndex=i;page.Controls.Add(controls[i]);}
        Position(host,32,155);Position(port,364,155);
        Position(router,32,273);Position(control,268,273);
        Position(language,692,33);
        language.Names("中文","EN");language.Index=english?1:0;
        language.AccessibleName="语言 / Language";
        port.Edit.Text="443";
        foreach(var input in new[]{host,port,router,control})input.Edit.TextChanged+=(o,e)=>ResetEvidence();
        host.Edit.TextChanged+=(o,e)=>{
            if(split)return;
            string[] fields=host.Edit.Text.Trim().Split('@');
            if(fields.Length!=2||fields[1].Length==0)return;
            split=true;
            host.Edit.Text=fields[0];port.Edit.Text=fields[1];port.Edit.Focus();port.Edit.SelectionStart=port.Edit.TextLength;
            split=false;
        };
        more.Link=true;more.SetBounds(27,205,392,36);
        more.Click+=(o,e)=>{expanded=!expanded;LayoutWeek();};
        foreach(var choice in new[]{days,step,zone})choice.Selected+=(o,e)=>{if(!Running)ResetEvidence(true);};
        language.Selected+=(o,e)=>RefreshCopy();
        once.Click+=(o,e)=>Begin(true);start.Click+=(o,e)=>Begin(false);
        stop.Click+=(o,e)=>{if(Running){stop.Enabled=false;cancel.Cancel();RefreshCopy();}};
        view.Click+=(o,e)=>{
            try{Process.Start(new ProcessStartInfo(Path.Combine(folder,"week.html")){UseShellExecute=true});}
            catch{problem="open";RefreshCopy();}
        };
        open.Click+=(o,e)=>{
            try{Process.Start("explorer.exe","\""+folder+"\"");}
            catch{problem="open";page.Invalidate();}
        };
        FormClosing+=(o,e)=>{if(Running){closing=true;cancel.Cancel();e.Cancel=true;}};
        page.Paint+=PaintWeek;
        LayoutWeek();
    }
    void LayoutWeek(){
        int off=Offset;
        int height=High+off;
        var screen=Screen.FromControl(this).WorkingArea;
        int limit=Math.Min(height,Math.Max(260,screen.Height-56));
        SuspendLayout();
        AutoScroll=false;
        page.Size=new Size(Wide,height);
        ClientSize=new Size(Math.Min(Wide+(limit<height?SystemInformation.VerticalScrollBarWidth:0),screen.Width-20),limit);
        AutoScroll=true;
        ResumeLayout(true);
        if(Visible && Bottom>screen.Bottom)Top=Math.Max(screen.Top,screen.Bottom-Height);
        router.Visible=control.Visible=expanded;
        Position(days,32,311+off);Position(step,270,311+off);Position(zone,32,398+off);
        RefreshCopy();
    }
    void ResetEvidence(bool keepTest=false){
        if(Running)return;
        problem=null;
        if(!keepTest)hasReport=false;
        foreach(var input in new[]{host,port,router,control}){input.Invalid=false;input.Invalidate();}
        if(!single || !keepTest){
            last=null;finished=false;single=false;
        }
        RefreshCopy();
    }
    void RefreshCopy(){
        Text=T("首周观察","First-week checks")+"   ·   VPS Field Guide";
        host.NameAndHint(T("服务器 IPv4 地址","VPS IPv4 address"),T("例如 192.0.2.1","e.g. 192.0.2.1"));
        port.NameAndHint(T("TCP 端口","TCP port"),"443");
        router.NameAndHint(T("路由器网关","Router IPv4"),T("可留空","Optional"));
        control.NameAndHint(T("其他获准地址","Control IPv4"),T("可留空","Optional"));
        more.Symbol=expanded?"minus":"plus";
        more.Text=expanded?T("收起对照地址","Hide comparison addresses"):
            router.Edit.TextLength+control.Edit.TextLength==0?T("添加对照地址（可选）","Add comparison addresses (optional)"):T("编辑已添加的对照地址","Edit comparison addresses");
        days.AccessibleName=T("观察时长","Duration");step.AccessibleName=T("检测间隔","Interval");zone.AccessibleName=T("统计时区","Time zone");
        days.Names(T("1 天","1 day"),T("3 天","3 days"),T("7 天","7 days"));
        step.Names(T("1 分钟","1 min"),T("5 分钟","5 min"));
        zone.Names(T("电脑时间","Local time"),T("北京时间  UTC+8","Beijing  UTC+8"));
        foreach(var field in new[]{host,port,router,control}){
            field.Edit.ReadOnly=Running;
            field.Edit.TabStop=!Running;
            field.Edit.ForeColor=Running?WeekInk.Hint:WeekInk.White;
        }
        foreach(var c in new Control[]{days,step,zone,more})c.Enabled=!Running;
        int y=490+Offset;
        bool ready=single&&Success&&problem==null;
        once.Visible=start.Visible=!Running;
        stop.Visible=Running;open.Visible=view.Visible=hasReport;
        view.SetBounds(268,y,160,44);view.Text=T("查看报告","View report");
        once.Text=last!=null?T("再试一次","Test again"):T("试一次","Test once");
        once.Primary=!ready;once.Symbol=ready?null:"test";
        start.Text=T("开始观察","Start monitoring");start.Primary=ready;start.Symbol=ready?"go":null;
        // Do not move a different action under the pointer after a quick test.
        once.SetBounds(668,y,152,44);
        start.SetBounds(466,y,186,44);
        stop.Danger=true;stop.Symbol="stop";stop.SetBounds(650,y,170,44);
        stop.Text=Running&&cancel.IsCancellationRequested?T("正在停止","Stopping"):T("停止观察","Stop");
        open.Link=true;open.Symbol="folder";open.Text=T("打开结果文件夹","Open results folder");open.SetBounds(27,y,236,44);
        AcceptButton=Running||ready?null:once;
        page.AccessibleName=Status();
        page.AccessibleDescription=Tip();
        page.Invalidate(true);
    }
    string Status(){
        if(problem=="open"||problem=="save")return T("无法访问文件","File error");
        if(problem!=null)return T("请检查输入","Check your input");
        if(Running&&cancel.IsCancellationRequested)return T("正在停止","Stopping");
        if(Running)return single?T("正在测试连接","Testing connection"):T("正在观察","Monitoring");
        if(last==null&&!finished)return T("本次计划","Your plan");
        if(single)return Success?T("连接成功","Connected"):last!=null&&last.Tcp==-1?T("连接失败","Connection failed"):T("未取得结果","No result");
        return finished?T("观察完成","Completed"):T("已停止","Stopped");
    }
    string Tip(){
        switch(problem){
            case "address": return T("填入服务器的 IPv4 地址，例如 192.0.2.1。也可以粘贴 IPv4@端口。","Enter a VPS IPv4 such as 192.0.2.1. You can also paste IPv4@port.");
            case "port": return T("请输入 1 到 65535 之间的 TCP 端口。请使用已经开放的端口。","Enter an existing TCP port between 1 and 65535.");
            case "control": return T("对照地址需填写不同的 IPv4。没有对照时可留空。","Use distinct IPv4 addresses for comparison, or leave them blank.");
            case "open":return T("无法打开文件夹。请在本机应用数据目录查找 VPS Field Guide。","Check VPS Field Guide under your local application data folder.");
            case "save":return T("本次观察已中断。请检查磁盘空间和本机写入权限。","Monitoring was interrupted. Check local disk space and file permissions.");
        }
        if(Running&&cancel.IsCancellationRequested)return T("正在保存已完成的检测。","Saving the completed checks.");
        if(Running&&single)return T("正在确认这个端口能否连接。","Waiting for the port to respond.");
        if(Running)return T("共计划检测 "+slots.ToString("N0",CultureInfo.InvariantCulture)+" 次。可最小化窗口，请保持电脑唤醒。","Planned checks "+slots.ToString("N0",CultureInfo.InvariantCulture)+". Minimize if needed and keep your PC awake.");
        if(last==null)return T("可以最小化窗口。电脑休眠期间不检测，唤醒后继续。","You can minimize the window. Checks pause while your PC sleeps.");
        if(single)return Success?T("已连上这个端口。确认观察时长和时区后，点击「开始观察」。","The port responded. Check the duration and time zone, then start monitoring."):
            T("先检查地址和开放端口。只凭一次测试还不能判断线路故障。","Check the IP and port. A single test cannot diagnose a route failure.");
        return T("点击「查看报告」，对比各时段的连接表现。","Choose View report to compare time periods.");
    }
    string Value(double n,bool tcp){
        if(n==-2)return T("未知","Unknown");
        if(n<0)return tcp?T("失败","Failed"):T("未回复","No reply");
        return n<1?"< 1 ms":Math.Round(n)+" ms";
    }
    void PaintWeek(object o,PaintEventArgs e){
        Graphics g=e.Graphics;
        g.SmoothingMode=SmoothingMode.AntiAlias;
        int off=Offset;
        var center=TextFormatFlags.VerticalCenter|TextFormatFlags.SingleLine|TextFormatFlags.NoPadding;
        Action<string,int,int,int,Font,Color> label=(s,x,y,w,f,c)=>TextRenderer.DrawText(g,s,f,new Rectangle(x,y,w,24),c,center);
        Action<string,int,int,int> field=(s,x,y,w)=>label(s,x,y,w,WeekInk.Strong,WeekInk.White);
        using(var border=new Pen(WeekInk.Line)){
            g.DrawLine(border,32,100,820,100);
            g.DrawLine(border,32,255+off,488,255+off);
            g.DrawLine(border,32,466+off,820,466+off);
        }
        WeekInk.Messenger(g,33,26);
        TextRenderer.DrawText(g,T("首周观察","First-week checks"),WeekInk.Title,new Rectangle(104,15,526,42),WeekInk.White,center);
        label(T("先试一次连接，再看下午和晚高峰是否稳定。","Check connectivity, then compare afternoons and evenings."),105,55,562,WeekInk.Base,WeekInk.Hint);
        field(host.Edit.AccessibleName,32,122,300);field(port.Edit.AccessibleName,364,122,130);
        if(expanded){
            field(T("路由器网关 IPv4","Router IPv4"),32,241,210);
            field(T("其他获准的 IPv4","Other authorized IPv4"),268,241,224);
        }
        field(days.AccessibleName,32,278+off,220);field(step.AccessibleName,270,278+off,218);
        field(zone.AccessibleName,32,365+off,450);
        WeekInk.Round(g,new Rectangle(520,123,300,319+off),14,WeekInk.Panel,WeekInk.Line);
        WeekInk.Route(g,519,126+off/4);
        int top=246+off/2;
        bool warning=problem!=null||(!Running&&single&&last!=null&&!Success);
        Color accent=warning?WeekInk.Amber:WeekInk.Teal;
        label(Status(),541,top,256,WeekInk.Strong,accent);
        using(var rule=new Pen(WeekInk.Line))g.DrawLine(rule,541,top+33,799,top+33);
        Action<int,string,string> row=(idx,key,value)=>{
            int y=top+42+idx*29;
            label(key,541,y,135,WeekInk.Base,WeekInk.Hint);
            TextRenderer.DrawText(g,value,English||value.EndsWith("ms")||value.Contains(":")?WeekInk.Data:WeekInk.Strong,
                new Rectangle(649,y,150,24),WeekInk.White,center|TextFormatFlags.Right);
        };
        if(last==null&&!Running){
            int total=durations[Math.Max(0,days.Index)]*(step.Index==0?1440:288);
            row(0,T("预计检测","Planned checks"),total.ToString("N0",CultureInfo.InvariantCulture)+T(" 次",""));
            row(1,T("下午","Afternoon"),"14:00 – 17:00");row(2,T("晚高峰","Evening"),"19:00 – 23:00");
        }else{
            row(0,T("TCP 连接","TCP connect"),last==null?"—":Value(last.Tcp,true));
            row(1,"Ping",last==null?"—":Value(last.Ping,false));
            if(single)row(2,T("测试时间","Checked at"),last==null?"—":last.Time.ToString("HH:mm:ss zzz"));
            else {
                row(2,T("已测 / 缺测","Tests / gaps"),recorded+" / "+gaps);
                WeekInk.Round(g,new Rectangle(541,top+127,258,5),2,WeekInk.Line,WeekInk.Line);
                int width=slots==0?0:258*due/slots;
                if(width>4)WeekInk.Round(g,new Rectangle(541,top+127,width,5),2,WeekInk.Teal,WeekInk.Teal);
            }
        }
        TextRenderer.DrawText(g,Tip(),WeekInk.Small,new Rectangle(541,top+139,258,54+off/2),warning?WeekInk.Amber:WeekInk.Hint,
            TextFormatFlags.WordBreak|TextFormatFlags.NoPadding);
        if(!hasReport){
            int y=512+off;
            using(var pen=new Pen(WeekInk.Hint,1.6f)){g.DrawArc(pen,36,y-9,9,12,180,180);g.DrawRectangle(pen,33,y-3,15,11);}
            label(T("仅测获准目标，结果只保存在本机。","Authorized targets only. Results stay on this PC."),60,y-12,390,WeekInk.Base,WeekInk.Hint);
        }
    }

    void Reject(WeekInput field,string issue){
        if(field==router||field==control){expanded=true;LayoutWeek();}
        problem=issue;field.Invalid=true;field.Edit.Focus();field.Edit.SelectAll();RefreshCopy();
    }
    WeekRun ValidatePlan(bool test){
        try{WeekRun.Address(host.Edit.Text,false);}
        catch(FormatException){Reject(host,"address");return null;}
        int n;
        if(!Int32.TryParse(port.Edit.Text.Trim(),NumberStyles.None,CultureInfo.InvariantCulture,out n)||n<1||n>65535){
            Reject(port,"port");return null;
        }
        foreach(var c in new[]{router,control}){
            try{WeekRun.Address(c.Edit.Text,true);}
            catch(FormatException){Reject(c,"control");return null;}
        }
        try{
            return new WeekRun(host.Edit.Text.Trim()+"@"+n,router.Edit.Text,control.Edit.Text,
                test?0:durations[days.Index],step.Index==0?1:5,zone.Index==1,DateTimeOffset.UtcNow);
        }catch(FormatException){
            Reject(router.Edit.Text.Trim()==host.Edit.Text.Trim()?router:control,"control");return null;
        }
    }
    async void Begin(bool test){
        if(Running)return;
        var run=ValidatePlan(test);
        if(run==null)return;
        run.English=English;
        try{
            folder=Directory.CreateDirectory(Path.Combine(resultsRoot,"week-"+DateTime.UtcNow.ToString("yyyyMMdd-HHmmss-fff")+"-"+Guid.NewGuid().ToString("N").Substring(0,6))).FullName;
            cancel=new CancellationTokenSource();
            var token=cancel.Token;
            single=test;last=null;problem=null;hasReport=finished=false;
            recorded=gaps=due=0;slots=run.Slots;stop.Enabled=true;
            RefreshCopy();
            while(!token.IsCancellationRequested && run.Due<run.Slots){
                bool added=await Task.Run(()=>run.Tick(DateTimeOffset.UtcNow));
                due=run.Due;gaps=run.Gaps;recorded=run.Rows.Count;
                if(added){
                    run.English=English;
                    await Task.Run(()=>run.Save(folder,false,DateTimeOffset.UtcNow));
                    hasReport=true;last=run.Rows.Last();RefreshCopy();
                }
                if(run.Due>=run.Slots)break;
                var until=run.Start.AddMinutes(run.Due*run.Step)-DateTimeOffset.UtcNow;
                try{await Task.Delay((int)Math.Min(10000,Math.Max(100,until.TotalMilliseconds)),token);}
                catch(OperationCanceledException){break;}
            }
            run.English=English;
            await Task.Run(()=>run.Save(folder,true,DateTimeOffset.UtcNow));
            finished=run.Due>=run.Slots;hasReport=true;
        }catch(Exception){problem="save";}
        finally{
            if(cancel!=null){cancel.Dispose();cancel=null;}
            RefreshCopy();
            if(closing)Close();
        }
    }
    internal static void Preview(bool english){
        using(var w=new WeekForm(english)){
            w.ShowInTaskbar=false;w.Opacity=0;w.StartPosition=FormStartPosition.Manual;w.Location=new Point(-30000,-30000);
            w.Show();w.ActiveControl=null;w.Refresh();Application.DoEvents();
            using(var b=new Bitmap(w.Width,w.Height)){
                w.DrawToBitmap(b,new Rectangle(0,0,b.Width,b.Height));
                b.Save(english?"windows-week.en.png":"windows-week.png",System.Drawing.Imaging.ImageFormat.Png);
            }
        }
    }
}
