using System;
using System.Globalization;
using System.IO;
using System.Web.Script.Serialization;

// The executable carries the complete offline template. Never serialize Session.hosts.
internal static class LocalReport {
    static readonly string Template=Load();
    static string Load(){
        using(var r=new StreamReader(typeof(LocalReport).Assembly.GetManifestResourceStream("route-report")))return r.ReadToEnd();
    }
    internal static string Render(object evidence,bool live=false){
        var json=new JavaScriptSerializer().Serialize(evidence).Replace("<","\\u003c").Replace(">","\\u003e").Replace("&","\\u0026");
        return Template.Replace("<!--refresh-->",live?"<meta http-equiv=\"refresh\" content=\"60\">":"")
                       .Replace("__FIELD_DATA__",json);
    }
    internal static string Line(Evidence data,bool english){
        return Render(new {kind="line",en=english,data=data,updated=DateTimeOffset.Now.ToString("o",CultureInfo.InvariantCulture)});
    }
}
