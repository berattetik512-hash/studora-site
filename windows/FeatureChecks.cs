using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace Studora
{
    internal sealed partial class MainWindow
    {
        string ReportFile => Path.Combine(Path.GetTempPath(),"Studora-Desktop-Checks.txt");
        void Report(string s) => File.AppendAllText(ReportFile,s+Environment.NewLine);

        bool CheckTaskbarProgress()
        {
            var iid = typeof(TaskbarProgress.ITaskbarList3).GUID;
            Report("ITaskbarList3 IID "+iid);
            if (iid!=new Guid("ea1afb91-9e28-4b86-90e9-9e9f8a5eefaf")) return false;

            // Exercise both .NET representations of E_NOINTERFACE, including the one
            // reported on Windows desktops with Explorer running.
            for (int mode=0; mode<3; ++mode)
            {
                int calls=0;
                var bar=new TaskbarProgress(()=>{
                    ++calls;
                    if (mode==0) throw new InvalidCastException("E_NOINTERFACE");
                    if (mode==1) throw new COMException("E_NOINTERFACE",unchecked((int)0x80004002));
                    return new object();
                });
                bar.Set(1200,false);
                if (calls!=0) return false;
                bar.ButtonCreated(Handle);
                for (int i=0;i<1000;i++) bar.Set(1250+i,i%2==0);
                if (calls!=1) return false;
                bar.ButtonCreated(Handle);
                bar.Disconnect();
                bar.Set(2500,false);
                if (calls!=2) return false;
            }
            Report("Görev çubuğu hazır olmadan çağrı yok. E_NOINTERFACE, eksik arayüz ve Explorer yenilemesi doğrulandı.");

            // A hosted worker can run without Explorer. Exercise the real shell when present.
            try
            {
                object instance=TaskbarProgress.CreateShell();
                if (!(instance is TaskbarProgress.ITaskbarList3)) return false;
                Report("Windows ITaskbarList3 sorgusu doğrulandı.");
            }
            catch (COMException ex)
            {
                Report("Bu Windows oturumunda görev çubuğu oluşturulamadı. HRESULT "+ex.HResult.ToString("X8"));
            }
            return true;
        }

        // Use real hotkey registrations only on disposable Windows workers. Dispatch the
        // corresponding window message locally, without synthesizing system-wide keystrokes.
        void CheckShortcut(int digit)
        {
            int index=digit-1;
            if(!TestShortcuts){RunAction(index);return;}
            var m=Message.Create(Handle,HotKeyMessage,new IntPtr(FirstKey+index),
                new IntPtr((((int)Keys.D0+digit)<<16) | 1));
            WndProc(ref m);
        }

        async Task<int> CheckDesktop(Form panel,string wide)
        {
            if(TestShortcuts)
            {
                if(registered.Count!=5 || actions.Count!=5 || AltNoRepeat!=0x4001) return 71;
                for(int i=0;i<5;i++)
                    if((int)ShortcutKey(i)!=(int)Keys.D1+i || actions[i].ShortcutKeyDisplayString!="Alt+"+(i+1)) return 72;
                shortcuts=false; BindKeys();
                CheckShortcut(5);
                if(registered.Count!=0 || passThrough) return 73;
                shortcuts=true; BindKeys();
                if(registered.Count!=5) return 74;
                await Eval("window.previousMix=window.amb.toggle;window.mixCalls=0;window.amb.toggle=()=>window.mixCalls++");
                CheckShortcut(4);
                if(!await Until("window.mixCalls===1")) return 75;
                await Eval("window.amb.toggle=window.previousMix;delete window.previousMix;delete window.mixCalls");
                Report("Alt+1–5 Windows kaydı, kapatma, yeniden etkinleştirme ve ses komutu doğrulandı.");
            }
            var area=Screen.FromControl(panel).WorkingArea;
            var original=panel.Bounds;
            var size=panel.Size;
            var edge=ClampPoint(area,size,area.Left+6,area.Top+6,12);
            if (edge!=area.Location || ClampPoint(area,size,area.Left+6,area.Top+6,0)==edge) return 80;
            foreach(var work in new[] {new Rectangle(-1920,30,1920,1050),new Rectangle(0,-1440,2560,1400),
                new Rectangle(2560,0,1280,672),new Rectangle(0,0,3840,2100)})
            foreach(int dpi in new[]{96,120,144,192})
            foreach(int ratio in new[]{620,1200,1650})
            {
                var restored=FitIn(work,400*dpi/96,ratio,10000,10000);
                if(!work.Contains(restored) || restored.Right!=work.Right || restored.Bottom!=work.Bottom ||
                    Math.Abs(restored.Height-restored.Width*ratio/1000.0)>.51) return 81;
            }
            Remember(panel);
            panel.Location=area.Location;
            RestorePosition(panel);
            if (Math.Abs(original.X-panel.Left)>1 || Math.Abs(original.Y-panel.Top)>1 || Math.Abs(original.Width-panel.Width)>1) return 82;
            opacity=75;ApplyLayer();
            if ((GetStyle(panel.Handle,ExtendedStyle).ToInt64() & Layered)==0) return 83;
            CheckShortcut(5);
            if ((GetStyle(panel.Handle,ExtendedStyle).ToInt64() & Transparent)==0) return 84;
            CheckShortcut(5);
            opacity=100;ApplyLayer();
            if ((GetStyle(panel.Handle,ExtendedStyle).ToInt64() & Transparent)!=0) return 85;
            autoHide=true; ApplyOptions();
            if (!await Until("studoraWindowsPanels.get('timer').document.documentElement.classList.contains('pc-auto-hide')")) return 86;
            autoHide=false;ApplyOptions();
            if (!await Until("!studoraWindowsPanels.get('timer').document.documentElement.classList.contains('pc-auto-hide')")) return 87;
            CheckShortcut(1);
            if (!await Until("S.run && S.pa && !S.brk")) return 88;
            CheckShortcut(1);
            if (!await Until("S.run && !S.pa")) return 89;
            CheckShortcut(2);
            if (!await Until("S.brk && S.pa")) return 90;
            CheckShortcut(2);
            if (!await Until("!S.brk && !S.pa && S.run") || !await Until(wide)) return 91;
            Report("48 sanal ekran ve oran senaryosu, konum, hizalama, opaklık, geçirgenlik, düğmeler ve menü komutları doğrulandı.");
            if (Environment.GetEnvironmentVariable("STUDORA_STRESS")!="1") return 0;

            // Wait for the asynchronous measurement of the final timer type and break controls.
            // Take drag geometry after the transition, not from the earlier circular timer.
            var settled=Stopwatch.StartNew();
            var limit=Stopwatch.StartNew();
            var previous=panel.Bounds;
            while(settled.ElapsedMilliseconds<800 && limit.ElapsedMilliseconds<5000)
            {
                await Task.Delay(80);
                if(panel.Bounds!=previous){ previous=panel.Bounds;settled.Restart(); }
            }
            if (settled.ElapsedMilliseconds<800 || !await Until(wide)) return 79;
            Report($"Motion baseline {panel.Bounds} ratio {panel.Tag} (before controls {original}).");
            original=panel.Bounds;
            size=panel.Size;
            // Use the real HWND for movement. The input intervals are simulated, not display refresh measurements.
            foreach (int rate in new[]{60,120,144})
            {
                var watch=Stopwatch.StartNew();
                var anchor=new Point(original.Left+size.Width/2,original.Top+size.Height/2);
                double worst=0;
                int over=0;
                for (int n=1;n<=rate*3;n++)
                {
                    int ms=(int)(n*1000.0/rate-watch.Elapsed.TotalMilliseconds);
                    if (ms>0) await Task.Delay(ms);
                    var point=new Point(anchor.X-(int)(56*(1-Math.Cos(2*Math.PI*n/rate))),anchor.Y-12);
                    double started=watch.Elapsed.TotalMilliseconds;
                    ApplyTimerMotion(panel,false,original,anchor,point);
                    double cost=watch.Elapsed.TotalMilliseconds-started;
                    worst=Math.Max(worst,cost);
                    if (cost>1000.0/rate) over++;
                    if (!area.Contains(panel.Bounds) || panel.Size!=size || panel.IsDisposed)
                    {
                        Report($"Motion failure {rate} Hz {n}: {panel.Bounds}, ratio {panel.Tag}, work {area}.");
                        return 92;
                    }
                }
                Report($"Simulated input {rate} Hz, {rate*3} moves, native max {worst:F2} ms, over budget {over}.");
                if (!await Until(wide)) return 93;
            }
            panel.Bounds=original;
            var elapsed=Stopwatch.StartNew();
            long baseline=0;
            int baselineHandles=0;
            string before=await Eval("document.getElementById('clock').textContent");
            for(int step=0;step<=12;step++){
                if(step>0) await Task.Delay(15000);
                using(var main=Process.GetCurrentProcess()){
                    long priv=main.PrivateMemorySize64;
                    var cpu=main.TotalProcessorTime;
                    int handles=main.HandleCount, children=0;
                    foreach(var info in core.Environment.GetProcessInfos())
                    {
                        try { using(var p=Process.GetProcessById(info.ProcessId)){
                            priv+=p.PrivateMemorySize64; cpu+=p.TotalProcessorTime;
                            handles+=p.HandleCount; children++;
                        }} catch (ArgumentException) { } catch(InvalidOperationException) { }
                    }
                    if(step==2){baseline=priv;baselineHandles=handles;}
                    Report($"Sample {elapsed.Elapsed.TotalSeconds:F0}s, private {priv/1048576.0:F1} MiB, CPU {cpu.TotalSeconds:F1}s, handles {handles}, WebView2 processes {children}.");
                    if(step==12 && (priv-baseline>160L*1024*1024 || handles-baselineHandles>500))return 94;
                }
                if(!panel.Visible || !await Until(wide))return 95;
            }
            if (before==await Eval("document.getElementById('clock').textContent") || goal<=0) return 96;
            return 0;
        }

        async Task<bool> CheckRecovery()
        {
            const string key="studora.pc.active.v1.offline";
            File.WriteAllText(ReportFile,"");
            if (!await Until("S.run && !S.pa && JSON.parse(localStorage.getItem('"+key+"')).run===S.run"))
            {
                Report("No running checkpoint: "+await Eval("[S.run,S.pa,localStorage.getItem('"+key+"')]"));
                return false;
            }
            // A reload sends visibilitychange to the old document, which can write a newer
            // checkpoint. Compare against the exact value seen by the new renderer at startup.
            var session=await Eval("S.t0");
            var script=await core.AddScriptToExecuteOnDocumentCreatedAsync(
                "window.bootCheckpoint=JSON.parse(localStorage.getItem('"+key+"'))");
            try {
                core.Reload();
                if (!await Until(@"window.bootCheckpoint && window.studoraLocal && S && S.run &&
                    !bootCheckpoint.pa && S.pa===bootCheckpoint.at && S.run===bootCheckpoint.run &&
                    S.t0===bootCheckpoint.t0 && runMs()===S.pa-S.run && S.t0==="+session,100))
                {
                    Report("Reload state: "+await Eval("[window.bootCheckpoint,S.run,S.pa,S.t0,runMs()]"));
                    return false;
                }
                var ms=await Eval("runMs()");
                await Task.Delay(1100);
                if(ms!=await Eval("runMs()"))return false;
                Report("Beklenmeyen yeniden yüklemede son kayıt ve duraklama doğrulandı.");
                return true;
            }
            finally { core.RemoveScriptToExecuteOnDocumentCreated(script); }
        }
    }
}
